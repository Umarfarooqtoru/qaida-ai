import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import QuizCard from '../components/QuizCard'
import Mascot from '../components/Mascot'
import { useAppContext } from '../context/appContext'
import { generateQuizQuestion, getNextLetter, pickQuestionType } from '../engine/adaptiveEngine'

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

export default function Quiz() {
  const { currentChild, letters, progress, weakLetters, submitLetterAnswer } = useAppContext()
  const location = useLocation()
  const [questionIndex, setQuestionIndex] = useState(0)
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [correctAnswers, setCorrectAnswers] = useState(0)
  const [earnedStars, setEarnedStars] = useState(0)
  const [startedAt, setStartedAt] = useState(Date.now())
  const [seenWeakLetters, setSeenWeakLetters] = useState([])
  const focusedLetterId = location.state?.letterId || null
  const weakMode = location.state?.mode === 'weak'
  const finished = questionIndex >= 10

  const focusPool = useMemo(() => {
    if (focusedLetterId) {
      return [focusedLetterId]
    }

    if (weakMode && weakLetters.length > 0) {
      return weakLetters.map((letter) => letter.id)
    }

    return []
  }, [focusedLetterId, weakLetters, weakMode])

  useEffect(() => {
    if (!currentChild) {
      return
    }

    const nextTarget = focusPool[questionIndex % Math.max(focusPool.length, 1)]
      ? letters.find((letter) => letter.id === focusPool[questionIndex % focusPool.length])
      : getNextLetter(progress, letters) || letters[(questionIndex + correctAnswers) % letters.length]
    const mastery = progress[nextTarget.id]?.mastery || 0
    const nextQuestionType = pickQuestionType(mastery)
    setCurrentQuestion(generateQuizQuestion(nextTarget, letters, nextQuestionType))
    setStartedAt(Date.now())
  }, [correctAnswers, currentChild, focusPool, letters, progress, questionIndex])

  if (!currentChild) {
    return <Navigate to="/children" replace />
  }

  if (finished) {
    return (
      <div className="space-y-6">
        <Mascot
          mood="happy"
          message={`Amazing work! You answered ${correctAnswers} out of 10 questions and earned ${earnedStars} stars today.`}
        />
        <div className="rounded-[2rem] bg-white p-6 shadow-soft">
          <h1 className="text-4xl font-black text-primary">Quiz complete</h1>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-background p-4 text-center">
              <p className="text-3xl font-black text-primary">{correctAnswers}/10</p>
              <p className="text-sm font-semibold text-slate-500">Correct answers</p>
            </div>
            <div className="rounded-3xl bg-background p-4 text-center">
              <p className="text-3xl font-black text-primary">{earnedStars}</p>
              <p className="text-sm font-semibold text-slate-500">Stars earned</p>
            </div>
            <div className="rounded-3xl bg-background p-4 text-center">
              <p className="text-3xl font-black text-primary">{seenWeakLetters.length}</p>
              <p className="text-sm font-semibold text-slate-500">Weak letters reviewed</p>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link to="/progress" className="min-touch rounded-3xl bg-primary px-5 py-3 text-center font-black text-white">
              View Progress
            </Link>
            <Link to="/learn" className="min-touch rounded-3xl border border-secondary px-5 py-3 text-center font-black text-secondary">
              Keep Learning
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const handleAnswer = async (option) => {
    const responseTime = Date.now() - startedAt
    const isCorrect = option.value === currentQuestion.correctAnswer
    const entry = await submitLetterAnswer(currentQuestion.targetLetter.id, isCorrect, responseTime)

    if (isCorrect) {
      setCorrectAnswers((current) => current + 1)
      speakArabic(currentQuestion.targetLetter.arabic)
    }

    const previousMastery = progress[currentQuestion.targetLetter.id]?.mastery || 0
    const gainedStars = isCorrect
      ? 1 + (progress[currentQuestion.targetLetter.id]?.correct ? 0 : 3) + (previousMastery < 0.8 && entry.mastery >= 0.8 ? 5 : 0)
      : 0
    setEarnedStars((current) => current + gainedStars)

    if ((entry.mastery || 0) < 0.5) {
      setSeenWeakLetters((current) =>
        current.includes(currentQuestion.targetLetter.id) ? current : [...current, currentQuestion.targetLetter.id],
      )
    }

    return isCorrect
  }

  const handleComplete = (wasCorrect) => {
    if (!wasCorrect && !seenWeakLetters.includes(currentQuestion.targetLetter.id)) {
      setSeenWeakLetters((current) => [...current, currentQuestion.targetLetter.id])
    }
    setQuestionIndex((current) => current + 1)
  }

  return (
    <div className="space-y-6">
      <Mascot
        mood={weakMode ? 'thinking' : 'encouraging'}
        message={weakMode
          ? 'This quiz is focusing on weaker letters so your child can build confidence quickly.'
          : 'A little bit of challenge, a little bit of fun, and a lot of smart review!'}
      />
      <div className="flex items-center justify-between rounded-[2rem] bg-white p-4 shadow-soft">
        <p className="font-black text-primary">Question {questionIndex + 1} / 10</p>
        <p className="font-bold text-secondary">Stars this session: {earnedStars}</p>
      </div>
      {currentQuestion && (
        <QuizCard question={currentQuestion} onAnswer={handleAnswer} onComplete={handleComplete} />
      )}
    </div>
  )
}
