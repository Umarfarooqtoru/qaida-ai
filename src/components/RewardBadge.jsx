import { motion } from 'framer-motion'

export default function RewardBadge({ title, unlocked }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`rounded-3xl border p-4 text-center shadow-sm ${unlocked ? 'border-accent bg-accent/20 text-primary' : 'border-slate-200 bg-white text-slate-400'}`}
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-sm">
        {unlocked ? '🏅' : '🔒'}
      </div>
      <p className="mt-3 text-sm font-black">{title}</p>
    </motion.div>
  )
}
