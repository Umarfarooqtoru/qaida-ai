import { Navigate } from 'react-router-dom'
import Mascot from '../components/Mascot'
import ProgressMap from '../components/ProgressMap'
import RewardBadge from '../components/RewardBadge'
import { useAppContext } from '../context/appContext'

const badgeList = [
  'First Letter',
  'No Dots Club',
  'Dot Master',
  'Jeem Slayer',
  'Week Warrior',
  'Qaida Complete',
]

export default function Progress() {
  const { currentChild, letters, progress, nextLetter, childStats } = useAppContext()

  if (!currentChild) {
    return <Navigate to="/children" replace />
  }

  return (
    <div className="space-y-6">
      <Mascot
        mood="happy"
        message={`You have mastered ${childStats.masteredCount} letters so far. Your next smart review is ${nextLetter?.arabic} ${nextLetter?.name}.`}
      />
      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-[2rem] bg-white p-5 text-center shadow-soft">
          <p className="text-3xl font-black text-primary">{childStats.masteryPercent}%</p>
          <p className="text-sm font-semibold text-slate-500">Overall mastery</p>
        </div>
        <div className="rounded-[2rem] bg-white p-5 text-center shadow-soft">
          <p className="text-3xl font-black text-primary">{childStats.level}</p>
          <p className="text-sm font-semibold text-slate-500">Level • {childStats.levelTitle}</p>
        </div>
        <div className="rounded-[2rem] bg-white p-5 text-center shadow-soft">
          <p className="text-3xl font-black text-primary">{childStats.xp}</p>
          <p className="text-sm font-semibold text-slate-500">XP total</p>
        </div>
        <div className="rounded-[2rem] bg-white p-5 text-center shadow-soft">
          <p className="text-3xl font-black text-primary">{childStats.streak}</p>
          <p className="text-sm font-semibold text-slate-500">Practice streak</p>
        </div>
      </div>
      <ProgressMap letters={letters} progress={progress} currentLetterId={nextLetter?.id || 1} />
      <div className="rounded-[2rem] bg-white p-6 shadow-soft">
        <h2 className="text-3xl font-black text-primary">Reward badges</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {badgeList.map((badge) => (
            <RewardBadge key={badge} title={badge} unlocked={childStats.badges.includes(badge)} />
          ))}
        </div>
      </div>
    </div>
  )
}
