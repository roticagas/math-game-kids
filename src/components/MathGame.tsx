import { useCallback } from 'react'
import { GameShell, GameOver } from './GameShell'
import { useGameState } from '../hooks/useGameState'

const TIME_PER_QUESTION = 10

interface Question { a: number; b: number; answer: number; choices: number[] }

function makeChoices(answer: number, min: number): number[] {
  const wrongSet = new Set<number>()
  while (wrongSet.size < 3) {
    const offset = Math.floor(Math.random() * 5) + 1
    const wrong = Math.random() < 0.5 ? answer + offset : Math.max(min, answer - offset)
    if (wrong !== answer) wrongSet.add(wrong)
  }
  return [answer, ...Array.from(wrongSet)].sort(() => Math.random() - 0.5)
}

// Addition: a + b ≤ maxAnswer
function makeAdd(maxAnswer: number) {
  return function (): Question {
    const a = Math.floor(Math.random() * (maxAnswer - 1)) + 1     // 1 .. maxAnswer-1
    const b = Math.floor(Math.random() * (maxAnswer - a)) + 1     // 1 .. maxAnswer-a → sum ≤ maxAnswer
    return { a, b, answer: a + b, choices: makeChoices(a + b, 2) }
  }
}

// Subtraction: a ≤ maxNumber, a − b ≤ maxResult  →  b ≥ a − maxResult
function makeSub(maxNumber: number, maxResult: number) {
  return function (): Question {
    const a = Math.floor(Math.random() * maxNumber) + 1
    const bMin = Math.max(0, a - maxResult)
    const b = bMin + Math.floor(Math.random() * (a - bMin + 1)) // bMin .. a
    return { a, b, answer: a - b, choices: makeChoices(a - b, 0) }
  }
}

interface Props {
  operation: 'add' | 'subtract'
  totalQuestions: number
  maxNumber: number   // upper bound for operands (subtraction)
  maxAnswer: number   // upper bound for the answer/result
  onBack: () => void
}

export default function MathGame({ operation, totalQuestions, maxNumber, maxAnswer, onBack }: Props) {
  const gameId = `${operation}_${maxNumber}_${maxAnswer}_${totalQuestions}`
  const gen = useCallback(
    operation === 'add' ? makeAdd(maxAnswer) : makeSub(maxNumber, maxAnswer),
    [operation, maxNumber, maxAnswer],
  )
  const {
    question: q, correctCount, points, questionNum, lives, timeLeft, status,
    showConfetti, gameOver, gameOverReason, selected, handleChoice, restart,
  } = useGameState(gen, totalQuestions, TIME_PER_QUESTION, gameId)

  const question = q as Question
  const isAdd = operation === 'add'
  const symbol = isAdd ? '+' : '−'
  const barFrom = isAdd ? 'from-purple-400' : 'from-blue-400'
  const barTo = isAdd ? 'to-pink-400' : 'to-teal-400'
  const hoverColor = isAdd
    ? 'hover:bg-purple-100 hover:border-purple-300'
    : 'hover:bg-blue-100 hover:border-blue-300'
  const qColor = isAdd ? 'text-purple-700' : 'text-blue-700'
  const bgGrad = isAdd ? 'from-purple-50 to-pink-50' : 'from-blue-50 to-teal-50'

  if (gameOver) {
    return (
      <div>
        <GameOver gameId={gameId} points={points} correctCount={correctCount}
          totalQuestions={totalQuestions} reason={gameOverReason} onRestart={restart} />
        <div className="text-center -mt-4 pb-6">
          <button onClick={onBack} className="text-white/70 font-bold underline text-lg hover:text-white">
            ← กลับเมนู
          </button>
        </div>
      </div>
    )
  }

  return (
    <GameShell
      points={points} lives={lives} questionNum={questionNum} totalQuestions={totalQuestions}
      timeLeft={timeLeft} timePerQuestion={TIME_PER_QUESTION}
      status={status} showConfetti={showConfetti} barFrom={barFrom} barTo={barTo}
    >
      <button onClick={onBack} className="text-gray-300 font-bold text-sm hover:text-gray-400 mb-2 block">
        ← เมนู
      </button>

      <div className={`bg-gradient-to-br ${bgGrad} rounded-2xl p-5 mb-5 text-center`}>
        <p className="text-gray-400 font-bold text-base mb-1">โจทย์คำถาม</p>
        <p className={`text-7xl font-black tracking-wide transition-all
          ${status === 'correct' ? 'text-green-500 scale-110' : ''}
          ${status === 'wrong' || status === 'timeout' ? 'text-red-500' : ''}
          ${status === 'idle' ? qColor : ''}
        `}>
          {question.a} {symbol} {question.b} = ?
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {question.choices.map((choice) => {
          const isSelected = selected === choice
          const isCorrect = choice === question.answer
          let cls = 'text-4xl font-black py-5 rounded-2xl border-4 transition-all duration-200 active:scale-95 '
          if (status === 'idle') {
            cls += `border-transparent bg-gray-100 text-gray-700 ${hoverColor} hover:scale-105 cursor-pointer`
          } else if (isCorrect) {
            cls += 'border-green-400 bg-green-100 text-green-600 animate-popIn'
          } else if (isSelected && !isCorrect) {
            cls += 'border-red-400 bg-red-100 text-red-500'
          } else {
            cls += 'border-transparent bg-gray-100 text-gray-400 cursor-default'
          }
          return (
            <button key={choice} onClick={() => handleChoice(choice, question.answer)}
              className={cls} disabled={status !== 'idle'}>
              {choice}
            </button>
          )
        })}
      </div>
    </GameShell>
  )
}
