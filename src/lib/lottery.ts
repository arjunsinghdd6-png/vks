// Deterministic prize-board generator.
// The winning (client-assigned) number is placed in the WINNING_TIER and
// highlighted; every other number is generated deterministically from the
// draw date so the board stays stable for a given draw.

export const WINNING_TIER = 3 // 3rd prize, per the design

function hashSeed(str: string): number {
  let h = 1779033703 ^ str.length
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return h >>> 0
}

function mulberry32(seed: number) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function digits(rand: () => number, len: number): string {
  let out = ''
  for (let i = 0; i < len; i++) out += Math.floor(rand() * 10)
  return out
}

export type PrizeTier = {
  rank: number
  label: string
  amount: string
  number: string
  isWinner: boolean
}

export type GridPrize = {
  label: string
  amount: string
  numbers: string[]
}

export type Board = {
  tiers: PrizeTier[]
  starter: GridPrize
  consolation: GridPrize
}

const TIER_META = [
  { rank: 1, label: '1ST PRIZE', amount: 'AED 400000' },
  { rank: 2, label: '2ND PRIZE', amount: 'AED 200000' },
  { rank: 3, label: '3RD PRIZE', amount: 'AED 50000' },
  { rank: 4, label: '4TH PRIZE', amount: 'AED 40000' },
  { rank: 5, label: '5TH PRIZE', amount: 'AED 20000' },
  { rank: 6, label: '6TH PRIZE', amount: 'AED 5000' },
]

export function buildBoard(drawDate: string, winningNumber: string): Board {
  const rand = mulberry32(hashSeed('uae-lottery|' + drawDate))

  const tiers: PrizeTier[] = TIER_META.map((meta) => ({
    rank: meta.rank,
    label: meta.label,
    amount: meta.amount,
    number:
      meta.rank === WINNING_TIER
        ? winningNumber.padStart(6, '0').slice(0, 6)
        : digits(rand, 6),
    isWinner: meta.rank === WINNING_TIER,
  }))

  const starter: GridPrize = {
    label: 'STARTER PRIZE',
    amount: 'AED 1000',
    numbers: Array.from({ length: 20 }, () => digits(rand, 4)),
  }
  const consolation: GridPrize = {
    label: 'CONSOLATION PRIZE',
    amount: 'AED 500',
    numbers: Array.from({ length: 20 }, () => digits(rand, 4)),
  }

  return { tiers, starter, consolation }
}

export function formatDrawDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  if (isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}
