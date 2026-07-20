import { motion } from 'framer-motion'

export default function ProgressMap({ letters, progress, currentLetterId }) {
  return (
    <div className="rounded-[2rem] bg-white p-6 shadow-soft">
      <div className="mb-5">
        <h3 className="text-2xl font-black text-primary">Progress Map</h3>
        <p className="text-sm font-semibold text-slate-500">A game-style path through all 28 Qaida letters.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {letters.map((letter) => {
          const mastery = progress[letter.id]?.mastery || 0
          const completed = mastery >= 0.8
          const current = letter.id === currentLetterId
          const locked = !completed && !current && mastery === 0 && letter.id > currentLetterId + 1

          return (
            <div key={letter.id} className="relative rounded-3xl border border-slate-100 bg-background p-4 text-center">
              <div className="absolute left-1/2 top-0 hidden h-6 w-px -translate-y-full bg-secondary/30 lg:block" />
              <motion.div
                animate={current ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                transition={{ repeat: current ? Number.POSITIVE_INFINITY : 0, duration: 1.8 }}
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-3xl font-black ${completed ? 'bg-accent text-primary' : current ? 'bg-secondary text-white' : locked ? 'bg-slate-200 text-slate-400' : 'bg-white text-primary'}`}
              >
                {completed ? '★' : letter.arabic}
              </motion.div>
              <p className="mt-3 font-arabic text-4xl text-primary">{letter.arabic}</p>
              <p className="mt-1 text-sm font-black text-primary">{letter.name}</p>
              <p className="text-xs font-semibold text-slate-500">Mastery {Math.round(mastery * 100)}%</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
