import { useCallback } from 'react'
import { GameShell, GameOver } from './GameShell'
import { useGameState } from '../hooks/useGameState'

const TIME_PER_QUESTION = 15

const ANIMALS = [
  '🐶','🐱','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐸',
  '🦋','🐝','🦄','🐬','🐠','🦖','🐙','🦀','🐧','🦉',
]

interface AnimalMeta { rotate: number; scale: number; tx: number; ty: number }
interface CountQuestion { count: number; animal: string; metas: AnimalMeta[]; choices: number[] }

function makeMetas(count: number): AnimalMeta[] {
  return Array.from({ length: count }, () => ({
    rotate: Math.random() * 24 - 12,
    scale: 0.88 + Math.random() * 0.28,
    tx: Math.random() * 6 - 3,
    ty: Math.random() * 6 - 3,
  }))
}

function makeGenerate(maxNumber: number) {
  return function generate(): CountQuestion {
    const count = Math.floor(Math.random() * maxNumber) + 1
    const animal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)]
    const metas = makeMetas(count)

    const wrongSet = new Set<number>()
    while (wrongSet.size < 3) {
      const offset = Math.floor(Math.random() * 4) + 1
      const wrong = Math.random() < 0.5 ? count + offset : Math.max(1, count - offset)
      if (wrong !== count) wrongSet.add(wrong)
    }
    return { count, animal, metas, choices: [count, ...Array.from(wrongSet)].sort(() => Math.random() - 0.5) }
  }
}

function gridCols(count: number): string {
  if (count <= 6)  return 'grid-cols-3'
  if (count <= 12) return 'grid-cols-4'
  if (count <= 20) return 'grid-cols-5'
  return 'grid-cols-6'
}

function emojiSize(count: number): string {
  if (count <= 10) return 'text-4xl'
  if (count <= 20) return 'text-3xl'
  return 'text-2xl'
}

interface Props { totalQuestions: number; maxNumber: number; onBack: () => void }

export default function CountingGame({ totalQuestions, maxNumber, onBack }: Props) {
  const gameId = `counting_${maxNumber}_${totalQuestions}`
  const gen = useCallback(makeGenerate(maxNumber), [maxNumber])
  const {
    question: q, correctCount, points, questionNum, lives, timeLeft, status,
    showConfetti, gameOver, gameOverReason, selected, handleChoice, restart,
  } = useGameState(gen, totalQuestions, TIME_PER_QUESTION, gameId)

  const question = q as CountQuestion

  if (gameOver) {
    return (
      <div>
        <GameOver gameId={gameId} points={points} correctCount={correctCount}
          totalQuestions={totalQuestions} reason={gameOverReason} onRestart={restart} />
        <div className="text-center -mt-4 pb-6">
          <button onClick={onBack} className="text-white/70 font-bold underline text-lg hover:text-white">← กลับเมนู</button>
        </div>
      </div>
    )
  }

  return (
    <GameShell
      points={points} lives={lives} questionNum={questionNum} totalQuestions={totalQuestions}
      timeLeft={timeLeft} timePerQuestion={TIME_PER_QUESTION}
      status={status} showConfetti={showConfetti} barFrom="from-orange-400" barTo="to-yellow-400"
    >
      <button onClick={onBack} className="text-gray-300 font-bold text-sm hover:text-gray-400 mb-2 block">← เมนู</button>

      <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl p-3 mb-4 text-center">
        <p className="text-gray-400 font-bold text-base mb-2">นับดูสิ มีกี่ตัว?</p>
        <div className={`grid ${gridCols(question.count)} gap-0.5 justify-items-center`}>
          {question.metas.map((m, i) => (
            <span key={i}
              className={`${emojiSize(question.count)} leading-none select-none inline-block`}
              style={{ transform: `rotate(${m.rotate}deg) scale(${m.scale}) translate(${m.tx}px,${m.ty}px)` }}>
              {question.animal}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {question.choices.map((choice) => {
          const isSelected = selected === choice
          const isCorrect  = choice === question.count
          let cls = 'text-4xl font-black py-4 rounded-2xl border-4 transition-all duration-200 active:scale-95 '
          if (status === 'idle')          cls += 'border-transparent bg-gray-100 text-gray-700 hover:bg-orange-100 hover:border-orange-300 hover:scale-105 cursor-pointer'
          else if (isCorrect)             cls += 'border-green-400 bg-green-100 text-green-600 animate-popIn'
          else if (isSelected)            cls += 'border-red-400 bg-red-100 text-red-500'
          else                            cls += 'border-transparent bg-gray-100 text-gray-400 cursor-default'
          return (
            <button key={choice} onClick={() => handleChoice(choice, question.count)}
              className={cls} disabled={status !== 'idle'}>{choice}</button>
          )
        })}
      </div>
    </GameShell>
  )
}
