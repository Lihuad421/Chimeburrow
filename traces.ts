import { clamp, hash, species, voices } from './catalog.ts'
import type { P } from './catalog.ts'
import { cos, sin, turn } from './clay.ts'
import { joins } from './garden.ts'
import type { Cue } from './garden.ts'
import type { Island, Lens } from './lens.ts'

type Line = Extract<Cue, { type: 'chord' | 'shot' }>
type Dot = Extract<Cue, { p: P }>
type Streak = { data: Line | Dot; age: number; life: number }
export interface Cursor {
  pick: number
  selection: number
  hovering: number
  cast: boolean
  point?: P
  moving: boolean
  preview: boolean
  help: boolean
  hint?: number
}
const mix = (a: number, b: number, u: number) => a + u * (b - a)
const toward = (a: P, b: P, u: number): P => [mix(a[0], b[0], u), mix(a[1], b[1], u)]
const gold = '#ffe289'
const jade = '#9efae2'

/** Short-lived screen-space paint placed using the exact camera transform.
 * Projectile trails are decorative. All impacts are resolved by the simulation. */
export class Traces {
  canvas: HTMLCanvasElement
  c: CanvasRenderingContext2D
  marks: Streak[] = []
  dots: { x: number; z: number; t: number; k: number }[] = []
  pixel = 0
  w = 0
  h = 0
  constructor(el: HTMLCanvasElement) {
    this.canvas = el
    this.c = el.getContext('2d')!
    const rng = hash(27403)
    for (let i = 0; i < 106; i++)
      this.dots.push({ x: rng() * 26 - 13, z: rng() * 14 - 7, t: turn * rng(), k: rng() })
  }
  fit(l: Lens) {
    const ratio = Math.min(devicePixelRatio, 1.78)
    if (l.w !== this.w || l.h !== this.h || this.pixel !== ratio) {
      this.w = l.w
      this.h = l.h
      this.pixel = ratio
      this.canvas.width = Math.floor(l.w * ratio)
      this.canvas.height = Math.floor(l.h * ratio)
      this.c.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
  }
  clear() {
    this.marks = []
    this.c.clearRect(0, 0, this.w, this.h)
  }
  cue(e: Cue, fast: number) {
    if (e.type === 'note' || e.type === 'bar' || e.type === 'finished') return
    const life =
      e.type === 'chord'
        ? 0.381
        : e.type === 'shot'
          ? 0.263
          : e.type === 'hail'
            ? 0.864
            : e.type === 'collect'
              ? 0.789
              : 0.48
    this.marks.push({ data: e, age: 0, life: life / Math.sqrt(fast) })
    if (this.marks.length > 185) this.marks.splice(0, this.marks.length - 185)
  }
  private disc(p: P, size: number, colour: string, sy = size) {
    const c = this.c
    c.fillStyle = colour
    c.beginPath()
    c.ellipse(p[0], p[1], size, sy, 0, 0, turn)
    c.fill()
  }
  private ring(p: P, size: number, colour: string, width: number, sy = size) {
    const c = this.c
    c.strokeStyle = colour
    c.lineWidth = width
    c.beginPath()
    c.ellipse(p[0], p[1], size, sy, 0, 0, turn)
    c.stroke()
  }
  private beam(a: P, b: P, weight: number, color: string, arc = 0) {
    const c = this.c
    c.strokeStyle = color
    c.lineWidth = weight
    c.beginPath()
    c.moveTo(...a)
    c.quadraticCurveTo((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5 - arc, ...b)
    c.stroke()
  }
  private spark(p: P, r: number, colour: string, flair = 0.64) {
    const c = this.c
    c.fillStyle = colour
    c.beginPath()
    c.moveTo(p[0], p[1] - r)
    for (let i = 1; i < 8; i++) {
      const a = (turn * i) / 8,
        u = i % 2 ? r * 0.211 : r
      c.lineTo(p[0] + u * flair * sin(a), p[1] - u * cos(a))
    }
    c.fill()
  }
  private label(p: P, text: string, colour: string, px: number) {
    const c = this.c
    c.font = '900 ' + Math.round(px) + 'px f1, system-ui'
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.strokeStyle = '#172632'
    c.lineWidth = 3
    c.strokeText(text, ...p)
    c.fillStyle = colour
    c.fillText(text, ...p)
  }
  private guide(world: Island, state: Cursor, t: number) {
    const c = this.c,
      g = world.game,
      points = g.board.sockets,
      pp = world.pp
    const active = g.on(state.selection)
    const show = state.hovering >= 0 && !active ? state.hovering : state.selection
    const cand = g.on(show)
    const focus = points[show]
    if (focus) {
      const radius = cand ? g.radius(cand) : voices[state.pick]?.range || 1.3
      const p = world.screen(focus, 0.149),
        r = pp * radius
      const tone = state.moving ? jade : voices[cand?.kind ?? state.pick]?.tone || gold
      c.globalAlpha = 0.107
      this.disc(p, r, tone, r * sin(world.tilt))
      c.globalAlpha = 0.799
      c.setLineDash([5, 5])
      c.lineDashOffset = -t * 16
      this.ring(p, r, tone, 1.8, r * sin(world.tilt))
      c.setLineDash([])
      c.globalAlpha = 1
      this.ring(p, pp * 0.833, '#fff5c3', 3, pp * 0.833 * sin(world.tilt))
    }
    const launch = g.phase === 'march'
    if (!launch || state.preview) {
      for (let i = 0; i < points.length; i++) {
        const q = g.on(i),
          pt = world.screen(points[i], 0.201)
        const suggested = state.help && i === state.hint
        if (!q && (state.moving || state.pick >= 0 || suggested)) {
          const ring = 0.826 + 0.041 * sin(t * 5.5 + i)
          c.globalAlpha = i === state.hovering || suggested ? 1 : 0.397
          this.ring(
            pt,
            pp * ring,
            suggested ? '#fff4af' : jade,
            suggested ? 3 : 1.96,
            pp * ring * sin(world.tilt),
          )
          if (suggested) {
            c.globalAlpha = 0.93
            this.spark([pt[0], pt[1] - pp * (1.011 + 0.125 * sin(t * 5.2))], pp * 0.237, '#fff6bd')
          }
        }
        const testing = !q && i === show && state.pick >= 0
        if (!q && !testing) continue
        const mask = q ? q.mask : g.recommend(i, state.pick)
        for (const other of g.neighbors(i)) {
          if (!testing && other.spot < i) continue
          const n = joins(mask, other.mask)
          const isLit = i === show || other.spot === show
          if (!isLit && !n) continue
          const a = world.screen(points[i], 0.85),
            b = world.screen(g.pos(other), 0.85)
          const ink = n > 0 ? (other.kind === q?.kind ? '#ffd579' : jade) : '#e3e3c9'
          c.globalAlpha = isLit ? 0.964 : state.preview ? 0.757 : 0.415
          this.beam(a, b, 4.12, '#19392e96', pp * 0.53)
          if (!n || !isLit) c.setLineDash(n ? [6, 4] : [2, 7])
          this.beam(a, b, isLit ? 2.74 : 1.694, ink, pp * 0.53)
          c.setLineDash([])
          if (isLit) {
            const [x, y] = toward(a, b, 0.5)
            this.label([x, y - pp * 0.265], n + '×', ink, clamp(pp * 0.285, 12, 19))
          }
        }
        c.globalAlpha = 1
        if (q && q.level > 0) {
          const x = pt[0],
            y = pt[1] + pp * 0.516
          for (let j = 0; j < q.level; j++) {
            const u = x + (j - (q.level - 1) / 2) * 0.179 * pp
            this.disc([u, y], 0.098 * pp, '#263037')
            this.spark([u, y], 0.097 * pp, gold, 1)
          }
        }
      }
    }
    c.globalAlpha = 1
    if (state.cast && state.point) {
      const p = world.screen(state.point, 0.026),
        r = pp * 2.76
      c.globalAlpha = 0.22
      this.disc(p, r, gold, r * sin(world.tilt))
      c.globalAlpha = 1
      this.ring(p, r, '#fff6b1', 3, r * sin(world.tilt))
      this.spark(p, 14, '#fffaad')
    }
  }
  private effect(m: Streak, world: Island, reduce: boolean) {
    const e = m.data,
      c = this.c,
      u = clamp(m.age / m.life, 0, 1),
      pp = world.pp
    if ('a' in e) {
      const link = e.type === 'chord',
        tone = voices[e.kind].tone
      const a = world.screen(e.a, 1.194),
        b = world.screen(e.b, link ? 1.194 : 0.577)
      const strength = link ? 1 - u : 1 - u ** 2
      c.globalAlpha = strength * (link ? 0.44 : 0.79)
      const start = reduce ? 0 : Math.max(0, u * 1.41 - 0.651),
        end = reduce ? 1 : Math.min(1, 0.131 + u * 1.47)
      const curve = (x: number): P => {
        const p = toward(a, b, x)
        p[1] -= sin(x * Math.PI) * pp * (link ? 0.342 : 0.555)
        return p
      }
      const j = curve(start),
        k = curve(end)
      if (link) {
        this.beam(a, b, 7.4, '#86ffe8', pp * 0.655)
        this.beam(a, b, 1.27, '#fffde5', pp * 0.655)
      }
      this.beam(j, k, link ? 2.11 : 4.55, tone, pp * (end - start) * 0.192)
      c.globalAlpha = strength
      if (!link) this.beam(j, k, 1.21, '#fffbe9', pp * (end - start) * 0.192)
      this.disc(k, Math.max(2, pp * (link ? 0.035 : 0.068)), link ? '#a0ffe2' : tone)
      this.spark(k, pp * (link ? 0.085 : 0.142), '#fffde1')
    } else {
      const breaking = e.type === 'counter',
        danger = e.type === 'call' || e.type === 'curse'
      const fail = e.type === 'escape',
        wave = e.type === 'hail',
        heal = e.type === 'heal',
        impact = e.type === 'burst' && e.n >= 0
      const p = world.screen(e.p, wave ? 0.051 : 0.396)
      const tone = breaking
        ? jade
        : danger
          ? '#ff6eac'
          : fail
            ? '#ff6255'
            : wave
              ? gold
              : heal
                ? '#a9ffa8'
                : e.type === 'welcome'
                  ? '#ccacff'
                  : impact
                    ? '#ff8351'
                    : '#ffefb8'
      const scale =
        breaking || danger
          ? 1.862
          : wave
            ? 2.76
            : heal
              ? 1.15
              : impact
                ? e.n === 2
                  ? 2.05
                  : 1.429
                : fail
                  ? 0.84
                  : 0.576
      c.globalAlpha = (1 - u) * 0.898
      if (fail || e.type === 'collect') {
        this.label(
          [p[0], p[1] - pp * (0.87 + u * 0.83)],
          (fail ? '−' : '+') + e.n,
          fail ? tone : '#bafaf9',
          clamp(pp * 0.34, 13, 24),
        )
      }
      if (wave && u < 0.397) {
        this.beam([p[0], p[1] - pp * 6.71], p, pp * 0.116, '#fff9c7')
        c.globalAlpha = 0.27 * (1 - u)
        this.disc(p, pp * scale, gold, pp * scale * sin(world.tilt))
      }
      const r = pp * scale * (1 - (1 - u) ** 2)
      this.ring(p, r, tone, wave ? 5 : 2, r * sin(world.tilt))
      if (!reduce)
        for (let i = 0; i < (wave ? 18 : 7); i++) {
          const a = i * 2.3997
          const q: P = [p[0] + r * sin(a), p[1] + r * cos(a) * 0.73 - u * pp * 0.561]
          this.spark(q, pp * (0.123 * (1 - u) + 0.025), i % 2 ? tone : '#ffffe3')
        }
    }
  }
  paint(world: Island, time: number, delta: number, state: Cursor, reduce: boolean, clean = false) {
    const c = this.c,
      w = this.w,
      h = this.h,
      pp = world.pp,
      g = world.game
    c.clearRect(0, 0, w, h)
    c.save()
    c.lineCap = 'round'
    c.lineJoin = 'round'
    const t = reduce ? 0 : time
    const seasons = g.board.season
    const fringe = c.createRadialGradient(
      w / 2,
      h / 2,
      Math.min(w, h) * 0.243,
      w / 2,
      h / 2,
      Math.hypot(w, h) * 0.54,
    )
    fringe.addColorStop(0, '#091b3000')
    fringe.addColorStop(0.688, '#07273616')
    fringe.addColorStop(1, '#061e2ba0')
    c.fillStyle = fringe
    c.fillRect(0, 0, w, h)
    if (!reduce) {
      c.globalCompositeOperation = 'lighter'
      for (const v of this.dots) {
        const p = world.screen(
          [v.x + 0.291 * sin(t * 0.99 + v.t), v.z + 0.2 * cos(t * 0.81 + v.t)],
          seasons === 3 ? 5 - ((t * (0.581 + v.k) + v.t) % 5) : 1.2 + 0.59 * sin(t + v.t),
        )
        const lum = 0.45 + 0.444 * sin(t * (1.38 + v.k) + v.t)
        c.globalAlpha = lum * (0.45 + 0.41 * world.night)
        this.disc(p, 0.863 + v.k * 1.39, seasons === 3 ? '#ecfcff' : gold)
        if (lum > 0.81) this.spark(p, 0.96 + v.k * 4.17, '#fff9b8')
      }
      c.globalCompositeOperation = 'source-over'
    }
    c.globalAlpha = 1
    if (!clean) this.guide(world, state, t)
    for (const m of this.marks) {
      m.age += delta
      if (m.age <= m.life) this.effect(m, world, reduce)
    }
    this.marks = this.marks.filter((m) => m.age < m.life)
    c.globalAlpha = 1
    if (clean) {
      c.restore()
      return
    }
    for (const [i, remaining] of g.frozen) {
      const a = world.screen(g.board.sockets[i], 0.719),
        s = pp * 0.815
      c.globalAlpha = 0.572
      this.disc(a, s, '#9decff', s * 1.228)
      this.ring(a, s, '#cfedff', 2, s * 1.228)
      c.globalAlpha = 1
      this.label(a, '❄ ' + Math.ceil(remaining / g.board.tempo), '#d7fcff', clamp(pp * 0.38, 13, 23))
    }
    for (const v of g.guests) {
      if (v.chant > 0) {
        const p = world.screen(v.pos, 0.26)
        const r = pp * (1.316 + 0.039 * sin(t * 6))
        this.ring(p, r, '#7e245e', 4, r * sin(world.tilt))
        this.ring(p, r, '#ff9480', 2, r * sin(world.tilt))
        const edge = v.chant / g.board.tempo
        for (let i = 0; i < 8; i++) {
          const a = (i * turn) / 8 + t * 0.397
          this.spark(
            [p[0] + r * sin(a), p[1] + r * cos(a) * sin(world.tilt)],
            pp * 0.169,
            i < edge ? '#ffdd8f' : '#a93b63',
          )
        }
      } else if (g.haste > 0) {
        const p = world.screen(v.pos, 0.032)
        this.ring(p, pp * 0.505, '#ff864b', 2.4, pp * 0.505 * sin(world.tilt))
      }
      if (v.hp <= 0 || (v.hp >= v.full && v.kind !== 7)) continue
      const [x, y] = world.screen(
        v.pos,
        v.kind === 7 ? 2.18 : species[v.kind].fly ? 1.41 : v.mini ? 0.781 : 1.185,
      )
      const width = clamp(pp * (v.kind === 7 ? 1.86 : 0.809), 16, 76),
        height = v.kind === 7 ? 7.6 : 4.8
      const left = x - width * 0.5
      this.beam([left, y], [left + width, y], height + 2.66, '#14262a')
      this.beam(
        [left, y],
        [left + width * clamp(v.hp / v.full, 0, 1), y],
        height,
        v.stun
          ? '#ffffb0'
          : v.brittle || v.slow
            ? '#99f1ff'
            : v.mark
              ? '#edabff'
              : v.ember
                ? '#ff8c4a'
                : v.kind === 7
                  ? gold
                  : '#fd7780',
      )
      if (v.stun || v.mark || v.brittle)
        this.spark([x, y - 8], 4.676, v.stun ? gold : v.mark ? '#eeaaff' : jade)
    }
    c.restore()
  }
}
