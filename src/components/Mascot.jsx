import { motion } from 'framer-motion'

const moods = {
  happy: 'M10 34c5 3 11 3 16 0',
  thinking: 'M10 34c3-2 6-3 8 0 2 3 5 2 8 0',
  encouraging: 'M10 34c5-4 11-4 16 0',
}

export default function Mascot({ message, mood = 'encouraging' }) {
  return (
    <div className="flex flex-col gap-3 rounded-3xl bg-white/90 p-4 shadow-soft md:flex-row md:items-center">
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Number.POSITIVE_INFINITY, duration: 2.5 }}
        className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-accent/20"
      >
        <svg viewBox="0 0 64 64" className="h-20 w-20" role="img" aria-label="Friendly owl mascot">
          <circle cx="32" cy="32" r="28" fill="#F4D03F" />
          <circle cx="22" cy="26" r="8" fill="#fff" />
          <circle cx="42" cy="26" r="8" fill="#fff" />
          <circle cx="22" cy="26" r="3.5" fill="#1B4332" />
          <circle cx="42" cy="26" r="3.5" fill="#1B4332" />
          <path d="M27 40l5 5 5-5" fill="none" stroke="#1B4332" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d={moods[mood] || moods.encouraging} fill="none" stroke="#1B4332" strokeWidth="3" strokeLinecap="round" />
          <path d="M18 12l6 6" stroke="#1B4332" strokeWidth="3" strokeLinecap="round" />
          <path d="M46 12l-6 6" stroke="#1B4332" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </motion.div>
      <div className="rounded-3xl bg-background p-4 text-center md:flex-1 md:text-left">
        <p className="text-sm font-black uppercase tracking-[0.3em] text-secondary">Qaida Buddy</p>
        <p className="mt-2 text-base font-semibold text-slate-700">{message}</p>
      </div>
    </div>
  )
}
