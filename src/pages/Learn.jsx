import { useEffect, useMemo, useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import LetterCard from '../components/LetterCard'
import LetterShapeViewer from '../components/LetterShapeViewer'
import Mascot from '../components/Mascot'
import { useAppContext } from '../context/appContext'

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

export default function Learn() {
  const { currentChild, letters, nextLetter, weakLetters } = useAppContext()
  const [activeLetterId, setActiveLetterId] = useState(nextLetter?.id || letters[0]?.id)
  const navigate = useNavigate()

  useEffect(() => {
    if (nextLetter?.id) {
      setActiveLetterId((current) => current || nextLetter.id)
    }
  }, [nextLetter])

  const activeIndex = useMemo(
    () => Math.max(0, letters.findIndex((letter) => letter.id === activeLetterId)),
    [activeLetterId, letters],
  )
  const activeLetter = letters[activeIndex] || nextLetter || letters[0]

  if (!currentChild) {
    return <Navigate to="/children" replace />
  }

  return (
    <div className="space-y-6">
      <Mascot
        mood="encouraging"
        message={weakLetters[0]?.id === activeLetter.id
          ? `Remember: ${activeLetter.arabic} needs a little extra love today.`
          : `Listen carefully to ${activeLetter.name} and notice how its shape changes.`}
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
        <LetterCard letter={activeLetter} />
        <LetterShapeViewer letter={activeLetter} allLetters={letters} />
      </div>
      <div className="rounded-[2rem] bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.3em] text-secondary">Lesson controls</p>
            <h2 className="mt-2 text-2xl font-black text-primary">Guide your child through the next shape</h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => speakArabic(activeLetter.arabic)}
              className="min-touch rounded-3xl border border-secondary px-5 py-3 font-black text-secondary"
            >
              Hear It
            </button>
            <button
              type="button"
              onClick={() => setActiveLetterId(letters[(activeIndex + 1) % letters.length].id)}
              className="min-touch rounded-3xl bg-primary px-5 py-3 font-black text-white"
            >
              Next Letter
            </button>
            <button
              type="button"
              onClick={() => navigate('/quiz', { state: { letterId: activeLetter.id } })}
              className="min-touch rounded-3xl bg-accent px-5 py-3 font-black text-primary"
            >
              Practice Now
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
