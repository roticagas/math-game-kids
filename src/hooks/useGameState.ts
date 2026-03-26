import { useState, useEffect, useCallback, useRef } from 'react'
import { saveHighScore } from '../utils/highscore'

type Status = 'idle' | 'correct' | 'wrong' | 'timeout'

export function useGameState(
  generate: () => unknown,
  totalQuestions: number,
  timePerQuestion: number,
  gameId: string,
) {
  const [question, setQuestion] = useState(generate)
  const [correctCount, setCorrectCount] = useState(0)
  const [points, setPoints] = useState(0)
  const [questionNum, setQuestionNum] = useState(1)
  const [lives, setLives] = useState(3)
  const [timeLeft, setTimeLeft] = useState(timePerQuestion)
  const [status, setStatus] = useState<Status>('idle')
  const [showConfetti, setShowConfetti] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [gameOverReason, setGameOverReason] = useState<'complete' | 'lives'>('complete')
  const [selected, setSelected] = useState<number | null>(null)

  // Track points in a ref so the save-on-gameOver effect always sees the latest value
  const pointsRef = useRef(points)
  const correctRef = useRef(correctCount)
  pointsRef.current = points
  correctRef.current = correctCount

  // Countdown timer
  useEffect(() => {
    if (status !== 'idle' || gameOver) return
    if (timeLeft <= 0) {
      setLives((l) => l - 1)
      setStatus('timeout')
      return
    }
    const t = setTimeout(() => setTimeLeft((n) => n - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft, status, gameOver])

  const nextQuestion = useCallback(() => {
    if (questionNum >= totalQuestions) {
      setGameOverReason('complete')
      setGameOver(true)
      return
    }
    setQuestion(generate())
    setSelected(null)
    setStatus('idle')
    setShowConfetti(false)
    setTimeLeft(timePerQuestion)
    setQuestionNum((n) => n + 1)
  }, [questionNum, totalQuestions, generate, timePerQuestion])

  // React to status changes
  useEffect(() => {
    if (status === 'correct') {
      const t = setTimeout(nextQuestion, 1200)
      return () => clearTimeout(t)
    }
    if (status === 'wrong' || status === 'timeout') {
      const t = setTimeout(() => {
        if (lives <= 0) {
          setGameOverReason('lives')
          setGameOver(true)
        } else {
          setSelected(null)
          setStatus('idle')
          if (status === 'timeout') setTimeLeft(timePerQuestion)
        }
      }, 900)
      return () => clearTimeout(t)
    }
  }, [status, lives, nextQuestion, timePerQuestion])

  // Save highscore when game ends
  useEffect(() => {
    if (!gameOver) return
    saveHighScore(gameId, {
      points: pointsRef.current,
      correctCount: correctRef.current,
      totalQuestions,
      date: new Date().toLocaleDateString('th-TH'),
    })
  }, [gameOver, gameId, totalQuestions])

  function handleChoice(choice: number, answer: number) {
    if (status !== 'idle') return
    setSelected(choice)
    if (choice === answer) {
      const earned = Math.max(10, Math.ceil((timeLeft / timePerQuestion) * 100))
      setPoints((p) => p + earned)
      setCorrectCount((c) => c + 1)
      setStatus('correct')
      setShowConfetti(true)
    } else {
      setLives((l) => l - 1)
      setStatus('wrong')
    }
  }

  function restart() {
    setQuestion(generate())
    setSelected(null)
    setCorrectCount(0)
    setPoints(0)
    setQuestionNum(1)
    setLives(3)
    setTimeLeft(timePerQuestion)
    setStatus('idle')
    setShowConfetti(false)
    setGameOver(false)
  }

  return {
    question,
    correctCount,
    points,
    questionNum,
    lives,
    timeLeft,
    timePerQuestion,
    status,
    showConfetti,
    gameOver,
    gameOverReason,
    selected,
    handleChoice,
    restart,
  }
}
