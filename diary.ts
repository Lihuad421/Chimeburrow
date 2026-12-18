import { charms, clamp, countBits, voices } from './catalog.ts'
import type { Word, Language } from './catalog.ts'
import { costMask, Garden } from './garden.ts'
import type { RecordBook } from './garden.ts'
import { Clearing, groves, specialRun, validDesign, workshopRun, copyDesign, starter } from './trails.ts'
import type { Run, Setlist, Design } from './trails.ts'
import { newPiece, clonePiece, validPiece, fromGarden } from './score.ts'
import type { Piece } from './score.ts'

export interface Memory {
  lang: Language
  quality: number
  quiet: boolean
  reduce: boolean
  music: number
  effects: number
  cloak: number
  speed: number
  difficulty: number
  stars: number[]
  scores: number[]
  challenge: number[]
  heard: number
  songs: number
  clears: number
  guards: number
  kind: number
  chain: number
  tides: number
  echoes: number
  nights: number
  endless: number
  day: number
  daily: number
  mix: number
  score: Piece
  design: Design
  last?: Piece
  saved: Partial<Record<Setlist, RecordBook>>
  latest?: Setlist
  intro: boolean
}
export function blank(): Memory {
  const twelve = () => groves.map(() => 0)
  return {
    lang: 0,
    quality: 1,
    quiet: false,
    reduce: false,
    music: 0.68,
    effects: 0.73,
    cloak: 0,
    speed: 1,
    difficulty: 1,
    stars: twelve(),
    scores: twelve(),
    challenge: twelve(),
    heard: 0,
    songs: 0,
    clears: 0,
    guards: 0,
    kind: 0,
    chain: 0,
    tides: 0,
    echoes: 0,
    nights: 0,
    endless: 0,
    day: 0,
    daily: 0,
    mix: 0,
    score: newPiece(),
    design: starter(),
    saved: {},
    intro: false,
  }
}
export function stars(m: Memory) {
  return m.stars.reduce((a, b) => a + b, 0)
}
export const cloths: Word[] = [
  ['松针青', 'Spruce'],
  ['山莓红', 'Berry'],
  ['靛蓝夜', 'Indigo'],
  ['琥珀金', 'Amber'],
]
export const unlockCost = [0, 3, 12, 24]
export const medals: { name: Word; body: Word; icon: string; check: (m: Memory) => boolean }[] = [
  {
    name: ['夜班新人', 'A first song'],
    body: ['守住一处家园', 'Clear one grove'],
    icon: 'bud',
    check: (m) => m.clears > 0,
  },
  {
    name: ['天衣无缝', 'Unbroken'],
    body: ['获得一次三星', 'Earn three stars once'],
    icon: 'star',
    check: (m) => m.stars.includes(3),
  },
  {
    name: ['连成一线', 'Legato'],
    body: ['连续 16 拍触发合奏', 'Trigger duets on 16 consecutive beats'],
    icon: 'duet',
    check: (m) => m.chain >= 16,
  },
  {
    name: ['六色花', 'Six colours'],
    body: ['结算时同时拥有六种植物', 'Finish with all six instruments'],
    icon: 'leaf',
    check: (m) => m.kind >= 6,
  },
  {
    name: ['耳熟能详', 'Field guide'],
    body: ['听过所有访客的脚步', 'Meet every visitor'],
    icon: 'book',
    check: (m) => countBits(m.heard) === 8,
  },
  {
    name: ['萤河', 'Fireside'],
    body: ['累计命中 600 次合奏线', 'Hit visitors with 600 duets'],
    icon: 'wind',
    check: (m) => m.tides >= 600,
  },
  {
    name: ['候鸟', 'Songsmith'],
    body: ['导出一首乐曲', 'Export a song'],
    icon: 'notes',
    check: (m) => m.songs > 0,
  },
  {
    name: ['灯市', 'Lighthouse'],
    body: ['累计释放花灯 25 次', 'Cast the lantern 25 times'],
    icon: 'lamp',
    check: (m) => m.guards >= 25,
  },
  {
    name: ['晨露', 'Dewdrop'],
    body: ['通关一次每日乐谱', 'Win one daily score'],
    icon: 'sun',
    check: (m) => m.daily > 0,
  },
  {
    name: ['彻夜不眠', 'Insomniac'],
    body: ['无尽长夜守住 10 波', 'Last ten waves in Endless'],
    icon: 'loop',
    check: (m) => m.endless >= 10,
  },
  {
    name: ['晨钟回响', 'Daybreak'],
    body: ['点亮全部 12 座钟楼', 'Light all twelve bell towers'],
    icon: 'map',
    check: (m) => m.stars.every((n) => n > 0),
  },
  {
    name: ['四季和声', 'The full choir'],
    body: ['集齐 36 颗星', 'Gather all 36 stars'],
    icon: 'crown',
    check: (m) => stars(m) === 36,
  },
]
const validNumber = (v: unknown, a: number, b: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= a && v <= b
const modes: Setlist[] = ['story', 'mix', 'endless', 'daily', 'workshop']
function safeRun(run: Run) {
  if (
    !run ||
    !modes.includes(run.mode) ||
    !validNumber(run.stage, 0, 11) ||
    !validNumber(run.difficulty, 0, 2) ||
    !validNumber(run.seed, 0, 99_999_999)
  )
    return false
  if (run.mode === 'workshop')
    return (
      validDesign(run.design) &&
      run.difficulty === 1 &&
      workshopRun(run.design).seed === run.seed &&
      run.design.season * 3 === run.stage
    )
  if (run.design !== undefined) return false
  if (run.mode === 'daily' || run.mode === 'mix')
    return run.difficulty === 1 && specialRun(run.seed, run.mode === 'daily').stage === run.stage
  return run.seed === 0
}
/** Each slot is validated independently. A malformed song or a broken journey
 * must not erase the player's settings or other journeys. */
export function validBook(b: RecordBook) {
  if (!b || b.version !== 1 || !safeRun(b.run) || !['plan', 'choose'].includes(b.phase)) return false
  const board = new Clearing(b.run)
  if (
    !validNumber(b.wave, 0, 9999) ||
    b.wave >= board.goal ||
    !validNumber(b.hp, 1, 12) ||
    !validNumber(b.dew, 0, 100_000_000)
  )
    return false
  if (typeof b.fuel !== 'number' || !Number.isFinite(b.fuel) || b.fuel < 0 || b.fuel > 2) return false
  if (
    !Array.isArray(b.plants) ||
    b.plants.length > board.sockets.length ||
    !Array.isArray(b.perks) ||
    b.perks.length > charms.length + 4 ||
    b.perks.some((i) => !validNumber(i, 0, charms.length - 1))
  )
    return false
  if ((b.phase === 'choose' && b.wave === 0) || b.perks.length > b.wave - Number(b.phase === 'choose'))
    return false
  for (const perk of new Set(b.perks)) {
    if (
      perk === 3 ||
      perk === 4 ||
      b.perks.filter((i) => i === perk).length > ([0, 2, 6, 7].includes(perk) ? 2 : 1)
    )
      return false
  }
  const active = new Set<number>()
  for (const p of b.plants) {
    if (
      !p ||
      !validNumber(p.spot, 0, board.sockets.length - 1) ||
      active.has(p.spot) ||
      !validNumber(p.kind, 0, voices.length - 1)
    )
      return false
    if (
      !validNumber(p.level, 0, 3) ||
      !validNumber(p.path, 0, 2) ||
      !validNumber(p.aim, 0, 2) ||
      !validNumber(p.cost, 1, 1100)
    )
      return false
    if (
      p.level >= 2 !== p.path > 0 ||
      !validNumber(p.mask, 1, 255) ||
      countBits(p.mask) !== costMask(p.kind)
    )
      return false
    if (b.run.mode === 'story' && p.kind >= 3 + b.run.stage) return false
    active.add(p.spot)
  }
  const stats = new Garden(b.run).stats
  return (
    !!b.stats &&
    Object.keys(stats).every((k) => validNumber(b.stats[k as keyof typeof stats], 0, 1_000_000_000))
  )
}
const key = 'chimeburrow.1'
export function parseMemory(raw: string) {
  const m = blank()
  if (raw.length > 155000) return m
  let data: Partial<Memory>
  try {
    data = JSON.parse(raw)
  } catch {
    return m
  }
  if (!data || typeof data !== 'object') return m
  for (const k of [
    'lang',
    'quality',
    'speed',
    'cloak',
    'difficulty',
    'heard',
    'songs',
    'clears',
    'guards',
    'kind',
    'chain',
    'tides',
    'echoes',
    'nights',
    'endless',
    'day',
    'daily',
    'mix',
  ] as const) {
    const v = data[k]
    if (validNumber(v, 0, 1_000_000_000)) (m[k] as number) = v
  }
  m.lang = m.lang === 1 ? 1 : 0
  m.quality = clamp(m.quality, 0, 2)
  m.difficulty = clamp(m.difficulty, 0, 2)
  m.speed = clamp(m.speed, 1, 3)
  m.cloak = clamp(m.cloak, 0, 3)
  for (const k of ['quiet', 'reduce', 'intro'] as const) if (typeof data[k] === 'boolean') m[k] = data[k]
  for (const k of ['music', 'effects'] as const)
    if (typeof data[k] === 'number') m[k] = clamp(data[k], 0, 1)
  for (const k of ['stars', 'scores', 'challenge'] as const) {
    m[k] = m[k].map((_, i) => {
      const n = data[k]?.[i]
      return validNumber(n, 0, k === 'stars' ? 3 : 100_000_000) ? n : 0
    })
  }
  if (validDesign(data.design)) m.design = copyDesign(data.design)
  if (validPiece(data.score)) m.score = clonePiece(data.score)
  if (validPiece(data.last)) m.last = clonePiece(data.last)
  for (const mode of modes) {
    const b = data.saved?.[mode]
    if (b && validBook(b) && b.run.mode === mode) {
      if (mode === 'story' && b.run.stage > 0 && !m.stars[b.run.stage - 1]) continue
      m.saved[mode] = b
    }
  }
  m.latest =
    data.latest && modes.includes(data.latest) && m.saved[data.latest]
      ? data.latest
      : modes.find((mode) => m.saved[mode])
  return m
}
export function read() {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return parseMemory(raw)
  } catch {}
  const m = blank()
  m.lang = navigator.language.startsWith('zh') ? 0 : 1
  m.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  m.quality = innerWidth < 768 ? 0 : 1
  return m
}
export function save(m: Memory) {
  try {
    localStorage.setItem(key, JSON.stringify(m))
    return true
  } catch {
    return false
  }
}
export function remember(m: Memory, g: Garden) {
  if (g.phase === 'choose' || g.phase === 'plan') {
    m.saved[g.run.mode] = g.checkpoint()
    m.latest = g.run.mode
  }
  if (g.plants.length) m.last = fromGarden(g.plants, g.board.tempo, g.board.season)
}
export function settle(m: Memory, g: Garden) {
  const { mode, stage, seed, difficulty } = g.run
  const previous = medals.map((b) => b.check(m))
  delete m.saved[mode]
  m.latest = modes.find((k) => m.saved[k])
  if (g.phase === 'won') {
    if (mode === 'story') {
      m.stars[stage] = Math.max(g.stars, m.stars[stage])
      m.scores[stage] = Math.max(m.scores[stage], g.score)
      m.challenge[stage] = Math.max(m.challenge[stage], difficulty + 1)
    }
    if (mode === 'mix') m.mix = Math.max(m.mix, g.score)
    if (mode === 'daily' && seed >= m.day) {
      m.daily = seed === m.day ? Math.max(g.score, m.daily) : g.score
      m.day = seed
    }
    m.clears++
  }
  if (mode === 'endless') m.endless = Math.max(m.endless, g.wave)
  m.heard |= g.stats.order
  m.nights += g.wave
  m.guards += g.stats.lanterns
  m.echoes += g.stats.echoes
  m.kind = Math.max(m.kind, new Set(g.plants.map((t) => t.kind)).size)
  m.chain = Math.max(m.chain, g.stats.bestChain)
  m.tides += g.stats.hits
  m.last = fromGarden(g.plants, g.board.tempo, g.board.season)
  return medals.filter((b, i) => !previous[i] && b.check(m))
}
