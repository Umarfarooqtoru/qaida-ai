import { useCallback, useEffect, useMemo, useState } from 'react'
import { qaidaLetters, levelTitles, letterLookup } from '../data/qaida'
import { AppContext } from './appContext'
import { getNextLetter, getWeakLetters, recordAnswer } from '../engine/adaptiveEngine'
import {
  createChildProfile,
  getChildProfiles,
  loadProgress,
  loginParent,
  registerParent,
  saveProgress,
  updateChildProfile,
} from '../firebase/firebase'

const SESSION_KEY = 'qaida-ai-session'

function getToday() {
  return new Date().toISOString().slice(0, 10)
}

function getYesterday() {
  const date = new Date()
  date.setDate(date.getDate() - 1)
  return date.toISOString().slice(0, 10)
}

function calculateStreak(lastActiveDate, currentStreak) {
  const today = getToday()
  if (lastActiveDate === today) {
    return currentStreak || 1
  }

  if (lastActiveDate === getYesterday()) {
    return (currentStreak || 0) + 1
  }

  return 1
}

function calculateMasteryPercent(progress) {
  const total = qaidaLetters.length
  const mastered = qaidaLetters.reduce((sum, letter) => sum + (progress[letter.id]?.mastery || 0), 0)
  return Math.round((mastered / total) * 100)
}

function calculateStage(progress) {
  const masteredStages = qaidaLetters
    .filter((letter) => (progress[letter.id]?.mastery || 0) >= 0.6)
    .map((letter) => letter.stage)

  return masteredStages.length ? Math.min(6, Math.max(...masteredStages) + 1) : 1
}

function calculateBadges(progress, streak) {
  const mastered = (letterId) => (progress[letterId]?.mastery || 0) >= 0.8
  const allMastered = qaidaLetters.every((letter) => mastered(letter.id))
  const badges = []

  if (qaidaLetters.some((letter) => mastered(letter.id))) {
    badges.push('First Letter')
  }
  if ([1, 10, 27].every(mastered)) {
    badges.push('No Dots Club')
  }
  if ([2, 3, 4].every(mastered)) {
    badges.push('Dot Master')
  }
  if ([5, 6, 7].every(mastered)) {
    badges.push('Jeem Slayer')
  }
  if (streak >= 7) {
    badges.push('Week Warrior')
  }
  if (allMastered) {
    badges.push('Qaida Complete')
  }

  return badges
}

function buildLevel(xp) {
  const level = Math.min(10, Math.floor((xp || 0) / 50) + 1)
  return {
    level,
    title: levelTitles[level - 1],
  }
}

function normalizeUser(user) {
  return {
    uid: user.uid,
    email: user.email,
    name: user.displayName || user.name || user.email?.split('@')[0] || 'Parent',
  }
}

export function AppProvider({ children }) {
  const [parent, setParent] = useState(null)
  const [childrenProfiles, setChildrenProfiles] = useState([])
  const [currentChild, setCurrentChild] = useState(null)
  const [progress, setProgress] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshChildren = useCallback(async (parentUid, currentChildId) => {
    const childProfiles = await getChildProfiles(parentUid)
    setChildrenProfiles(childProfiles)
    const activeChild = childProfiles.find((child) => child.id === currentChildId) || childProfiles[0] || null
    setCurrentChild(activeChild)
    if (activeChild) {
      const loadedProgress = await loadProgress(activeChild.id)
      setProgress(loadedProgress)
    } else {
      setProgress({})
    }
    return childProfiles
  }, [])

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const session = window.localStorage.getItem(SESSION_KEY)
        if (!session) {
          setLoading(false)
          return
        }

        const parsed = JSON.parse(session)
        if (!parsed.parent) {
          setLoading(false)
          return
        }

        const normalizedParent = normalizeUser(parsed.parent)
        setParent(normalizedParent)
        await refreshChildren(normalizedParent.uid, parsed.currentChildId)
      } catch (restoreError) {
        setError(restoreError.message)
      } finally {
        setLoading(false)
      }
    }

    restoreSession()
  }, [refreshChildren])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    window.localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        parent,
        currentChildId: currentChild?.id || null,
      }),
    )
  }, [parent, currentChild])

  const authenticate = useCallback(async (mode, payload) => {
    setLoading(true)
    setError('')

    try {
      const credentials = mode === 'login'
        ? await loginParent(payload.email, payload.password)
        : await registerParent(payload.email, payload.password, payload.name)
      const normalizedParent = normalizeUser(credentials.user)
      setParent(normalizedParent)
      await refreshChildren(normalizedParent.uid)
      return normalizedParent
    } catch (authError) {
      setError(authError.message)
      throw authError
    } finally {
      setLoading(false)
    }
  }, [refreshChildren])

  const addChild = useCallback(async (childName, age) => {
    if (!parent) {
      return null
    }

    const profile = await createChildProfile(parent.uid, childName, age)
    const nextChildren = [...childrenProfiles, profile]
    setChildrenProfiles(nextChildren)
    setCurrentChild(profile)
    setProgress({})
    return profile
  }, [childrenProfiles, parent])

  const selectChild = useCallback(async (child) => {
    setCurrentChild(child)
    const loadedProgress = await loadProgress(child.id)
    setProgress(loadedProgress)
  }, [])

  const updateGamification = useCallback(async (nextProgress, previousEntry, nextEntry) => {
    if (!parent || !currentChild) {
      return null
    }

    const weakLetters = getWeakLetters(nextProgress, qaidaLetters)
    const starsEarned = nextEntry.lastAnswerCorrect
      ? 1 + ((previousEntry.correct || 0) === 0 ? 3 : 0) + ((previousEntry.mastery || 0) < 0.8 && nextEntry.mastery >= 0.8 ? 5 : 0)
      : 0
    const nextXp = (currentChild.xp || 0) + starsEarned
    const streak = calculateStreak(currentChild.lastActiveDate, currentChild.streak)
    const { level } = buildLevel(nextXp)
    const masteryPercent = calculateMasteryPercent(nextProgress)
    const badges = calculateBadges(nextProgress, streak)
    const updates = {
      totalStars: (currentChild.totalStars || 0) + starsEarned,
      xp: nextXp,
      level,
      masteryPercent,
      weakLetterIds: weakLetters.map((letter) => letter.id),
      badges,
      streak,
      currentStage: calculateStage(nextProgress),
      lastActiveDate: getToday(),
    }

    await updateChildProfile(parent.uid, currentChild.id, updates)
    const nextChild = { ...currentChild, ...updates }
    setCurrentChild(nextChild)
    setChildrenProfiles((existingChildren) =>
      existingChildren.map((child) => (child.id === nextChild.id ? nextChild : child)),
    )

    return { starsEarned, badges }
  }, [currentChild, parent])

  const submitLetterAnswer = useCallback(async (letterId, isCorrect, responseTime) => {
    const previousEntry = progress[letterId] || {}
    const nextProgress = recordAnswer(letterId, isCorrect, responseTime, progress)
    const nextEntry = nextProgress[letterId]

    setProgress(nextProgress)
    if (currentChild) {
      await saveProgress(currentChild.id, letterId, nextEntry)
      await updateGamification(nextProgress, previousEntry, nextEntry)
    }

    return nextEntry
  }, [currentChild, progress, updateGamification])

  const logout = useCallback(() => {
    setParent(null)
    setChildrenProfiles([])
    setCurrentChild(null)
    setProgress({})
    setError('')
    window.localStorage.removeItem(SESSION_KEY)
  }, [])

  const weakLetters = useMemo(
    () => getWeakLetters(progress, qaidaLetters),
    [progress],
  )
  const nextLetter = useMemo(() => getNextLetter(progress, qaidaLetters), [progress])
  const childStats = useMemo(() => {
    const xp = currentChild?.xp || 0
    const { level, title } = buildLevel(xp)

    return {
      masteryPercent: currentChild?.masteryPercent || calculateMasteryPercent(progress),
      weakLetters,
      totalStars: currentChild?.totalStars || 0,
      xp,
      streak: currentChild?.streak || 0,
      level,
      levelTitle: title,
      badges: currentChild?.badges || calculateBadges(progress, currentChild?.streak || 0),
      masteredCount: qaidaLetters.filter((letter) => (progress[letter.id]?.mastery || 0) >= 0.8).length,
      currentStage: currentChild?.currentStage || calculateStage(progress),
    }
  }, [currentChild, progress, weakLetters])

  const value = {
    parent,
    children: childrenProfiles,
    currentChild,
    progress,
    letters: qaidaLetters,
    letterLookup,
    loading,
    error,
    nextLetter,
    weakLetters,
    childStats,
    login: (payload) => authenticate('login', payload),
    register: (payload) => authenticate('register', payload),
    addChild,
    selectChild,
    submitLetterAnswer,
    refreshChildren,
    logout,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

