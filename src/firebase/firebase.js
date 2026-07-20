import { initializeApp } from 'firebase/app'
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth'
import {
  collection,
  collectionGroup,
  doc,
  documentId,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const requiredConfig = Object.values(firebaseConfig).every(Boolean)
const LOCAL_DB_KEY = 'qaida-ai-local-db'
const childParentCache = new Map()

export const firebaseApp = requiredConfig ? initializeApp(firebaseConfig) : null
export const auth = firebaseApp ? getAuth(firebaseApp) : null
export const db = firebaseApp ? getFirestore(firebaseApp) : null
export const isFirebaseReady = Boolean(firebaseApp)

function getLocalDb() {
  if (typeof window === 'undefined') {
    return { parents: {}, children: {}, progress: {} }
  }

  const stored = window.localStorage.getItem(LOCAL_DB_KEY)
  return stored ? JSON.parse(stored) : { parents: {}, children: {}, progress: {} }
}

function saveLocalDb(data) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(data))
  }
}

function sanitizeProfile(profile) {
  return Object.fromEntries(Object.entries(profile).filter(([, value]) => value !== undefined))
}

async function resolveChildDoc(childId) {
  if (childParentCache.has(childId)) {
    return doc(db, 'users', childParentCache.get(childId), 'children', childId)
  }

  const childrenQuery = query(
    collectionGroup(db, 'children'),
    where(documentId(), '==', childId),
    limit(1),
  )
  const snapshot = await getDocs(childrenQuery)
  const childDoc = snapshot.docs[0]

  if (!childDoc) {
    throw new Error('Child profile not found.')
  }

  const parentUid = childDoc.ref.parent.parent?.id
  if (!parentUid) {
    throw new Error('Parent reference missing for child profile.')
  }

  childParentCache.set(childId, parentUid)
  return doc(db, 'users', parentUid, 'children', childId)
}

export async function loginParent(email, password) {
  if (!isFirebaseReady) {
    const localDb = getLocalDb()
    const parent = Object.values(localDb.parents).find(
      (item) => item.email === email && item.password === password,
    )

    if (!parent) {
      throw new Error('Parent account not found. Register first or add Firebase keys.')
    }

    return {
      user: {
        uid: parent.uid,
        email: parent.email,
        displayName: parent.name,
      },
    }
  }

  return signInWithEmailAndPassword(auth, email, password)
}

export async function registerParent(email, password, name) {
  if (!isFirebaseReady) {
    const localDb = getLocalDb()
    const uid = `local-parent-${Date.now()}`
    localDb.parents[uid] = {
      uid,
      email,
      password,
      name,
      createdAt: new Date().toISOString(),
    }
    saveLocalDb(localDb)

    return {
      user: {
        uid,
        email,
        displayName: name,
      },
    }
  }

  const credentials = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(credentials.user, { displayName: name })
  await setDoc(
    doc(db, 'users', credentials.user.uid),
    {
      name,
      email,
      createdAt: serverTimestamp(),
    },
    { merge: true },
  )

  return credentials
}

export async function createChildProfile(parentUid, childName, age) {
  const childId = `child-${Date.now()}`
  const childProfile = {
    id: childId,
    name: childName,
    age: Number(age),
    totalStars: 0,
    xp: 0,
    level: 1,
    currentStage: 1,
    streak: 0,
    masteryPercent: 0,
    weakLetterIds: [],
    badges: [],
    lastActiveDate: null,
  }

  if (!isFirebaseReady) {
    const localDb = getLocalDb()
    localDb.children[parentUid] = localDb.children[parentUid] || []
    localDb.children[parentUid].push(childProfile)
    saveLocalDb(localDb)
    return childProfile
  }

  childParentCache.set(childId, parentUid)
  await setDoc(doc(db, 'users', parentUid, 'children', childId), {
    ...childProfile,
    createdAt: serverTimestamp(),
  })

  return childProfile
}

export async function getChildProfiles(parentUid) {
  if (!isFirebaseReady) {
    const localDb = getLocalDb()
    return localDb.children[parentUid] || []
  }

  const snapshot = await getDocs(collection(db, 'users', parentUid, 'children'))
  return snapshot.docs.map((item) => {
    childParentCache.set(item.id, parentUid)
    return {
      id: item.id,
      ...item.data(),
    }
  })
}

export async function updateChildProfile(parentUid, childId, updates) {
  const cleanUpdates = sanitizeProfile(updates)

  if (!isFirebaseReady) {
    const localDb = getLocalDb()
    localDb.children[parentUid] = (localDb.children[parentUid] || []).map((child) =>
      child.id === childId ? { ...child, ...cleanUpdates } : child,
    )
    saveLocalDb(localDb)
    return cleanUpdates
  }

  await updateDoc(doc(db, 'users', parentUid, 'children', childId), cleanUpdates)
  return cleanUpdates
}

export async function saveProgress(childId, letterId, progressData) {
  if (!isFirebaseReady) {
    const localDb = getLocalDb()
    localDb.progress[childId] = localDb.progress[childId] || {}
    localDb.progress[childId][letterId] = progressData
    saveLocalDb(localDb)
    return progressData
  }

  const childDoc = await resolveChildDoc(childId)
  await setDoc(doc(childDoc, 'letterProgress', String(letterId)), progressData, { merge: true })
  return progressData
}

export async function loadProgress(childId) {
  if (!isFirebaseReady) {
    const localDb = getLocalDb()
    return localDb.progress[childId] || {}
  }

  const childDoc = await resolveChildDoc(childId)
  const progressSnapshot = await getDocs(collection(childDoc, 'letterProgress'))

  return progressSnapshot.docs.reduce((result, item) => {
    result[item.id] = item.data()
    return result
  }, {})
}

export async function getParentProfile(parentUid) {
  if (!isFirebaseReady) {
    const localDb = getLocalDb()
    return localDb.parents[parentUid] || null
  }

  const snapshot = await getDoc(doc(db, 'users', parentUid))
  return snapshot.exists() ? snapshot.data() : null
}
