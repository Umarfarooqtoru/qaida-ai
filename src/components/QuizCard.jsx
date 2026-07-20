import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

export default function QuizCard({ question, onAnswer, onComplete }) {
  const [attempts, setAttempts] = useState(0)
  const [status, setStatus] = useState('idle')
  const [locked, setLocked] = useState(false)
  const [selectedValue, setSelectedValue] = useState(null)

  useEffect(() => {
    setAttempts(0)
    setStatus('idle')
    setLocked(false)
    setSelectedValue(null)
  }, [question])

  const handleChoice = async (option) => {
    if (locked) {
      return
    }

    setSelectedValue(option.value)
    const isCorrect = await onAnswer(option)

    if (isCorrect) {
      setStatus('correct')
      setLocked(true)
      window.setTimeout(() => onComplete(true), 1100)
      return
    }

    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)
    setStatus('wrong')

    if (nextAttempts >= 2) {
      setLocked(true)
      window.setTimeout(() => {
        setStatus('revealed')
        onComplete(false)
      }, 1400)
    }
  }

  return (
    <div className="rounded-[2rem] bg-white p-6 shadow-soft">
      <div className="text-center">
        <p className="text-sm font-black uppercase tracking-[0.3em] text-secondary">Quiz Time</p>
        <h2 className="mt-3 text-2xl font-black text-primary">{question.prompt}</h2>
        <div className="mt-4 rounded-3xl bg-background p-5">
          <p className={`font-arabic ${question.type === 'identify' || question.type === 'dotCount' ? 'text-7xl' : 'text-5xl'} text-primary`}>
            {question.promptDetail}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {question.options.map((option) => {
          const isCorrect = option.value === question.correctAnswer
          const isSelected = option.value === selectedValue
          const highlightClass = status === 'revealed' && isCorrect
            ? 'border-secondary bg-secondary text-white'
            : status === 'correct' && isSelected
              ? 'border-secondary bg-secondary text-white'
              : status === 'wrong' && isSelected
                ? 'border-rose-400 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-white text-slate-700'

          return (
            <motion.button
              key={option.value}
              type="button"
              whileTap={{ scale: 0.98 }}
              animate={status === 'wrong' && isSelected ? { x: [0, -8, 8, -4, 4, 0] } : { x: 0 }}
              onClick={() => handleChoice(option)}
              className={`min-touch rounded-3xl border px-5 py-4 text-left text-lg font-bold shadow-sm transition ${highlightClass}`}
            >
              <span className="block">{option.label}</span>
              {option.helper && <span className="mt-2 block text-sm font-semibold opacity-75">{option.helper}</span>}
            </motion.button>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        {status !== 'idle' && (
          <motion.div
            key={status}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`mt-5 rounded-3xl p-4 text-center font-bold ${status === 'correct' ? 'bg-secondary/10 text-secondary' : status === 'revealed' ? 'bg-accent/20 text-primary' : 'bg-rose-50 text-rose-600'}`}
          >
            {status === 'correct' && '✅ Great job! +⭐ Keep going!'}
            {status === 'wrong' && '❌ Try again. You can do it!'}
            {status === 'revealed' && `⭐ The correct answer is: ${question.explanation}`}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
