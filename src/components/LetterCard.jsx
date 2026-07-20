import { useMemo, useState } from 'react'
import { FaVolumeUp } from 'react-icons/fa'
import { motion } from 'framer-motion'

function speakArabic(text) {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    return
  }

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ar-SA'
  utterance.rate = 0.7
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
}

function DotPreview({ dotCount, dotPosition }) {
  const dots = useMemo(() => Array.from({ length: dotCount }, (_, index) => index), [dotCount])

  if (!dotCount) {
    return <p className="text-sm font-semibold text-slate-500">No dots to remember</p>
  }

  return (
    <div className="flex flex-col items-center gap-2">
      {(dotPosition === 'above' || dotPosition === 'both') && (
        <div className="flex gap-2">
          {dots.map((dot) => (
            <span key={`top-${dot}`} className="h-3 w-3 rounded-full bg-accent shadow-sm" />
          ))}
        </div>
      )}
      <p className="text-sm font-semibold text-slate-600">{dotCount} golden dot{dotCount === 1 ? '' : 's'} {dotPosition}</p>
      {dotPosition === 'below' && (
        <div className="flex gap-2">
          {dots.map((dot) => (
            <span key={`bottom-${dot}`} className="h-3 w-3 rounded-full bg-accent shadow-sm" />
          ))}
        </div>
      )}
    </div>
  )
}

export default function LetterCard({ letter }) {
  const [isPlaying, setIsPlaying] = useState(false)

  const playAudio = async () => {
    setIsPlaying(true)
    const audio = new Audio(letter.audio)
    audio.onended = () => setIsPlaying(false)
    audio.onerror = () => {
      setIsPlaying(false)
      speakArabic(letter.arabic)
    }

    try {
      await audio.play()
    } catch {
      setIsPlaying(false)
      speakArabic(letter.arabic)
    }
  }

  return (
    <div className="rounded-[2rem] bg-white p-6 shadow-soft">
      <div className="flex flex-col items-center gap-5 text-center">
        <motion.div
          animate={isPlaying ? { scale: [1, 1.05, 1], boxShadow: ['0 0 0 rgba(244,208,63,0.2)', '0 0 30px rgba(244,208,63,0.45)', '0 0 0 rgba(244,208,63,0.2)'] } : { scale: 1 }}
          transition={{ duration: 1.2, repeat: isPlaying ? Number.POSITIVE_INFINITY : 0 }}
          className="flex h-48 w-48 items-center justify-center rounded-full bg-background text-[8.5rem] text-primary"
        >
          <span className="font-arabic leading-none">{letter.arabic}</span>
        </motion.div>
        <div>
          <h2 className="text-3xl font-black text-primary">{letter.name}</h2>
          <p className="mt-1 text-2xl font-bold text-secondary">{letter.urdu}</p>
        </div>
        <button
          type="button"
          onClick={playAudio}
          className="min-touch inline-flex items-center gap-3 rounded-full bg-secondary px-6 py-3 font-bold text-white shadow-lg transition hover:bg-primary"
        >
          <FaVolumeUp className={isPlaying ? 'animate-pulse' : ''} />
          Play Letter Sound
        </button>
        <DotPreview dotCount={letter.dotCount} dotPosition={letter.dotPosition} />
        <p className="max-w-xl text-base font-medium leading-7 text-slate-600">{letter.description}</p>
      </div>
    </div>
  )
}
