import { Link, Navigate } from 'react-router-dom'
import Mascot from '../components/Mascot'
import { useAppContext } from '../context/appContext'

export default function Home() {
  const { currentChild, nextLetter, childStats } = useAppContext()

  if (!currentChild) {
    return <Navigate to="/children" replace />
  }

  const weakTip = childStats.weakLetters[0]
    ? `Remember: ${childStats.weakLetters[0].arabic} is ${childStats.weakLetters[0].name}. Let's practice it today!`
    : `You're doing great! Next up is ${nextLetter?.arabic} ${nextLetter?.name}.`

  return (
    <div className="space-y-6">
      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[2rem] bg-white p-6 shadow-soft">
          <p className="text-sm font-black uppercase tracking-[0.3em] text-secondary">Salaam, {currentChild.name}</p>
          <h1 className="mt-3 text-4xl font-black text-primary">Ready for today's Qaida adventure?</h1>
          <p className="mt-3 text-lg leading-8 text-slate-600">
            Your AI lesson path keeps reviewing weak letters, growing your streak, and bringing back tricky shapes right on time.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-background p-4 text-center">
              <p className="text-3xl font-black text-primary">{childStats.totalStars}</p>
              <p className="text-sm font-semibold text-slate-500">Stars earned</p>
            </div>
            <div className="rounded-3xl bg-background p-4 text-center">
              <p className="text-3xl font-black text-primary">{childStats.streak}</p>
              <p className="text-sm font-semibold text-slate-500">Day streak</p>
            </div>
            <div className="rounded-3xl bg-background p-4 text-center">
              <p className="text-3xl font-black text-primary">{childStats.masteryPercent}%</p>
              <p className="text-sm font-semibold text-slate-500">Overall mastery</p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Link to="/learn" className="min-touch rounded-3xl bg-primary px-5 py-4 text-center text-lg font-black text-white shadow-lg">
              Continue Learning
            </Link>
            <Link to="/quiz" state={{ mode: 'weak' }} className="min-touch rounded-3xl bg-secondary px-5 py-4 text-center text-lg font-black text-white shadow-lg">
              Practice Weak Letters
            </Link>
            <Link to="/quiz" className="min-touch rounded-3xl bg-accent px-5 py-4 text-center text-lg font-black text-primary shadow-lg">
              Quiz Time
            </Link>
          </div>
        </div>
        <Mascot message={weakTip} mood={childStats.weakLetters.length ? 'thinking' : 'happy'} />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-[2rem] bg-white p-6 shadow-soft lg:col-span-2">
          <p className="text-sm font-black uppercase tracking-[0.3em] text-secondary">AI focus letter</p>
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-arabic text-8xl text-primary">{nextLetter?.arabic}</p>
              <h2 className="text-3xl font-black text-primary">{nextLetter?.name}</h2>
              <p className="font-bold text-secondary">{nextLetter?.urdu}</p>
            </div>
            <div className="rounded-3xl bg-background p-4 text-slate-600">
              <p className="font-semibold">{nextLetter?.description}</p>
            </div>
          </div>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-soft">
          <h3 className="text-2xl font-black text-primary">Parent corner</h3>
          <p className="mt-2 text-slate-600">Open the PIN-protected dashboard to track progress for every learner.</p>
          <Link to="/parent" className="min-touch mt-5 inline-flex w-full items-center justify-center rounded-3xl border border-secondary px-5 py-3 font-black text-secondary">
            Parent View
          </Link>
        </div>
      </section>
    </div>
  )
}
