import { useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import ParentDashboard from '../components/ParentDashboard'
import Mascot from '../components/Mascot'
import { useAppContext } from '../context/appContext'

export default function ParentLogin() {
  const {
    parent,
    children,
    currentChild,
    progress,
    login,
    register,
    selectChild,
    loading,
    error,
  } = useAppContext()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [pinInput, setPinInput] = useState('')
  const [pinUnlocked, setPinUnlocked] = useState(false)
  const pinKey = useMemo(() => (parent ? `qaida-ai-pin-${parent.uid}` : ''), [parent])
  const existingPin = typeof window !== 'undefined' && pinKey ? window.localStorage.getItem(pinKey) : null

  const handleSubmit = async (event) => {
    event.preventDefault()
    const action = mode === 'login' ? login : register
    await action(form)
  }

  const handleCreatePin = () => {
    if (pinInput.length === 4 && pinKey) {
      window.localStorage.setItem(pinKey, pinInput)
      setPinUnlocked(true)
    }
  }

  const handleUnlock = () => {
    if (pinInput === existingPin) {
      setPinUnlocked(true)
    }
  }

  if (parent && children.length > 0 && !currentChild) {
    return <Navigate to="/children" replace />
  }

  if (!parent) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_0.95fr]">
        <div className="space-y-5">
          <Mascot
            mood="encouraging"
            message="Parents can track every child, spot weak letters like ج / ح / خ, and gently guide daily practice."
          />
          <div className="rounded-[2rem] bg-white p-6 shadow-soft">
            <p className="text-sm font-black uppercase tracking-[0.3em] text-secondary">Parent access</p>
            <h1 className="mt-3 text-4xl font-black text-primary">
              {mode === 'login' ? 'Welcome back' : 'Create your parent account'}
            </h1>
            <p className="mt-2 text-slate-600">
              Sign in to manage child profiles, save progress, and open the parent dashboard.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-[2rem] bg-white p-6 shadow-soft">
          <div className="flex gap-3 rounded-full bg-background p-2">
            {['login', 'register'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setMode(type)}
                className={`flex-1 rounded-full px-4 py-3 text-sm font-black capitalize ${mode === type ? 'bg-primary text-white' : 'text-slate-600'}`}
              >
                {type}
              </button>
            ))}
          </div>
          <div className="mt-6 space-y-4">
            {mode === 'register' && (
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-600">Parent name</span>
                <input
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  className="min-touch w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-secondary/20 transition focus:ring-4"
                  placeholder="Umar"
                  required
                />
              </label>
            )}
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-600">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                className="min-touch w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-secondary/20 transition focus:ring-4"
                placeholder="parent@example.com"
                required
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-600">Password</span>
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                className="min-touch w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-secondary/20 transition focus:ring-4"
                placeholder="••••••••"
                required
              />
            </label>
            {error && <p className="rounded-2xl bg-rose-50 px-4 py-3 font-semibold text-rose-600">{error}</p>}
            <button type="submit" className="min-touch w-full rounded-2xl bg-primary px-5 py-3 font-black text-white">
              {loading ? 'Please wait...' : mode === 'login' ? 'Login as Parent' : 'Register Parent'}
            </button>
          </div>
        </form>
      </div>
    )
  }

  if (!existingPin) {
    return (
      <div className="mx-auto max-w-xl rounded-[2rem] bg-white p-6 shadow-soft">
        <h1 className="text-3xl font-black text-primary">Create your parent PIN</h1>
        <p className="mt-2 text-slate-600">Set a 4-digit PIN for the parent-only dashboard.</p>
        <input
          value={pinInput}
          onChange={(event) => setPinInput(event.target.value.replace(/\D/g, '').slice(0, 4))}
          className="min-touch mt-5 w-full rounded-2xl border border-slate-200 px-4 py-3 text-center text-2xl tracking-[0.5em] outline-none ring-secondary/20 transition focus:ring-4"
          placeholder="1234"
        />
        <button type="button" onClick={handleCreatePin} className="min-touch mt-4 w-full rounded-2xl bg-primary px-5 py-3 font-black text-white">
          Save PIN
        </button>
      </div>
    )
  }

  if (!pinUnlocked) {
    return (
      <div className="mx-auto max-w-xl rounded-[2rem] bg-white p-6 shadow-soft">
        <h1 className="text-3xl font-black text-primary">Enter parent PIN</h1>
        <p className="mt-2 text-slate-600">This keeps the dashboard parent-only.</p>
        <input
          value={pinInput}
          onChange={(event) => setPinInput(event.target.value.replace(/\D/g, '').slice(0, 4))}
          className="min-touch mt-5 w-full rounded-2xl border border-slate-200 px-4 py-3 text-center text-2xl tracking-[0.5em] outline-none ring-secondary/20 transition focus:ring-4"
          placeholder="••••"
        />
        <button type="button" onClick={handleUnlock} className="min-touch mt-4 w-full rounded-2xl bg-primary px-5 py-3 font-black text-white">
          Unlock dashboard
        </button>
        <Link to="/" className="mt-4 block text-center text-sm font-bold text-secondary">
          Back to child home
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Mascot mood="thinking" message="Here is your big-picture view: mastery, streaks, and weak-letter reminders for each child." />
      <ParentDashboard
        childProfiles={children}
        currentChild={currentChild}
        progress={progress}
        onSelectChild={selectChild}
      />
    </div>
  )
}
