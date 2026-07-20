import { useState } from 'react'
import { qaidaLetters, letterLookup } from '../data/qaida'

export default function ParentDashboard({ childProfiles, currentChild, progress, onSelectChild }) {
  const [showDetails, setShowDetails] = useState(false)

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-3">
        {childProfiles.map((child) => {
          const weakLetters = (child.weakLetterIds || []).map((id) => letterLookup[id]?.arabic).filter(Boolean)

          return (
            <button
              key={child.id}
              type="button"
              onClick={() => onSelectChild(child)}
              className={`rounded-[2rem] p-5 text-left shadow-soft transition ${currentChild?.id === child.id ? 'bg-primary text-white' : 'bg-white text-slate-700'}`}
            >
              <p className="text-2xl font-black">{child.name}</p>
              <p className="mt-1 font-semibold">{child.masteryPercent || 0}% mastery • {child.streak || 0} day streak</p>
              <p className="mt-4 text-sm font-bold">
                Needs help with: {weakLetters.length ? weakLetters.join(' ') : 'None right now'}
              </p>
              <p className="mt-2 text-sm font-semibold">Last active: {child.lastActiveDate || 'Not started yet'}</p>
            </button>
          )
        })}
      </div>

      {currentChild && (
        <div className="rounded-[2rem] bg-white p-6 shadow-soft">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-3xl font-black text-primary">{currentChild.name}'s dashboard</h3>
              <p className="mt-1 font-semibold text-slate-600">
                Level {currentChild.level || 1} • {currentChild.totalStars || 0} stars • {currentChild.xp || 0} XP
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowDetails((current) => !current)}
              className="min-touch rounded-full border border-secondary px-4 py-2 font-bold text-secondary"
            >
              {showDetails ? 'Hide details' : 'View details'}
            </button>
          </div>

          <div className="mt-6 h-4 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-secondary" style={{ width: `${currentChild.masteryPercent || 0}%` }} />
          </div>

          {showDetails && (
            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-500">
                    <th className="py-3 pr-4">Letter</th>
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Mastery</th>
                    <th className="py-3 pr-4">Correct</th>
                    <th className="py-3 pr-4">Wrong</th>
                    <th className="py-3 pr-4">Next review</th>
                  </tr>
                </thead>
                <tbody>
                  {qaidaLetters.map((letter) => {
                    const entry = progress[letter.id] || {}
                    return (
                      <tr key={letter.id} className="border-b border-slate-50">
                        <td className="py-3 pr-4 font-arabic text-3xl text-primary">{letter.arabic}</td>
                        <td className="py-3 pr-4 font-bold text-primary">{letter.name}</td>
                        <td className="py-3 pr-4">{Math.round((entry.mastery || 0) * 100)}%</td>
                        <td className="py-3 pr-4">{entry.correct || 0}</td>
                        <td className="py-3 pr-4">{entry.wrong || 0}</td>
                        <td className="py-3 pr-4">{entry.dueDate ? new Date(entry.dueDate).toLocaleDateString() : 'New'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
