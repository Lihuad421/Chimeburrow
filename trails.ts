import { clamp, dist, hash } from './catalog.ts'
import type { P, Word } from './catalog.ts'
export type Setlist = 'story' | 'endless' | 'daily' | 'mix' | 'workshop'
export interface Run {
  mode: Setlist
  stage: number
  // UTC date, shared numeric seed, blueprint fingerprint or zero for story / endless.
  seed: number
  difficulty: number
  design?: Design
}
type Fork = { start: P[]; join: number }
interface Grove {
  name: Word
  point: P
  knots: P[]
  fork?: Fork
  goal: number
  beat: number
  weather: number
}
export const weather: Word[] = [
  ['和风', 'Still air'],
  ['逆风', 'Headwind'],
  ['浓雾', 'Sea mist'],
  ['花粉', 'Pollen'],
  ['落雪', 'Snowfall'],
  ['夜光', 'Firelight'],
]
export const climate: Word[] = [
  ['适合试验新旋律。', 'A calm night to try a new song.'],
  ['访客在前半程移速提高 18%。', 'Visitors move 18% faster in the first half.'],
  ['打击范围减小 8%，连接距离增加 0.6。', '8% less attack range, but links reach 0.6 farther.'],
  ['每波第一小节后，自动收获 12 蜜露。', 'Harvest 12 dew after the first bar of every wave.'],
  ['减速效果减弱 25%，合奏伤害提高 20%。', 'Chills lose 25% strength. Duets hit 20% harder.'],
  ['花灯蓄能加快 35%。飞行访客生命提高 18%。', 'Lantern charges 35% faster. Fliers gain 18% health.'],
]
export const groves: Grove[] = [
  {
    name: ['绒苔小径', 'Mosswalk'],
    point: [13, 76],
    goal: 4,
    beat: 13,
    weather: 0,
    knots: [
      [-10.4, 1.5],
      [-7.6, 1.6],
      [-6, 0.4],
      [-5.6, -2.24],
      [-4.1, -3.27],
      [-1.72, -3.16],
      [-0.39, -1.4],
      [0.25, 1.72],
      [1.98, 2.92],
      [4.11, 2.81],
      [5.53, 1.22],
      [5.69, -1.36],
      [7.34, -2.26],
      [9.2, -2.19],
    ],
  },
  {
    name: ['蕨叶小楼', 'Fernwing'],
    point: [11.7, 53],
    goal: 5,
    beat: 12,
    weather: 0,
    knots: [
      [-10.4, -3.26],
      [-7.27, -3.3],
      [-6.21, -1.4],
      [-6.67, 1.97],
      [-5.2, 3.3],
      [-3, 3.25],
      [-1.94, 1.7],
      [-2.18, -1.34],
      [-0.31, -2.72],
      [2.52, -2.41],
      [3.8, -0.67],
      [4.19, 1.73],
      [6.16, 2.9],
      [9.2, 2.67],
    ],
  },
  {
    name: ['春归钟屋', 'Springhouse'],
    point: [16.3, 31.2],
    goal: 5,
    beat: 13,
    weather: 3,
    knots: [
      [-10.4, 2.8],
      [-7.63, 2.89],
      [-5.97, 0.88],
      [-5.49, -1.54],
      [-3.49, -3.25],
      [-1.64, -3.1],
      [-1.19, -0.26],
      [-0.44, 2.66],
      [1.48, 3.4],
      [3.14, 2.11],
      [3.7, -1.64],
      [5.18, -3.31],
      [7.04, -2.93],
      [7.68, -0.32],
      [9.2, 0.45],
    ],
  },
  {
    name: ['垂柳渡', 'Willow Ferry'],
    point: [31.4, 29.2],
    goal: 5,
    beat: 12,
    weather: 0,
    knots: [
      [-10.4, -2.91],
      [-7.42, -2.78],
      [-5.69, -1.67],
      [-4.22, 0.11],
      [-1.81, 0.01],
      [-0.52, -2.76],
      [1.62, -3.2],
      [3.06, -1.5],
      [3.54, 1.86],
      [5.43, 3.07],
      [7.17, 2.73],
      [9.2, 1.51],
    ],
    fork: {
      start: [
        [-10.4, 3.04],
        [-7.47, 3.1],
        [-5.28, 2.32],
      ],
      join: 3,
    },
  },
  {
    name: ['碧莲浅滩', 'Jade Lotus'],
    point: [36, 47],
    goal: 6,
    beat: 11,
    weather: 2,
    knots: [
      [-10.4, -0.64],
      [-7.3, -0.46],
      [-6.57, -2.74],
      [-4.19, -3.44],
      [-2.44, -2.29],
      [-2.31, 1.84],
      [-3.86, 3.13],
      [-5.75, 2.45],
      [-5.97, 0.31],
      [-3.87, -0.64],
      [0.25, -0.47],
      [1.29, 2.23],
      [3.06, 3.33],
      [4.96, 2.54],
      [5.51, -1.44],
      [6.71, -2.62],
      [9.2, -2.46],
    ],
  },
  {
    name: ['双溪夜航', 'Twinstream'],
    point: [39.7, 67.4],
    goal: 6,
    beat: 12,
    weather: 1,
    knots: [
      [-10.4, 3.16],
      [-7.61, 3.18],
      [-5.43, 1.37],
      [-3.36, -1.68],
      [-1.86, -2.86],
      [0.43, -2.79],
      [1.68, -1.46],
      [2.56, 0.13],
      [4.23, 0.1],
      [5.86, -2.35],
      [7.04, -3.04],
      [9.2, -2.13],
    ],
    fork: {
      start: [
        [-10.4, -3.54],
        [-7.87, -3.22],
        [-6.06, -1.58],
        [-4.5, 1.28],
        [-2.91, 3.03],
        [-0.51, 3.13],
        [1.04, 1.55],
      ],
      join: 7,
    },
  },
  {
    name: ['落叶长桥', 'Leafbridge'],
    point: [52.6, 64],
    goal: 6,
    beat: 11,
    weather: 1,
    knots: [
      [-10.4, -3.47],
      [-7.27, -3.27],
      [-6.41, -1.72],
      [-6.55, 1.33],
      [-4.96, 2.83],
      [-3.08, 2.34],
      [-2.09, 0.27],
      [-0.46, -1.02],
      [2.74, -0.71],
      [4.13, 1.27],
      [4.09, 3.14],
      [2.07, 3.72],
      [0.63, 2.52],
      [0.41, 0.21],
      [1.73, -2.74],
      [4.24, -3.49],
      [6.46, -2.11],
      [7.31, 0.84],
      [9.2, 1.41],
    ],
  },
  {
    name: ['南瓜低谷', 'Gourd Hollow'],
    point: [58.4, 45.8],
    goal: 7,
    beat: 12,
    weather: 3,
    knots: [
      [-10.4, -3.16],
      [-7.32, -2.94],
      [-5.7, -0.62],
      [-4.5, 2.42],
      [-2.26, 3.36],
      [0.06, 2.71],
      [0.98, 0.12],
      [2.39, -2.57],
      [4.72, -3.15],
      [6, -1.87],
      [6.73, 1.64],
      [9.2, 2.22],
    ],
    fork: {
      start: [
        [-10.4, 2.71],
        [-8.5, 2.27],
        [-6.39, -0.96],
        [-4.86, -2.59],
        [-2.26, -3.32],
        [-0.46, -2.12],
      ],
      join: 6,
    },
  },
  {
    name: ['枫糖壶', 'Maple Kettle'],
    point: [65.4, 25.7],
    goal: 7,
    beat: 10,
    weather: 5,
    knots: [
      [-10.4, -0.26],
      [-8.46, -1.32],
      [-6.97, -3.21],
      [-4.62, -3.28],
      [-3.32, -1.67],
      [-4.14, 1.29],
      [-2.54, 3.08],
      [0.57, 3.45],
      [2.88, 1.75],
      [2.31, -1.29],
      [3.73, -3.15],
      [6.12, -3.14],
      [7.15, -0.97],
      [9.2, -0.54],
    ],
    fork: {
      start: [
        [-10.4, 3.6],
        [-7.32, 3.03],
        [-6.02, 0.67],
        [-3.09, 0.48],
        [-1.14, -2.71],
        [1.07, -3.18],
        [2.94, -1.28],
        [3.11, 1.82],
        [5.13, 3.27],
        [6.94, 2.37],
      ],
      join: 12,
    },
  },
  {
    name: ['蓝杉回廊', 'Bluepine'],
    point: [75.3, 48.6],
    goal: 7,
    beat: 12,
    weather: 4,
    knots: [
      [-10.4, -2.5],
      [-7.53, -2.42],
      [-6.34, -0.27],
      [-5.48, 2.36],
      [-3.63, 3.37],
      [-1.57, 2.96],
      [-0.59, 0.52],
      [-1.48, -2.44],
      [-0.18, -3.58],
      [2.06, -2.91],
      [3.34, 0.51],
      [4.65, 2.53],
      [6.65, 2.53],
      [9.2, 1.33],
    ],
  },
  {
    name: ['霜星湖', 'Starfrost Lake'],
    point: [86.3, 65.4],
    goal: 8,
    beat: 11,
    weather: 2,
    knots: [
      [-10.4, 3.44],
      [-8.27, 3.17],
      [-7.49, 1.69],
      [-7.86, -1.02],
      [-6.33, -3.09],
      [-3.9, -3.41],
      [-2.54, -1.93],
      [-1.9, 0.41],
      [0.08, 1.62],
      [2.03, 0.87],
      [3.59, -1.14],
      [5.23, -2.12],
      [7.26, -1.02],
      [9.2, 0.12],
    ],
    fork: {
      start: [
        [-10.4, -3.36],
        [-8.48, -2.92],
        [-6.88, 0.61],
        [-5.16, 2.63],
        [-2.87, 2.73],
        [-1.79, -0.31],
        [0.2, -2.65],
        [2.7, -3.21],
        [4.34, 1.31],
        [5.97, 2.69],
        [7.43, 2.28],
      ],
      join: 13,
    },
  },
  {
    name: ['晓雪大钟', 'First Chime'],
    point: [89.5, 28.7],
    goal: 8,
    beat: 10,
    weather: 4,
    knots: [
      [-10.4, -2.69],
      [-8.17, -2.53],
      [-6.87, 0.12],
      [-5.46, 1.93],
      [-3.87, 2.61],
      [-2.63, 0.94],
      [-2.15, -1.56],
      [-0.53, -3.31],
      [1.48, -2.71],
      [2.37, -0.38],
      [3.39, 2.44],
      [5.13, 3.2],
      [6.85, 1.85],
      [7.5, -0.47],
      [9.2, -1.26],
    ],
    fork: {
      start: [
        [-10.4, 3.47],
        [-8.37, 3.28],
        [-6.17, 0.28],
        [-4.92, -2.91],
        [-2.44, -3.2],
        [-1.03, -0.56],
        [0.07, 2.55],
        [1.87, 3.21],
        [3.21, 0.76],
        [4.25, -2.72],
        [5.61, -3.51],
        [7.29, -2.77],
      ],
      join: 14,
    },
  },
]
/** Arc length sampling keeps motion, steering, collision and road mesh in sync. */
export class Trail {
  points: P[] = []
  lengths: number[] = []
  total = 0
  constructor(knots: P[]) {
    const at = (i: number) => knots[clamp(i, 0, knots.length - 1)]
    for (let i = 0; i < knots.length - 1; i++) {
      const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map(at)
      for (let j = 0; j < 20; j++) {
        const t = j / 20
        const component = (k: number) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
            (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t * t * t)
        this.append([component(0), component(1)])
      }
    }
    this.append(knots.at(-1)!)
  }
  private append(p: P) {
    if (this.points.length) this.total += dist(this.points.at(-1)!, p)
    this.points.push(p)
    this.lengths.push(this.total)
  }
  on(s: number): P {
    if (s <= 0) return this.points[0]
    if (s >= this.total) return this.points.at(-1)!
    let lo = 0,
      hi = this.lengths.length - 1
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (this.lengths[mid] < s) lo = mid
      else hi = mid
    }
    const a = this.points[lo],
      b = this.points[hi],
      t = (s - this.lengths[lo]) / (this.lengths[hi] - this.lengths[lo])
    return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
  }
  angle(s: number) {
    const a = this.on(s - 0.08),
      b = this.on(s + 0.08)
    return Math.atan2(b[0] - a[0], b[1] - a[1])
  }
}

export function distanceToPaths(paths: Trail[], p: P) {
  let squared = Infinity
  for (const path of paths)
    for (const [x, z] of path.points) {
      squared = Math.min(squared, (x - p[0]) ** 2 + (z - p[1]) ** 2)
    }
  return Math.sqrt(squared)
}
export class Clearing {
  meta: Grove
  trails: Trail[]
  sockets: P[]
  season: number
  home: P
  gate: P[]
  conductor: P
  sky: number
  goal: number
  tempo: number
  constructor(run: Run) {
    const custom = run.mode === 'workshop' ? run.design : undefined
    const g = (this.meta = custom
      ? {
          name: [runTitle(run, 0), runTitle(run, 1)] as Word,
          point: [0, 0] as P,
          knots: custom.knots,
          weather: custom.sky,
          beat: custom.tempo,
          goal: 6,
        }
      : groves[run.stage])
    const rng = hash(run.seed ^ ((run.stage + 4) * 2591))
    const special = run.mode === 'mix' || run.mode === 'daily'
    this.season = (run.stage / 3) | 0
    this.sky = special ? Math.floor(rng() * weather.length) : g.weather
    this.goal = run.mode === 'endless' ? Infinity : special ? 7 : g.goal
    this.tempo = special ? 10 + Math.floor(rng() * 4) : g.beat
    const mod = special && rng() < 0.5 ? -1 : 1
    const bend = ([x, y]: P): P => [x, mod * y + (special ? 0.34 * (rng() - 0.5) : 0)]
    const main = g.knots.map(bend)
    this.trails = [new Trail(main)]
    if (g.fork) this.trails.push(new Trail([...g.fork.start.map(bend), ...main.slice(g.fork.join)]))
    this.home = main.at(-1)!
    this.gate = this.trails.map((r) => r.on(0))
    this.conductor = [9.04, this.home[1] + (this.home[1] < 0.28 ? 2.48 : -2.42)]
    this.sockets = this.scatter(
      rng,
      11 + Number(this.trails.length === 2) + Math.min(2, this.season),
      !special && run.stage === 0,
    )
  }
  private scatter(rng: () => number, total: number, tutorial: boolean) {
    const all: { p: P; weight: number }[] = [],
      places: P[] = []
    for (let x = -8.1; x < 7.5; x += 0.45)
      for (let z = -4.66; z < 4.78; z += 0.45) {
        const p: P = [x, z],
          d = distanceToPaths(this.trails, p)
        if (d < 1.46 || d > 2.68 || dist(p, this.home) < 2.45 || dist(p, this.conductor) < 1.86) continue
        if (this.gate.some((q) => dist(q, p) < 2.14)) continue
        let reach = 0
        for (const r of this.trails)
          for (let s = 1; s < r.total; s += 0.72) if (dist(r.on(s), p) < 3.62) reach++
        all.push({ p, weight: Math.min(21, reach) * 0.162 + rng() * 0.34 - 0.6 * Math.abs(d - 1.77) })
      }
    // Prefer a teachable first duet across the spring path.
    if (tutorial) places.push([-3.36, -1.04], [-3.36, -4.87])
    while (places.length < total) {
      let best: P | undefined,
        high = -Infinity
      for (const candidate of all) {
        const { p, weight } = candidate
        const gap = places.reduce((g, q) => Math.min(g, dist(p, q)), 30)
        if (gap < 2.48) continue
        const score = weight + Math.min(4.8, gap) * 0.94 + (Math.abs(p[1]) < 4 ? 0.15 : 0)
        if (score > high) {
          best = p
          high = score
        }
      }
      if (!best) break
      places.push(best)
    }
    return places
  }
}
export function utcDay(d = new Date()) {
  return Number(d.toISOString().slice(0, 10).replaceAll('-', ''))
}
export function specialRun(seed: number, daily: boolean): Run {
  return {
    seed,
    stage: Math.floor(hash(seed)() * groves.length),
    mode: daily ? 'daily' : 'mix',
    difficulty: 1,
  }
}

/** Portable user-designed paths. Only bounded numerical controls are saved. */
export interface Design {
  version: 1
  season: number
  sky: number
  tempo: number
  knots: P[]
}
export function copyDesign(d: Design): Design {
  return {
    version: 1,
    season: d.season,
    sky: d.sky,
    tempo: d.tempo,
    knots: d.knots.map(([x, y]) => [x, y]),
  }
}
export function starter(): Design {
  return {
    version: 1,
    season: 1,
    sky: 3,
    tempo: 12,
    knots: [
      [-10.4, 1.5],
      [-7.2, 1.5],
      [-5.3, -1.8],
      [-3.3, -3.1],
      [-1, -2.2],
      [0.2, 1.4],
      [2.4, 3.1],
      [4.4, 2.2],
      [5.6, -1.7],
      [7.1, -2.5],
      [9.2, -1.6],
    ],
  }
}
export function workshopRun(input: Design): Run {
  const design = copyDesign(input)
  let id = 811
  for (const c of JSON.stringify(design)) id = Math.imul(id ^ c.charCodeAt(0), 16777619)
  return {
    mode: 'workshop',
    difficulty: 1,
    stage: design.season * 3,
    seed: 10000000 + ((id >>> 0) % 90000000),
    design,
  }
}
export function runTitle(r: Run, k: 0 | 1) {
  return r.mode === 'workshop' ? (k ? 'Sketch ' : '手绘 · ') + r.seed : groves[r.stage].name[k]
}
export const minPins = 5,
  maxPins = 16
export function validDesign(raw: unknown): raw is Design {
  if (!raw || typeof raw !== 'object') return false
  const d = raw as Design
  const integer = (x: number, lo: number, hi: number) => Number.isInteger(x) && x >= lo && x <= hi
  if (d.version !== 1 || !integer(d.season, 0, 3) || !integer(d.tempo, 10, 13) || !integer(d.sky, 0, 5))
    return false
  if (!Array.isArray(d.knots) || !integer(d.knots.length, minPins, maxPins)) return false
  const last = d.knots.length - 1
  for (let i = 0; i <= last; i++) {
    const p = d.knots[i]
    if (
      !Array.isArray(p) ||
      p.length !== 2 ||
      !p.every((n) => Number.isFinite(n) && Math.round(n * 10) / 10 === n)
    )
      return false
    const [x, y] = p
    if (i === 0 ? x !== -10.4 : i === last ? x !== 9.2 : x < -8.6 || x > 7.4) return false
    if (Math.abs(y) > 3.9) return false
    for (let j = 0; j < i; j++) if (dist(p, d.knots[j]) < 1.19) return false
  }
  const r = new Trail(d.knots)
  if (r.total > 54 || r.points.some(([x, y]) => x < -10.75 || x > 9.6 || Math.abs(y) > 4.7)) return false
  // Preserve some playable woodland between long bends.
  return new Clearing(workshopRun(d)).sockets.length >= 7
}
export function readDesign(text: string) {
  if (text.length > 915) throw Error('Map too large')
  const d: unknown = JSON.parse(text)
  if (!validDesign(d)) throw Error('Invalid blueprint')
  return copyDesign(d)
}
