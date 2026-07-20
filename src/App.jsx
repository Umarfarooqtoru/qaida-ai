import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import ChildSelector from './components/ChildSelector'
import Mascot from './components/Mascot'
import { useAppContext } from './context/appContext'
import Home from './pages/Home'
import Learn from './pages/Learn'
import ParentLogin from './pages/ParentLogin'
import Progress from './pages/Progress'
import Quiz from './pages/Quiz'

function AppShell({ children }) {
  const { parent, currentChild, children: childProfiles, addChild, selectChild, logout } = useAppContext()

  return (
    <div className="min-h-screen bg-background text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-[2rem] bg-white/90 p-5 shadow-soft">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.35em] text-secondary">Qaida AI</p>
              <h1 className="mt-2 text-3xl font-black text-primary">Adaptive Arabic learning for children</h1>
              <p className="mt-2 text-slate-600">
                Learn letters, compare shapes, and review weak spots with a fun kid-friendly guide.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {['/', '/learn', '/quiz', '/progress', '/children', '/parent'].map((path) => (
                <NavLink
                  key={path}
                  to={path}
                  className={({ isActive }) =>
                    `min-touch rounded-full px-4 py-2 text-sm font-black ${isActive ? 'bg-primary text-white' : 'bg-background text-slate-600'}`
                  }
                >
                  {{ '/': 'Home', '/learn': 'Learn', '/quiz': 'Quiz', '/progress': 'Progress', '/children': 'Children', '/parent': 'Parent' }[path]}
                </NavLink>
              ))}
              {parent && (
                <button
                  type="button"
                  onClick={logout}
                  className="min-touch rounded-full border border-rose-300 px-4 py-2 text-sm font-black text-rose-600"
                >
                  Logout
                </button>
              )}
            </div>
          </div>
          {currentChild && (
            <div className="mt-4 rounded-3xl bg-background px-4 py-3 text-sm font-bold text-slate-600">
              Active learner: <span className="text-primary">{currentChild.name}</span> • {currentChild.masteryPercent || 0}% mastery • {currentChild.streak || 0} day streak
            </div>
          )}
        </header>

        <main className="flex-1 py-6">{children}</main>

        {!parent && (
          <footer className="pb-3">
            <Mascot message="Create a parent account to add children and start a personalized Qaida journey." />
          </footer>
        )}

        {parent && childProfiles.length === 0 && (
          <div className="pb-6">
            <ChildSelector
              childProfiles={childProfiles}
              currentChild={currentChild}
              onSelect={selectChild}
              onCreate={addChild}
            />
          </div>
        )}
      </div>
    </div>
  )
}

function ChildrenPage() {
  const { parent, children, currentChild, addChild, selectChild } = useAppContext()

  if (!parent) {
    return <Navigate to="/parent" replace />
  }

  return (
    <ChildSelector
      childProfiles={children}
      currentChild={currentChild}
      onSelect={selectChild}
      onCreate={addChild}
    />
  )
}

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/children" element={<ChildrenPage />} />
        <Route path="/parent" element={<ParentLogin />} />
      </Routes>
    </AppShell>
  )
}
