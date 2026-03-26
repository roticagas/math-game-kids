import { Star, RefreshCw, Trophy, Heart, Zap, Skull, Clock, Medal } from 'lucide-react'
import Confetti from './Confetti'
import { getHighScores } from '../utils/highscore'

// ── GameOver ────────────────────────────────────────────────────────────────

interface GameOverProps {
  gameId: string
  points: number
  correctCount: number
  totalQuestions: number
  reason: 'complete' | 'lives'
  onRestart: () => void
}

export function GameOver({ gameId, points, correctCount, totalQuestions, reason, onRestart }: GameOverProps) {
  const passThreshold = Math.ceil(totalQuestions * 0.7)
  const passed = reason === 'complete' && correctCount >= passThreshold
  const outOfLives = reason === 'lives'
  const stars = Math.round((correctCount / totalQuestions) * 3)
  const highScores = getHighScores(gameId)

  const emoji = outOfLives ? '💀' : passed ? '🏆' : '😅'
  const title = outOfLives ? 'หัวใจหมดแล้ว!' : passed ? 'ยอดเยี่ยม!' : 'พยายามอีกนะ!'

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center overflow-hidden">
        {passed && <Confetti />}

        <div className="text-7xl mb-3">{emoji}</div>
        <h1 className={`text-3xl font-black mb-1 ${outOfLives ? 'text-red-500' : 'text-purple-700'}`}>
          {title}
        </h1>
        {outOfLives && <p className="text-gray-400 font-bold text-sm mb-2">หัวใจหมด เกมจบก่อนครบด่าน</p>}

        {/* Score summary */}
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-4 my-4">
          <p className="text-gray-400 font-bold text-sm mb-1">คะแนนรวม (time bonus)</p>
          <p className="text-6xl font-black text-yellow-500">{points.toLocaleString()}</p>
          <p className="text-gray-400 font-bold text-sm mt-1">
            ตอบถูก {correctCount}/{totalQuestions} ข้อ
          </p>
        </div>

        {/* Stars */}
        <div className="flex justify-center gap-2 mb-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Star key={i} size={36}
              className={i < stars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'} />
          ))}
        </div>

        {/* High scores */}
        {highScores.length > 0 && (
          <div className="mb-5 text-left">
            <p className="flex items-center gap-1 text-gray-400 font-black text-sm mb-2">
              <Medal size={14} /> สถิติสูงสุด (Top 5)
            </p>
            <div className="space-y-1">
              {highScores.map((hs, i) => {
                const isNew = i === 0 && hs.points === points
                return (
                  <div key={i}
                    className={`flex justify-between items-center px-3 py-1.5 rounded-xl text-sm font-bold
                      ${i === 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-50 text-gray-500'}`}>
                    <span>#{i + 1} {isNew && '🆕'} {hs.date}</span>
                    <span className="font-black">{hs.points.toLocaleString()} pt</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <button onClick={onRestart}
          className="flex items-center gap-3 mx-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white text-2xl font-black px-8 py-4 rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-transform">
          <RefreshCw size={28} />
          เล่นอีกครั้ง
        </button>
      </div>
    </div>
  )
}

// ── GameShell ────────────────────────────────────────────────────────────────

interface GameShellProps {
  points: number
  lives: number
  questionNum: number
  totalQuestions: number
  timeLeft: number
  timePerQuestion: number
  status: 'idle' | 'correct' | 'wrong' | 'timeout'
  showConfetti: boolean
  barFrom: string
  barTo: string
  children: React.ReactNode
}

export function GameShell({
  points, lives, questionNum, totalQuestions,
  timeLeft, timePerQuestion, status, showConfetti,
  barFrom, barTo, children,
}: GameShellProps) {
  const progressPct = Math.round(((questionNum - 1) / totalQuestions) * 100)
  const timePct = (timeLeft / timePerQuestion) * 100
  const timerColor =
    timePct > 60 ? 'from-green-400 to-emerald-400'
    : timePct > 30 ? 'from-yellow-400 to-orange-400'
    : 'from-red-400 to-rose-500'
  const timerPulse = timePct <= 30 && status === 'idle'

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className={`relative bg-white rounded-3xl shadow-2xl p-6 max-w-sm w-full overflow-hidden
        ${status === 'correct' ? 'ring-4 ring-green-400' : ''}
        ${status === 'wrong' || status === 'timeout' ? 'animate-shake ring-4 ring-red-400' : ''}
      `}>
        {showConfetti && <Confetti />}

        {/* Header: lives + points */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1">
            {Array.from({ length: 3 }).map((_, i) =>
              i < lives
                ? <Heart key={i} size={24} className="text-red-500 fill-red-500" />
                : <Skull key={i} size={22} className="text-gray-300" />
            )}
          </div>
          <div className="flex items-center gap-2 bg-yellow-100 px-3 py-1.5 rounded-full">
            <Trophy size={18} className="text-yellow-500" />
            <span className="text-lg font-black text-yellow-600">{points.toLocaleString()}</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-2">
          <div className="flex justify-between text-xs font-bold text-gray-400 mb-1">
            <span className="flex items-center gap-1"><Zap size={12} />ความคืบหน้า</span>
            <span>ข้อ {questionNum}/{totalQuestions}</span>
          </div>
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full bg-gradient-to-r ${barFrom} ${barTo} rounded-full transition-all duration-500`}
              style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {/* Timer bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs font-bold text-gray-400 mb-1">
            <span className={`flex items-center gap-1 ${timerPulse ? 'text-red-400 animate-bounce' : ''}`}>
              <Clock size={12} />เวลา
            </span>
            <span className={timerPulse ? 'text-red-400 font-black' : ''}>{timeLeft}s</span>
          </div>
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full bg-gradient-to-r ${timerColor} rounded-full transition-all duration-1000`}
              style={{ width: `${timePct}%` }} />
          </div>
        </div>

        {children}

        {status === 'correct' && (
          <p className="text-center text-green-500 font-black text-xl mt-3 animate-bounce">
            🎉 ถูกต้อง!
          </p>
        )}
        {status === 'wrong' && (
          <p className="text-center text-red-400 font-black text-xl mt-3">❌ ลองใหม่นะ!</p>
        )}
        {status === 'timeout' && (
          <p className="text-center text-orange-400 font-black text-xl mt-3">⏰ หมดเวลา!</p>
        )}
      </div>
    </div>
  )
}
