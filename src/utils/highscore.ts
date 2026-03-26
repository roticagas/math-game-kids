export interface HighScoreEntry {
  points: number
  correctCount: number
  totalQuestions: number
  date: string
}

const KEY_PREFIX = 'math101_hs'

export function getHighScores(gameId: string): HighScoreEntry[] {
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}_${gameId}`)
    return raw ? (JSON.parse(raw) as HighScoreEntry[]) : []
  } catch {
    return []
  }
}

export function saveHighScore(gameId: string, entry: HighScoreEntry) {
  const scores = getHighScores(gameId)
  scores.push(entry)
  scores.sort((a, b) => b.points - a.points)
  localStorage.setItem(`${KEY_PREFIX}_${gameId}`, JSON.stringify(scores.slice(0, 5)))
}
