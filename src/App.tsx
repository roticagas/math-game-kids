import { useState } from 'react'
import CountingGame from './components/CountingGame'
import MathGame from './components/MathGame'

type GameId = 'counting' | 'add' | 'subtract'
type Difficulty = 'easy' | 'normal' | 'hard'

const DIFFICULTY_CONFIG: Record<Difficulty, {
  label: string; emoji: string
  countMax: number   // counting game: max count
  addMax: number     // addition: max answer  (a + b ≤ addMax)
  subNumMax: number  // subtraction: max operand
  subResMax: number  // subtraction: max result
  descAdd: string
  descSub: string
  descCount: string
}> = {
  easy:   { label: 'ง่าย',    emoji: '🌱', countMax: 10, addMax: 10, subNumMax: 10, subResMax: 5,  descAdd: 'ผลลัพธ์ ≤ 10', descSub: 'เลข ≤ 10, ผล ≤ 5',  descCount: 'นับ 1–10' },
  normal: { label: 'ปานกลาง', emoji: '⭐', countMax: 20, addMax: 20, subNumMax: 20, subResMax: 20, descAdd: 'ผลลัพธ์ ≤ 20', descSub: 'เลข ≤ 20, ผล ≤ 20', descCount: 'นับ 1–20' },
  hard:   { label: 'ยาก',     emoji: '🔥', countMax: 30, addMax: 30, subNumMax: 30, subResMax: 30, descAdd: 'ผลลัพธ์ ≤ 30', descSub: 'เลข ≤ 30, ผล ≤ 30', descCount: 'นับ 1–30' },
}

const GAMES: { id: GameId; emoji: string; title: string; from: string; to: string; shadow: string; descKey: 'descAdd' | 'descSub' | 'descCount' }[] = [
  { id: 'counting', emoji: '🐾', title: 'นับเลข',  from: 'from-orange-400', to: 'to-yellow-400', shadow: 'shadow-orange-200', descKey: 'descCount' },
  { id: 'add',      emoji: '➕', title: 'บวกเลข', from: 'from-purple-500', to: 'to-pink-400',   shadow: 'shadow-purple-200', descKey: 'descAdd'   },
  { id: 'subtract', emoji: '➖', title: 'ลบเลข',  from: 'from-blue-500',  to: 'to-teal-400',   shadow: 'shadow-blue-200',   descKey: 'descSub'   },
]

const ROUND_OPTIONS = [10, 20, 50]

interface ActiveGame {
  id: GameId
  totalQuestions: number
  countMax: number
  addMax: number
  subNumMax: number
  subResMax: number
}

export default function App() {
  const [active, setActive]         = useState<ActiveGame | null>(null)
  const [rounds, setRounds]         = useState(10)
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')

  const cfg = DIFFICULTY_CONFIG[difficulty]

  if (active?.id === 'counting') return <CountingGame totalQuestions={active.totalQuestions} maxNumber={active.countMax} onBack={() => setActive(null)} />
  if (active?.id === 'add')      return <MathGame operation="add"      totalQuestions={active.totalQuestions} maxNumber={active.addMax}    maxAnswer={active.addMax}    onBack={() => setActive(null)} />
  if (active?.id === 'subtract') return <MathGame operation="subtract" totalQuestions={active.totalQuestions} maxNumber={active.subNumMax}  maxAnswer={active.subResMax} onBack={() => setActive(null)} />

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-5">
      {/* Title */}
      <div className="text-center">
        <div className="text-6xl mb-2">🧮</div>
        <h1 className="text-5xl font-black text-white drop-shadow-lg">Math 101</h1>
        <p className="text-white/80 text-xl font-bold mt-1">เลือกเกมที่อยากเล่น!</p>
      </div>

      {/* Difficulty selector */}
      <div className="bg-white/20 backdrop-blur rounded-2xl px-5 py-3 w-full max-w-xs">
        <p className="text-white font-black text-center mb-2">ระดับความยาก</p>
        <div className="flex gap-2">
          {(Object.entries(DIFFICULTY_CONFIG) as [Difficulty, typeof DIFFICULTY_CONFIG[Difficulty]][]).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => setDifficulty(key)}
              className={`flex-1 flex flex-col items-center py-2 rounded-xl font-black text-sm transition-all
                ${difficulty === key
                  ? 'bg-white text-purple-600 shadow-lg scale-105'
                  : 'bg-white/30 text-white hover:bg-white/50'}`}
            >
              <span className="text-xl">{cfg.emoji}</span>
              <span>{cfg.label}</span>
              <span className={`text-xs font-bold ${difficulty === key ? 'text-purple-400' : 'text-white/60'}`}>{cfg.descCount}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Round selector */}
      <div className="bg-white/20 backdrop-blur rounded-2xl px-5 py-3 flex items-center gap-3">
        <span className="text-white font-black text-lg">จำนวนด่าน:</span>
        <div className="flex gap-2">
          {ROUND_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => setRounds(n)}
              className={`w-12 h-12 rounded-xl font-black text-lg transition-all
                ${rounds === n ? 'bg-white text-purple-600 shadow-lg scale-110' : 'bg-white/30 text-white hover:bg-white/50'}`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Game cards */}
      <div className="flex flex-col gap-4 w-full max-w-xs">
        {GAMES.map((game) => (
          <button
            key={game.id}
            onClick={() => setActive({ id: game.id, totalQuestions: rounds, countMax: cfg.countMax, addMax: cfg.addMax, subNumMax: cfg.subNumMax, subResMax: cfg.subResMax })}
            className={`bg-gradient-to-r ${game.from} ${game.to} text-white rounded-3xl p-5 flex items-center gap-4 shadow-xl ${game.shadow} hover:scale-105 active:scale-95 transition-transform`}
          >
            <span className="text-5xl">{game.emoji}</span>
            <div className="text-left">
              <p className="text-2xl font-black">{game.title}</p>
              <p className="text-white/80 font-bold">
                {cfg.emoji} {cfg.label} · {cfg[game.descKey]}
              </p>
            </div>
          </button>
        ))}
      </div>

      <p className="text-white/50 text-sm font-bold">ตอบถูก 70% ขึ้นไปถือว่าผ่าน ⭐</p>
    </div>
  )
}
