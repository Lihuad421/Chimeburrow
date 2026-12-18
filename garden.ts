import {
  LINK,
  STEP,
  START_HP,
  charms,
  clamp,
  countBits,
  dist,
  has,
  hash,
  shift,
  species,
  voices,
} from './catalog.ts'
import type { P } from './catalog.ts'
import { Clearing } from './trails.ts'
import type { Run } from './trails.ts'

export type Phase = 'plan' | 'march' | 'choose' | 'won' | 'lost'
export interface Plant {
  spot: number
  kind: number
  mask: number
  level: number
  path: number
  aim: number
  cost: number
  harvest: number
}
export interface Arrival {
  kind: number
  door: number
  tick: number
}
export interface Guest {
  id: number
  kind: number
  hp: number
  full: number
  mini: boolean
  door: number
  pos: P
  s: number
  age: number
  chill: number
  slow: number
  stun: number
  ember: number
  mark: number
  amp: number
  brittle: number
  hit: number
  chant: number
  answers: number
}
type Counters = {
  banished: number
  duets: number
  banks: number
  lanterns: number
  bars: number
  echoes: number
  duration: number
  hits: number
  flawless: number
  bestChain: number
  order: number
  counters: number
}
export interface RecordBook {
  version: 1
  run: Run
  wave: number
  dew: number
  hp: number
  fuel: number
  plants: Plant[]
  perks: number[]
  stats: Counters
  phase: 'plan' | 'choose'
}
export type Cue =
  | { type: 'bar'; beat: number }
  | { type: 'note'; kind: number; spot: number; beat: number; answer: boolean }
  | { type: 'shot' | 'chord'; a: P; b: P; kind: number }
  | {
      type: 'burst' | 'escape' | 'heal' | 'hail' | 'collect' | 'welcome' | 'call' | 'counter' | 'curse'
      p: P
      n: number
    }
  | { type: 'finished'; phase: Phase }

export function wireDistance(p: P, a: P, b: P) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1]
  const t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1)
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t)
}
export function joins(a: number, b: number) {
  return countBits(shift(a) & b) + countBits(shift(b) & a)
}
export function priceFor(p: Plant) {
  return Math.round(voices[p.kind].cost * [0.82, 1.34, 1.67, 0][p.level])
}
export function costMask(kind: number) {
  return countBits(voices[kind].score)
}
export const coldTime = 2 * STEP
const empty = (): Counters => ({
  banished: 0,
  duets: 0,
  banks: 0,
  lanterns: 0,
  bars: 0,
  echoes: 0,
  duration: 0,
  hits: 0,
  flawless: 0,
  bestChain: 0,
  order: 0,
  counters: 0,
})
const rank = [0, 1, 2, 3, 4, 5, 6]
export class Garden {
  run: Run
  board: Clearing
  phase: Phase = 'plan'
  wave = 0
  hp = START_HP
  dew = 0
  plants: Plant[] = []
  perks: number[] = []
  stats = empty()
  guests: Guest[] = []
  cues: Cue[] = []
  arrival: Arrival[] = []
  head = 0
  tick = 0
  fuel = 0.63
  lastHeart = START_HP
  chain = 0
  countDown = 0
  private serial = 0
  private sounded = new Set<number>()
  frozen = new Map<number, number>()
  haste = 0
  get chanter() {
    let g: Guest | undefined
    for (const q of this.guests) if (q.chant > 0 && q.hp > 0 && (!g || q.chant < g.chant)) g = q
    return g
  }
  private activeWires: { a: P; b: P; power: number; end: number; hit: Set<number> }[] = []
  constructor(run: Run, book?: RecordBook) {
    this.run = { ...run }
    this.board = new Clearing(run)
    this.dew =
      (run.stage === 0 && run.mode === 'story' ? 168 : 188 + Math.floor(this.depth * 4)) +
      (run.difficulty === 0 ? 42 : 0)
    if (book) {
      this.phase = book.phase
      this.hp = book.hp
      this.wave = book.wave
      this.dew = book.dew
      this.fuel = book.fuel
      this.plants = book.plants.map((p) => ({ ...p, harvest: 0 }))
      this.perks = book.perks.slice()
      this.stats = { ...book.stats }
    }
  }
  get depth() {
    return this.run.mode === 'story' ? this.run.stage : this.run.mode === 'endless' ? 3 : 6
  }
  get beat() {
    return Math.floor(Math.max(0, this.tick - 1) / this.board.tempo)
  }
  get meter() {
    return this.beat % 8
  }
  get linkRange() {
    return LINK + this.perk(1) * 1.3 + (this.board.sky === 2 ? 0.6 : 0)
  }
  get score() {
    return Math.max(
      0,
      Math.round(
        this.wave * 310 +
          this.stats.banished * 17 +
          this.stats.hits * 3 +
          this.stats.duets * 4 +
          this.hp * 35 +
          this.stats.flawless * 115 +
          this.stats.counters * 105,
      ),
    )
  }
  get stars() {
    return this.phase === 'won' ? 1 + Number(this.hp >= 8) + Number(this.hp === START_HP) : 0
  }
  get unlock() {
    return this.run.mode !== 'story' ? 6 : Math.min(6, 3 + this.run.stage)
  }
  perk(id: number) {
    return this.perks.filter((q) => q === id).length
  }
  pos(t: Plant) {
    return this.board.sockets[t.spot]
  }
  on(i: number) {
    return this.plants.find((t) => t.spot === i)
  }
  getCost(kind: number) {
    return Math.round(voices[kind].cost * (1 - 0.16 * this.perk(10)))
  }
  radius(t: Plant) {
    return (
      voices[t.kind].range *
      (1 + t.level * 0.041 + (t.kind === 4 && t.path === 2 ? 0.24 : 0) + 0.08 * this.perk(1)) *
      (this.board.sky === 2 ? 0.92 : 1)
    )
  }
  rangeBonus(t: Plant) {
    let plus = 0
    if (t.kind !== 4)
      for (const v of this.plants)
        if (v.kind === 4 && dist(this.pos(v), this.pos(t)) <= this.radius(v))
          plus = Math.max(plus, (v.path === 2 ? 0.42 : 0.2) + 0.04 * v.level)
    return plus
  }
  attack(t: Plant) {
    return (
      voices[t.kind].hit * [1, 1.53, 1.95, 2.86][t.level] * (1 + 0.2 * this.perk(2) + this.rangeBonus(t))
    )
  }
  neighbors(i: number) {
    const point = this.board.sockets[i]
    return this.plants.filter((n) => n.spot !== i && dist(point, this.pos(n)) <= this.linkRange)
  }
  duetCount(i: number, mask: number) {
    return this.neighbors(i).reduce((a, q) => a + joins(q.mask, mask), 0)
  }
  recommend(spot: number, kind: number) {
    const base = voices[kind].score
    let choice = base,
      max = -1
    for (let i = 0; i < 8; i++) {
      const test = shift(base, i),
        n = this.duetCount(spot, test)
      if (n > max) {
        choice = test
        max = n
      }
    }
    return choice
  }
  plant(spot: number, kind: number) {
    if (
      this.phase !== 'plan' ||
      this.on(spot) ||
      !this.board.sockets[spot] ||
      kind < 0 ||
      kind >= this.unlock ||
      !Number.isInteger(kind)
    )
      return false
    const fee = this.getCost(kind)
    if (this.dew < fee) return false
    this.dew -= fee
    this.plants.push({
      kind,
      spot,
      cost: fee,
      level: 0,
      mask: this.recommend(spot, kind),
      path: 0,
      aim: 0,
      harvest: 0,
    })
    return true
  }
  sell(spot: number) {
    if (this.phase !== 'plan') return false
    const p = this.on(spot)
    if (!p) return false
    this.dew += p.cost
    this.plants.splice(this.plants.indexOf(p), 1)
    return true
  }
  move(a: number, b: number) {
    if (this.phase !== 'plan' || a === b || !this.board.sockets[b]) return false
    const p = this.on(a),
      q = this.on(b)
    if (!p) return false
    if (q) q.spot = a
    p.spot = b
    return true
  }
  tune(i: number, mask: number) {
    const p = this.on(i)
    if (
      !p ||
      this.phase !== 'plan' ||
      !Number.isInteger(mask) ||
      mask < 1 ||
      mask > 255 ||
      countBits(mask) !== costMask(p.kind)
    )
      return false
    p.mask = mask
    return true
  }
  focus(i: number) {
    const p = this.on(i)
    if (!p || p.kind === 4 || (this.phase !== 'plan' && this.phase !== 'march')) return false
    p.aim = (p.aim + 1) % 3
    return true
  }
  improve(i: number, branch = 0) {
    const t = this.on(i)
    if (!t || this.phase !== 'plan' || t.level === 3) return false
    if (t.level === 1 && branch !== 1 && branch !== 2) return false
    const fee = priceFor(t)
    if (fee > this.dew) return false
    this.dew -= fee
    t.cost += fee
    if (t.level === 1) t.path = branch
    t.level++
    return true
  }
  checkpoint(): RecordBook {
    if (this.phase !== 'plan' && this.phase !== 'choose')
      throw Error('Save at a bar boundary between waves')
    return {
      version: 1,
      run: { ...this.run },
      wave: this.wave,
      dew: this.dew,
      hp: this.hp,
      fuel: this.fuel,
      plants: this.plants.map((x) => ({ ...x, harvest: 0 })),
      perks: [...this.perks],
      stats: { ...this.stats },
      phase: this.phase,
    }
  }
  get rewards() {
    const rng = hash(this.run.seed + 13285 * this.wave + 67 * this.run.stage)
    const eligible = charms
      .map((_, i) => i)
      .filter((i) => {
        if (i === 4) return this.hp < START_HP
        if (i === 3) return true
        return this.perk(i) < ([0, 2, 6, 7].includes(i) ? 2 : 1)
      })
    const roll: number[] = []
    while (roll.length < 3 && eligible.length)
      roll.push(eligible.splice(Math.floor(rng() * eligible.length), 1)[0])
    return roll
  }
  choose(k: number) {
    if (this.phase !== 'choose' || !this.rewards.includes(k)) return false
    if (k === 3) this.dew += 65
    else if (k === 4) {
      this.dew += 16
      this.hp = Math.min(START_HP, this.hp + 4)
    } else this.perks.push(k)
    this.phase = 'plan'
    return true
  }

  program() {
    const { stage, mode, seed } = this.run
    const w = this.wave,
      d = this.depth
    const rng = hash(145 + stage * 17 + seed * 991 + 1261 * w)
    const limit = Math.min(7, 1 + Math.floor((w + d + 1) / 2) + Number(d >= 2))
    const bag = rank.slice(0, limit)
    const rows: Arrival[] = [],
      unending = mode === 'endless'
    const boss = unending ? w % 4 === 3 : w + 1 === this.board.goal
    const total = Math.min(78, 8 + Math.floor((1.8 * d) / 3) + w * 3 + Math.floor(d * w * 0.13))
    let tick = 0
    for (let j = 0; j < total; j++) {
      let kind = bag[Math.floor(rng() * bag.length)]
      if (w === 0 && d === 0) kind = 0
      else if (d <= 1 && w === 1 && j % 3 === 0) kind = 1
      else if (j % 6 === 2 || rng() < 0.26) kind = 0
      else if (kind === 6 && rng() < 0.42) kind = 2
      if (boss && j === Math.floor(total * 0.55)) kind = 7
      if (unending && w >= 11 && j % 24 === 19) kind = 7
      const door = (Math.floor(j / 2) + w) % this.board.trails.length
      rows.push({ tick, door, kind })
      tick +=
        Math.max(11, Math.round(this.board.tempo * (3.1 - 0.158 * Math.min(w, 9) + rng() * 0.63))) +
        (j % 6 === 5 ? this.board.tempo * 2 : 0)
    }
    return rows
  }
  get lifeScale() {
    const scale = [0.675, 1, 1.217][this.run.difficulty]
    let grow =
      1 + this.wave * 0.119 + this.wave ** 2 * 0.037 + this.depth * 0.049 + this.wave * this.depth * 0.011
    if (this.run.mode === 'endless') grow *= 1 + Math.max(0, this.wave - 6) ** 1.45 * 0.041
    return scale * grow
  }
  launch() {
    if (this.phase !== 'plan' || !this.plants.some((p) => p.kind !== 4)) return false
    this.arrival = this.program()
    this.lastHeart = this.hp
    this.head = 0
    this.phase = 'march'
    this.tick = 0
    this.chain = 0
    this.guests = []
    this.activeWires = []
    this.countDown = 0
    this.cues = []
    this.sounded.clear()
    this.frozen.clear()
    this.haste = 0
    for (const p of this.plants) p.harvest = 0
    return true
  }
  private spawn(k: number, door: number, s = 0, mini = false) {
    const info = species[k],
      pos = this.board.trails[door].on(s)
    const factor =
      (this.board.sky === 5 && info.fly ? 1.18 : 1) *
      (mini ? 0.448 : 1) *
      (k === 7 ? 1 + this.depth * 0.032 : 1)
    const hp = Math.round(info.hp * this.lifeScale * factor)
    this.guests.push({
      id: ++this.serial,
      kind: k,
      s,
      hp,
      full: hp,
      mini,
      door,
      pos,
      age: 0,
      chill: 0,
      slow: 0,
      stun: 0,
      ember: 0,
      mark: 0,
      amp: 0,
      brittle: 0,
      hit: 0,
      chant: 0,
      answers: 0,
    })
    this.stats.order |= 1 << k
    this.cues.push({ type: 'welcome', p: pos, n: k })
  }
  private hurt(g: Guest, n: number, pierce = false) {
    if (g.hp <= 0) return
    const armor = pierce || this.perk(9) ? 0 : species[g.kind].armor || 0
    g.hp -= Math.max(1, n - armor) * (1 + (g.mark > 0 ? g.amp : 0) + (g.brittle > 0 ? 0.35 : 0))
    g.hit = 6
  }
  private primary(t: Plant, bonus: number) {
    const p = this.pos(t),
      range = this.radius(t)
    if (t.kind === 4) {
      const rate = t.path === 1 ? 2 : 1
      const earn = Math.min(rate, (16 + t.level * 3) * rate - t.harvest)
      if (earn > 0) {
        this.dew += earn
        this.stats.banks += earn
        t.harvest += earn
        this.cues.push({ type: 'collect', p, n: earn })
      }
      return
    }
    const options = this.guests.filter((g) => g.hp > 0 && dist(g.pos, p) <= range)
    if (!options.length) return
    const rank = (g: Guest) =>
      t.aim === 0 ? this.board.trails[g.door].total - g.s : t.aim === 1 ? -g.hp : dist(p, g.pos)
    options.sort((a, b) => rank(a) - rank(b) || a.id - b.id)
    const main = options[0],
      pos = main.pos
    const power = this.attack(t) * bonus
    const shoot = (a: P, b: P) => this.cues.push({ type: 'shot', a, b, kind: t.kind })
    const close = (radius: number) => this.guests.filter((q) => q.hp > 0 && dist(q.pos, pos) <= radius)
    shoot(p, pos)
    if (t.kind === 0) {
      this.hurt(main, power * (t.path === 2 ? 1.75 : 1), t.path === 2)
      if (t.path === 1 && options[1]) {
        shoot(p, options[1].pos)
        this.hurt(options[1], power * 0.8)
      }
    } else if (t.kind === 1) {
      for (const g of close(1.286)) {
        this.hurt(g, power)
        g.chill = Math.max(g.chill, t.path === 1 ? STEP * 2.8 : coldTime)
        g.slow = Math.max(g.slow, t.path === 1 ? 0.6 : 0.38)
        if (t.path === 2) g.brittle = coldTime
      }
    } else if (t.kind === 2) {
      this.cues.push({ type: 'burst', p: pos, n: t.path === 2 ? 2 : 1 })
      for (const g of close(t.path === 2 ? 2.053 : 1.427)) {
        this.hurt(g, power)
        if (t.path === 1) g.ember = 2 * STEP
        if (t.path === 2) g.stun = Math.max(g.stun, g.kind === 7 ? 4 : 10)
      }
    } else if (t.kind === 3) {
      let current = main,
        m = 1
      const visited = new Set<number>()
      for (let i = 0; i < (t.path === 1 ? 5 : 3); i++) {
        visited.add(current.id)
        this.hurt(current, power * m * (t.path === 2 && species[current.kind].fly ? 2.3 : 1))
        m *= t.path === 1 ? 0.85 : 0.7
        const next = this.guests
          .filter((q) => q.hp > 0 && !visited.has(q.id) && dist(q.pos, current.pos) <= 2.741)
          .sort((a, b) => dist(a.pos, current.pos) - dist(b.pos, current.pos))[0]
        if (!next) break
        if (i < (t.path === 1 ? 4 : 2)) shoot(current.pos, next.pos)
        current = next
      }
    } else {
      this.hurt(main, power * (t.path === 1 && main.hp <= main.full * 0.5 ? 2.6 : 1), true)
      for (const g of t.path === 2 ? close(1.834) : [main]) {
        g.mark = 3 * STEP
        g.amp = Math.max(g.amp, t.path === 2 ? 0.4 : 0.2)
      }
    }
  }
  private playBeat(beat: number) {
    const barNo = beat >> 3
    const index = beat % 8
    if (index === 0) {
      this.stats.bars++
      if (barNo === 1 && this.board.sky === 3) this.dew += 12
    }
    this.cues.push({ type: 'bar', beat })
    let links = 0
    // A frozen player cannot be either half of a call and response.
    const current = new Set<number>()
    for (const p of this.plants) {
      if (!has(p.mask, index) || this.frozen.has(p.spot)) continue
      current.add(p.spot)
      const replies = this.neighbors(p.spot).filter(
        (t) => this.sounded.has(t.spot) && !this.frozen.has(t.spot),
      )
      const pos = this.pos(p)
      for (const q of replies) {
        const other = this.pos(q)
        const power =
          (8.65 + 2.61 * (p.level + q.level)) *
          (p.kind === q.kind ? 0.285 : 1) *
          (1 + 0.42 * this.perk(0)) *
          (this.board.sky === 4 ? 1.2 : 1)
        this.activeWires.push({
          a: other,
          b: pos,
          end: this.tick + this.board.tempo,
          power,
          hit: new Set(),
        })
        this.cues.push({ type: 'chord', a: other, b: pos, kind: p.kind })
        links++
        this.stats.duets++
      }
      const answer = replies.length > 0
      this.cues.push({ type: 'note', kind: p.kind, spot: p.spot, beat, answer })
      this.primary(
        p,
        (1 + (answer ? 0.1 + 0.33 * this.perk(8) : 0)) *
          (1 + (index === 0 ? 0.9 * this.perk(7) : 0)) *
          (1 + (barNo >= 3 ? 0.35 * this.perk(11) : 0)),
      )
    }
    this.sounded = current
    this.chain = links ? this.chain + 1 : 0
    this.stats.bestChain = Math.max(this.stats.bestChain, this.chain)
    const pace = (1 + 0.45 * this.perk(6)) * (this.board.sky === 5 ? 1.35 : 1)
    this.fuel = Math.min(2, this.fuel + (0.014 + 0.005 * Math.min(links, 4)) * pace)
  }
  lantern(p: P) {
    if (
      this.phase !== 'march' ||
      this.fuel < 1 ||
      this.countDown > 0 ||
      !p.every(Number.isFinite) ||
      Math.abs(p[0]) > 12.45 ||
      Math.abs(p[1]) > 6.88
    )
      return false
    this.fuel -= 1
    this.stats.lanterns++
    this.countDown = STEP * 2
    const power = (64 + this.wave * 14 + this.depth * 4) * (1 + 0.25 * this.perk(6))
    this.cues.push({ type: 'hail', p, n: 2.76 })
    for (const g of this.guests)
      if (dist(g.pos, p) < 2.76) {
        if (g.chant > 0) this.interrupt(g)
        this.hurt(g, power, true)
        g.stun = Math.max(g.stun, g.kind === 7 ? 21 : 66)
      }
    return true
  }
  encore() {
    if (this.phase !== 'march' || this.fuel < 1.5 || this.countDown > 0) return false
    this.fuel -= 1.5
    this.stats.echoes++
    this.countDown = STEP * 2
    for (const p of this.plants) {
      if (this.frozen.has(p.spot)) continue
      this.cues.push({ type: 'note', kind: p.kind, spot: p.spot, beat: this.beat, answer: true })
      this.primary(p, 2.65)
    }
    return true
  }
  private interrupt(g: Guest) {
    g.chant = 0
    g.stun = Math.max(g.stun, STEP)
    this.stats.counters++
    this.cues.push({ type: 'counter', p: g.pos, n: this.board.season })
    this.hurt(g, g.full * 0.085, true)
  }
  private verse(g: Guest) {
    const tempo = this.board.tempo
    if (g.chant > 0) {
      if (--g.chant > 0) return
      this.cues.push({ type: 'curse', p: g.pos, n: this.board.season })
      switch (this.board.season) {
        case 0:
          for (const q of this.guests)
            if (q.hp > 0) q.hp = Math.min(q.full, q.hp + q.full * (q === g ? 0.12 : 0.24))
          break
        case 1:
          for (const delta of [1.18, 2.426]) this.spawn(1, g.door, Math.max(0, g.s - delta))
          break
        case 2:
          this.haste = 16 * tempo
          break
        case 3: {
          const near = [...this.plants].sort(
            (a, b) => dist(this.pos(a), g.pos) - dist(this.pos(b), g.pos),
          )
          for (const p of near.slice(0, 2)) {
            this.frozen.set(p.spot, 8 * tempo)
            this.sounded.delete(p.spot)
          }
        }
      }
    } else if (g.age % (tempo * 24) === tempo * 4) {
      g.chant = 8 * tempo
      g.answers = 0
      this.cues.push({ type: 'call', p: g.pos, n: this.board.season })
    }
  }
  private guestsStep() {
    const lanes = this.board.trails,
      sky = this.board.sky
    const length = this.guests.length
    for (let i = 0; i < length; i++) {
      const g = this.guests[i]
      if (g.hp <= 0) continue
      g.age++
      if (g.hit > 0) g.hit--
      if (g.mark > 0 && --g.mark === 0) g.amp = 0
      if (g.brittle > 0) g.brittle--
      if (g.ember > 0) {
        if (g.ember % 8 === 0) this.hurt(g, 3.2, true)
        g.ember--
        if (g.hp <= 0) continue
      }
      if (g.chill > 0 && --g.chill <= 0) g.slow = 0
      const path = lanes[g.door],
        info = species[g.kind]
      if (g.kind === 7) this.verse(g)
      if (g.stun > 0) g.stun--
      else {
        let rate =
          info.speed * (g.mini ? 1.36 : 1) * (1 - g.slow * (info.fly ? 0.5 : 1) * (sky === 4 ? 0.75 : 1))
        if (g.kind === 6 && g.age % (STEP * 4) >= STEP * 3) rate *= 2.54
        if (sky === 1 && g.s < path.total / 2) rate *= 1.18
        if (g.chant > 0) rate *= 0.58
        if (this.haste > 0) rate *= 1.65
        if (g.kind === 4 && g.age % (3 * STEP) === 0) {
          for (let j = 0; j < length; j++) {
            const q = this.guests[j]
            if (g !== q && q.hp > 0 && dist(g.pos, q.pos) < 2.839)
              q.hp = Math.min(q.full, q.hp + 0.11 * q.full)
          }
          this.cues.push({ type: 'heal', p: g.pos, n: 1 })
        }
        if (g.kind === 7 && g.age % (16 * this.board.tempo) === 0)
          this.spawn(3, g.door, Math.max(0, g.s - 1.565))
        g.s += (rate * (1 - 0.1 * this.perk(5)) * (this.run.difficulty === 2 ? 1.093 : 1)) / STEP
        g.pos = path.on(g.s)
      }
      for (const wire of this.activeWires) {
        if (wire.hit.has(g.id) || wireDistance(g.pos, wire.a, wire.b) > 0.665) continue
        this.hurt(g, wire.power, true)
        wire.hit.add(g.id)
        this.stats.hits++
        if (g.chant > 0 && ++g.answers === 3) this.interrupt(g)
        if (g.hp <= 0) break
      }
      if (g.s >= path.total && g.hp > 0) {
        this.cues.push({ type: 'escape', p: g.pos, n: info.debt })
        this.hp = Math.max(0, this.hp - info.debt)
        g.s = -1
        g.hp = 0
      }
    }
    for (let i = 0; i < length; i++) {
      const g = this.guests[i]
      if (g.hp > 0 || g.s < 0) continue
      this.stats.banished++
      const loot = g.mini ? 0 : species[g.kind].dew
      this.dew += loot
      this.cues.push({ type: 'burst', p: g.pos, n: -g.kind - 1 })
      if (g.kind === 5)
        for (const ds of [-0.37, 0.37])
          this.spawn(0, g.door, clamp(g.s + ds, 0, lanes[g.door].total - 0.042), true)
    }
    this.guests = this.guests.filter((g) => g.hp > 0)
  }
  /** One deterministic 25 ms step. Rendering and synthesis only consume cues. */
  step() {
    if (this.phase !== 'march') return
    const t = this.tick
    this.stats.duration++
    if (this.haste > 0) this.haste--
    for (const [spot, remaining] of this.frozen) {
      if (remaining === 1) this.frozen.delete(spot)
      else this.frozen.set(spot, remaining - 1)
    }
    this.countDown = Math.max(0, this.countDown - 1)
    while (this.head < this.arrival.length && this.arrival[this.head].tick <= t) {
      const item = this.arrival[this.head++]
      this.spawn(item.kind, item.door)
    }
    this.activeWires = this.activeWires.filter((w) => w.end > t)
    if (t % this.board.tempo === 0) this.playBeat(t / this.board.tempo)
    this.guestsStep()
    this.tick++
    if (this.hp <= 0) this.phase = 'lost'
    else if (!this.guests.length && this.head === this.arrival.length) {
      this.wave++
      if (this.hp === this.lastHeart) this.stats.flawless++
      this.phase = this.wave >= this.board.goal ? 'won' : 'choose'
      this.dew += 26 + Math.min(this.wave, 7) * 3
      this.fuel = Math.min(2, this.fuel + 0.165)
    }
    if (this.phase !== 'march') {
      this.activeWires = []
      this.countDown = 0
      this.frozen.clear()
      this.haste = 0
      this.cues.push({ type: 'finished', phase: this.phase })
    }
  }
}
