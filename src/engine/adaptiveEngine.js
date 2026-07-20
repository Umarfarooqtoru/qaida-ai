const MINUTE = 60 * 1000
const DAY = 24 * 60 * 60 * 1000
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))

function normalizeEntry(entry = {}) {
  return {
    correct: 0,
    wrong: 0,
    lastSeen: null,
    mastery: 0,
    dueDate: null,
    consecutiveCorrect: 0,
    averageResponseTime: 0,
    ...entry,
  }
}

function getDueTime(dueDate) {
  if (!dueDate) {
    return Number.NEGATIVE_INFINITY
  }

  return new Date(dueDate).getTime()
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5)
}

function pickDistractors(targetLetter, allLetters, count = 3) {
  const similar = allLetters.filter((letter) =>
    targetLetter.similarLetters.includes(letter.id),
  )
  const others = allLetters.filter(
    (letter) => letter.id !== targetLetter.id && !targetLetter.similarLetters.includes(letter.id),
  )

  return [...similar, ...shuffle(others)].slice(0, count)
}

export function calculateMastery(letterProgress) {
  const progress = normalizeEntry(letterProgress)
  const totalAttempts = progress.correct + progress.wrong

  if (totalAttempts === 0) {
    return 0
  }

  const accuracy = progress.correct / totalAttempts
  const speedScore = progress.averageResponseTime
    ? clamp(1 - progress.averageResponseTime / 9000)
    : 0.45
  const streakScore = clamp(progress.consecutiveCorrect / 4)
  const wrongPenalty = clamp(progress.wrong / Math.max(totalAttempts * 2, 1), 0, 0.2)

  return Number(
    clamp(accuracy * 0.65 + speedScore * 0.15 + streakScore * 0.2 - wrongPenalty).toFixed(2),
  )
}

export function calculateNextReview(letterId, currentProgress) {
  const entry = normalizeEntry(currentProgress?.[letterId])
  const now = Date.now()

  if (entry.lastAnswerCorrect === false) {
    return new Date(now + MINUTE).toISOString()
  }

  if (entry.correct <= 1) {
    return new Date(now + DAY).toISOString()
  }

  if (entry.correct === 2) {
    return new Date(now + DAY * 3).toISOString()
  }

  if (entry.mastery > 0.8) {
    return new Date(now + DAY * 7).toISOString()
  }

  return new Date(now + DAY * 3).toISOString()
}

export function recordAnswer(letterId, isCorrect, responseTime, currentProgress = {}) {
  const previousEntry = normalizeEntry(currentProgress[letterId])
  const attempts = previousEntry.correct + previousEntry.wrong
  const nextEntry = {
    ...previousEntry,
    correct: previousEntry.correct + (isCorrect ? 1 : 0),
    wrong: previousEntry.wrong + (isCorrect ? 0 : 1),
    lastSeen: new Date().toISOString(),
    lastAnswerCorrect: isCorrect,
    consecutiveCorrect: isCorrect ? previousEntry.consecutiveCorrect + 1 : 0,
    averageResponseTime:
      attempts === 0
        ? responseTime
        : Math.round((previousEntry.averageResponseTime * attempts + responseTime) / (attempts + 1)),
  }

  nextEntry.mastery = calculateMastery(nextEntry)
  nextEntry.dueDate = calculateNextReview(letterId, {
    ...currentProgress,
    [letterId]: nextEntry,
  })

  return {
    ...currentProgress,
    [letterId]: nextEntry,
  }
}

export function getWeakLetters(allProgress = {}, allLetters = []) {
  return allLetters
    .map((letter) => ({
      ...letter,
      progress: normalizeEntry(allProgress[letter.id]),
      mastery: normalizeEntry(allProgress[letter.id]).mastery,
    }))
    .filter((letter) => letter.mastery < 0.5 && letter.progress.correct + letter.progress.wrong > 0)
    .sort((left, right) => left.mastery - right.mastery || left.id - right.id)
}

export function getNextLetter(allProgress = {}, allLetters = []) {
  const now = Date.now()
  const overdueLetters = allLetters
    .map((letter) => ({
      letter,
      progress: normalizeEntry(allProgress[letter.id]),
    }))
    .filter(({ progress }) => progress.dueDate && getDueTime(progress.dueDate) <= now)
    .sort((left, right) => getDueTime(left.progress.dueDate) - getDueTime(right.progress.dueDate))

  if (overdueLetters.length > 0) {
    return overdueLetters[0].letter
  }

  const weakLetters = getWeakLetters(allProgress, allLetters)
  if (weakLetters.length > 0) {
    return weakLetters[0]
  }

  const newLetter = allLetters.find((letter) => !allProgress[letter.id])
  if (newLetter) {
    return newLetter
  }

  return allLetters
    .map((letter) => ({
      letter,
      progress: normalizeEntry(allProgress[letter.id]),
    }))
    .sort((left, right) => left.progress.mastery - right.progress.mastery || left.letter.id - right.letter.id)[0]
    ?.letter
}

export function pickQuestionType(mastery) {
  const pool = mastery < 0.3
    ? ['identify']
    : mastery <= 0.6
      ? ['identify', 'recall']
      : ['identify', 'recall', 'position', 'dotCount']

  return pool[Math.floor(Math.random() * pool.length)]
}

export function generateQuizQuestion(targetLetter, allLetters, questionType) {
  const distractors = pickDistractors(targetLetter, allLetters)

  if (questionType === 'recall') {
    const options = shuffle([targetLetter, ...distractors]).map((letter) => ({
      label: letter.arabic,
      value: letter.id,
      helper: letter.name,
    }))

    return {
      type: 'recall',
      targetLetter,
      prompt: `Choose the Arabic letter for ${targetLetter.name}`,
      promptDetail: targetLetter.urdu,
      options,
      correctAnswer: targetLetter.id,
      explanation: `${targetLetter.name} is written as ${targetLetter.arabic}.`,
    }
  }

  if (questionType === 'position') {
    const positions = [
      { key: 'isolated', label: 'Isolated', urdu: 'اکیلا' },
      { key: 'initial', label: 'Beginning', urdu: 'ابتدائی' },
      { key: 'medial', label: 'Middle', urdu: 'درمیانی' },
      { key: 'final', label: 'End', urdu: 'آخری' },
    ]
    const targetPosition = positions[Math.floor(Math.random() * positions.length)]

    return {
      type: 'position',
      targetLetter,
      prompt: `What position is this ${targetLetter.name} shape?`,
      promptDetail: targetLetter.positions[targetPosition.key],
      options: positions.map((position) => ({
        label: `${position.label} • ${position.urdu}`,
        value: position.key,
      })),
      correctAnswer: targetPosition.key,
      explanation: `${targetLetter.positions[targetPosition.key]} is the ${targetPosition.label.toLowerCase()} form of ${targetLetter.name}.`,
    }
  }

  if (questionType === 'dotCount') {
    const allCounts = [0, 1, 2, 3]
    const options = shuffle(allCounts).map((count) => ({
      label: `${count} dot${count === 1 ? '' : 's'}`,
      value: count,
    }))

    return {
      type: 'dotCount',
      targetLetter,
      prompt: `How many dots does ${targetLetter.arabic} have?`,
      promptDetail: targetLetter.name,
      options,
      correctAnswer: targetLetter.dotCount,
      explanation: `${targetLetter.name} has ${targetLetter.dotCount} dot${targetLetter.dotCount === 1 ? '' : 's'}.`,
    }
  }

  const options = shuffle([targetLetter, ...distractors]).map((letter) => ({
    label: `${letter.name} • ${letter.urdu}`,
    value: letter.id,
    helper: letter.arabic,
  }))

  return {
    type: 'identify',
    targetLetter,
    prompt: 'Which letter is this?',
    promptDetail: targetLetter.arabic,
    options,
    correctAnswer: targetLetter.id,
    explanation: `${targetLetter.arabic} is ${targetLetter.name}.`,
  }
}
