import { newPiece, pan, phrase, pitch, pluck, sampleRate } from './score.ts'
import type { Piece } from './score.ts'
import type { Cue } from './garden.ts'

/** Purely local audio. A short look-ahead schedules the menu and studio clocks.
 * In battle the simulation is conductor, including during fast forward. */
export class Jukebox {
  ctx?: AudioContext
  master?: GainNode
  score?: GainNode
  effects?: GainNode
  room?: DelayNode
  samples = new Map<number, AudioBuffer>()
  muted = false
  level = 0.61
  fx = 0.71
  quiet = false
  preview = false
  step = -1
  next = 0
  current: Piece = newPiece()
  intro = newPiece()
  active = new Set<AudioBufferSourceNode>()
  constructor() {
    this.intro.bpm = 84
    this.intro.rows = this.intro.rows.map((m, j) =>
      m.map((mask, i) => (i === 2 || (j < 2 && i === 4) ? 0 : i === 0 ? mask & 209 : mask)),
    )
  }
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume()
      return
    }
    if (!window.AudioContext) return
    try {
      const c = (this.ctx = new AudioContext())
      this.master = c.createGain()
      const limit = c.createDynamicsCompressor()
      limit.threshold.value = -13
      limit.ratio.value = 6
      this.master.connect(limit).connect(c.destination)
      this.score = c.createGain()
      this.effects = c.createGain()
      this.score.connect(this.master)
      this.effects.connect(this.master)
      const echo = (this.room = c.createDelay(0.5)),
        send = c.createGain()
      echo.delayTime.value = 0.201
      send.gain.value = 0.144
      this.score.connect(echo).connect(send).connect(this.master)
      send.connect(echo)
      this.settings(this.muted, this.level, this.fx)
      if (c.state === 'suspended') void c.resume()
    } catch {
      this.ctx = undefined
    }
  }
  settings(muted: boolean, level: number, fx: number) {
    this.muted = muted
    this.level = level
    this.fx = fx
    if (this.ctx) {
      const t = this.ctx.currentTime
      this.master?.gain.setTargetAtTime(muted || this.quiet ? 0 : 0.81, t, 0.028)
      this.score?.gain.setTargetAtTime(level, t, 0.027)
      this.effects?.gain.setTargetAtTime(fx, t, 0.027)
    }
  }
  hush(value: boolean) {
    this.quiet = value
    this.settings(this.muted, this.level, this.fx)
  }
  hit(k: number, n: number, scale = 1, offset = 0, music = false) {
    const c = this.ctx
    if (!c || c.state !== 'running' || this.muted || this.quiet || this.active.size >= 54) return
    const code = k * 200 + n
    let buffer = this.samples.get(code)
    if (!buffer) {
      const pcm = pluck(k, n)
      buffer = c.createBuffer(1, pcm.length, sampleRate)
      buffer.getChannelData(0).set(pcm)
      this.samples.set(code, buffer)
    }
    const node = c.createBufferSource(),
      gain = c.createGain(),
      stereo = c.createStereoPanner()
    stereo.pan.value = pan[k]
    gain.gain.value = scale
    node.buffer = buffer
    node
      .connect(gain)
      .connect(stereo)
      .connect((music ? this.score : this.effects)!)
    this.active.add(node)
    node.onended = () => {
      this.active.delete(node)
      node.disconnect()
      gain.disconnect()
      stereo.disconnect()
    }
    node.start(c.currentTime + Math.max(0, offset))
  }
  reset() {
    this.step = -1
    this.next = 0
  }
  beat(piece: Piece, index: number, delay = 0, volume = 1) {
    for (const n of phrase(piece, index)) this.hit(n.kind, n.fret, volume * n.power, delay, true)
  }
  idle(mode: 'menu' | 'quiet' | 'studio') {
    if (mode === 'quiet' || !this.ctx || this.ctx.state !== 'running' || this.quiet) return this.step
    const p = mode === 'studio' ? this.current : this.intro
    const now = this.ctx.currentTime
    if (this.next < now - 0.21) this.next = now + 0.003
    while (this.next <= now + 0.022) {
      this.step = (this.step + 1) % 64
      this.beat(p, this.step, this.next - now, mode === 'studio' ? 1.16 : 0.495)
      this.next += 30 / p.bpm
    }
    return this.step
  }
  paint(cues: Cue[], key: number, fast: number) {
    if (!this.ctx || this.muted) return
    const used = new Set<number>()
    let banished = false
    for (const e of cues) {
      if (e.type === 'note' && !used.has(e.kind * 10000 + e.beat)) {
        this.hit(
          e.kind,
          pitch(e.kind, key, e.beat),
          (0.936 / Math.sqrt(fast)) * (e.answer ? 1.17 : 1),
          0,
          true,
        )
        used.add(e.kind * 10000 + e.beat)
      }
      if (e.type === 'bar' && e.beat % 4 === 0) this.hit(4, pitch(4, key, e.beat), 0.242 / fast, 0, true)
      if (e.type === 'escape') {
        this.hit(2, 36, 1.14)
        this.hit(5, 41, 0.789, 0.087)
      }
      if (e.type === 'call') this.hit(5, 49, 0.98)
      if (e.type === 'counter') [79, 83, 86].forEach((n, i) => this.hit(0, n, 0.736, i * 0.081))
      if (e.type === 'curse') [51, 48, 44].forEach((n, i) => this.hit(4, n, 1.08, i * 0.092))
      if (e.type === 'hail') {
        ;[0, 4, 7, 12, 16].forEach((i, j) => this.hit(0, 62 + i, 0.783, j * 0.053))
      }
      if (e.type === 'burst' && e.n < 0 && !banished) {
        this.hit(3, 74 + Math.abs(e.n % 3) * 2, 0.19)
        banished = true
      }
      if (e.type === 'finished') this.fanfare(e.phase === 'won' ? 2 : e.phase === 'lost' ? 0 : 1)
    }
  }
  fanfare(k: number) {
    const list =
      k === 2 ? [50, 57, 62, 66, 69, 74, 78, 81] : k === 1 ? [62, 66, 69, 74] : [60, 57, 53, 50]
    list.forEach((n, i) => this.hit(i % 2 ? 0 : 3, n, 0.883, 0.123 * i))
  }
}
