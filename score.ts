import { barsPerSong, has, hash, voices } from './catalog.ts'
import type { Plant } from './garden.ts'

/** One byte per instrument and bar. Bit zero is the downbeat. */
export interface Piece {
  version: 1
  bpm: number
  key: number
  rows: number[][]
}
export const keyNames = ['D', 'G', 'A', 'E♭']
const palettes = [
  [0, 2, 4, 7, 9],
  [0, 3, 5, 7, 10],
  [0, 2, 5, 7, 9],
  [0, 3, 5, 8, 10],
]
const roots = [50, 55, 57, 51]
const progress = [0, 0, -2, -2, 1, 1, -1, 0]
const figures = [
  [3, 1, 2, 0, 4, 3, 2, 1],
  [1, 2, 3, 4, 1, 2, 0, 2],
  [0, 0, 1, 0, 0, 0, -1, 0],
  [0, 1, 3, 4, 3, 1, 2, 1],
  [0, 0, 0, -1, 0, 0, 0, 1],
  [2, 0, 0, 1, 2, 0, 1, -1],
]
export const clonePiece = (p: Piece): Piece => ({ ...p, rows: p.rows.map((r) => r.slice()) })
export function newPiece(): Piece {
  const a = [85, 146, 17, 74, 68, 33]
  const b = [84, 9, 33, 82, 65, 36]
  const c = [42, 164, 69, 21, 17, 136]
  const d = [81, 36, 17, 82, 17, 33]
  return { version: 1, key: 0, bpm: 101, rows: [a, b, a, c, d, b, c, d].map((q) => q.slice()) }
}
export function fromGarden(plants: Plant[], tempo: number, key: number): Piece {
  const layer = voices.map((_, i) => plants.filter((t) => t.kind === i).reduce((m, p) => m | p.mask, 0))
  return {
    version: 1,
    bpm: Math.round(1200 / tempo),
    key,
    rows: Array.from({ length: 8 }, () => layer.slice()),
  }
}
export function validPiece(p: unknown): p is Piece {
  if (!p || typeof p !== 'object') return false
  const v = p as Piece
  return (
    v.version === 1 &&
    Number.isInteger(v.bpm) &&
    v.bpm >= 60 &&
    v.bpm <= 164 &&
    Number.isInteger(v.key) &&
    v.key >= 0 &&
    v.key < 4 &&
    Array.isArray(v.rows) &&
    v.rows.length === barsPerSong &&
    v.rows.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 6 &&
        row.every((x) => Number.isInteger(x) && x >= 0 && x <= 255),
    )
  )
}
export function readPiece(text: string) {
  if (text.length > 1900) throw Error('Invalid length')
  const p: unknown = JSON.parse(text)
  if (!validPiece(p)) throw Error('Invalid melody')
  return { version: 1, bpm: p.bpm, key: p.key, rows: p.rows.map((r) => r.slice()) } satisfies Piece
}
export function pitch(kind: number, key: number, tick: number) {
  const bar = (tick >> 3) % 8,
    figure = figures[kind][tick & 7]
  if (kind === 2) return 42 + figure * 2
  const index = figure + progress[bar] + (bar === 6 && kind === 0 ? 2 : 0)
  return (
    roots[key] +
    palettes[key][(index + 10) % 5] +
    Math.floor(index / 5) * 12 +
    [12, 12, 0, 0, -12, 0][kind]
  )
}
export type Note = { kind: number; fret: number; power: number; tick: number }
export function phrase(p: Piece, tick: number) {
  const notes: Note[] = []
  const row = p.rows[(tick >> 3) % 8]
  for (let k = 0; k < 6; k++)
    if (has(row[k], tick))
      notes.push({ kind: k, fret: pitch(k, p.key, tick), power: tick % 4 === 0 ? 1 : 0.78, tick })
  return notes
}
const ascii = (s: string) => Array.from(s, (c) => c.charCodeAt(0))
const big = (v: number, n = 4) => Array.from({ length: n }, (_, i) => (v >>> ((n - 1 - i) * 8)) & 255)
function vlq(n: number) {
  const bytes = [n & 127]
  while ((n = n >>> 7) > 0) bytes.unshift((n & 127) | 128)
  return bytes
}
/** Standard MIDI File type 1. Meter, tempo and six pitched parts. */
export function midi(p: Piece) {
  const quarter = 240,
    end = barsPerSong * 4 * quarter
  const out = [...ascii('MThd'), ...big(6), 0, 1, 0, 7, ...big(quarter, 2)]
  const track = (text: number[], time: number) => {
    text.push(...vlq(end - time), 255, 47, 0)
    out.push(...ascii('MTrk'), ...big(text.length), ...text)
  }
  track([0, 255, 81, 3, ...big(Math.round(60_000_000 / p.bpm), 3), 0, 255, 88, 4, 4, 2, 24, 8], 0)
  for (let channel = 0; channel < 6; channel++) {
    const voice = voices[channel],
      title = ascii(voice.name[1])
    const stream = [0, 255, 3, title.length, ...title, 0, 192 | channel, voice.mid]
    let last = 0
    for (let beat = 0; beat < barsPerSong * 8; beat++) {
      for (const n of phrase(p, beat)) {
        if (n.kind !== channel) continue
        const t = (beat * quarter) / 2,
          dur = [92, 108, 65, 104, 111, 95][channel]
        stream.push(
          ...vlq(t - last),
          144 | channel,
          n.fret,
          Math.floor(n.power * 95),
          ...vlq(dur),
          128 | channel,
          n.fret,
          0,
        )
        last = t + dur
      }
    }
    track(stream, last)
  }
  return new Uint8Array(out)
}

export const sampleRate = 32000
const tau = Math.PI * 2
const echoTimes = [1.14, 0.79, 0.49, 1.28, 0.86, 1.35]
const amplitudes = [0.18, 0.18, 0.287, 0.207, 0.202, 0.147]
const cache = new Map<number, Float32Array>()
/** Six original timbres. The same PCM feeds Web Audio and file export. */
export function pluck(kind: number, note: number) {
  const key = kind * 200 + note,
    ready = cache.get(key)
  if (ready) return ready
  const length = echoTimes[kind]
  const out = new Float32Array(Math.ceil(length * sampleRate))
  const frequency = 440 * 2 ** ((note - 69) / 12)
  const rng = hash(note * 5713 + kind * 348)
  let breath = 0
  for (let i = 0; i < out.length; i++) {
    const t = i / sampleRate,
      u = t / length,
      w = tau * frequency * t
    const e =
      (1 - Math.exp(-t * (kind === 1 ? 55 : kind === 4 ? 85 : 535))) *
      Math.exp(-4.42 * u) *
      Math.min(1, (1 - u) * 16)
    const noise = rng() * 2 - 1
    breath = 0.893 * breath + 0.107 * noise
    let value = 0
    switch (kind) {
      case 0:
        value =
          0.814 * Math.sin(w) +
          0.281 * Math.sin(2.008 * w) * Math.exp(-6 * t) +
          0.158 * Math.sin(3.926 * w) * Math.exp(-11 * t) +
          0.074 * Math.sin(6.761 * w) * Math.exp(-21 * t)
        break
      case 1: {
        const a = w + 0.086 * Math.sin(t * 32) * Math.min(1, t * 5)
        value = 0.786 * Math.sin(a) + 0.227 * Math.sin(2 * a) + 0.042 * Math.sin(3 * a) + 0.135 * breath
        break
      }
      case 2: {
        const a = w + 5.73 * (1 - Math.exp(-31 * t))
        value =
          0.861 * Math.sin(a) +
          0.32 * Math.sin(1.47 * a) * Math.exp(-11 * t) +
          0.19 * noise * Math.exp(-66 * t)
        break
      }
      case 3: {
        const a = w + 0.41 * Math.sin(3 * w) * Math.exp(-21 * t)
        value =
          0.8 * Math.sin(a) +
          0.403 * Math.sin(2.002 * a) * Math.exp(-4 * t) +
          0.157 * Math.sin(4 * a) * Math.exp(-17 * t)
        break
      }
      case 4:
        value =
          0.92 * Math.sin(w + 0.35 * Math.sin(w) * Math.exp(-5 * t)) +
          0.354 * Math.sin(w * 2) +
          0.12 * Math.sin(w * 3)
        break
      case 5:
        value =
          0.52 * Math.sin(0.998 * w) +
          0.48 * Math.sin(1.002 * w) +
          0.362 * Math.sin(3.015 * w) * Math.exp(-6 * t) +
          0.13 * Math.sin(w * 6) * Math.exp(-22 * t)
    }
    out[i] = e * amplitudes[kind] * value
  }
  cache.set(key, out)
  return out
}
export const pan = [-0.21, 0.42, 0, -0.45, 0.095, 0.314]
export function waveFile(p: Piece) {
  const step = (30 / p.bpm) * sampleRate
  const samples = Math.ceil(step * barsPerSong * 8 + sampleRate * 1.7)
  const file = new ArrayBuffer(samples * 4 + 44)
  const bytes = new Uint8Array(file),
    view = new DataView(file)
  const left = new Float32Array(samples),
    right = new Float32Array(samples)
  for (let tick = 0; tick < barsPerSong * 8; tick++)
    for (const n of phrase(p, tick)) {
      const offset = Math.round(tick * step),
        clip = pluck(n.kind, n.fret)
      const l = n.power * Math.sqrt((1 - pan[n.kind]) * 0.5),
        r = n.power * Math.sqrt((1 + pan[n.kind]) * 0.5)
      for (let j = 0; j < clip.length; j++) {
        left[offset + j] += clip[j] * l
        right[offset + j] += clip[j] * r
      }
    }
  const put = (o: number, n: number) => view.setUint32(o, n, true)
  bytes.set(ascii('RIFF'), 0)
  put(4, bytes.length - 8)
  bytes.set(ascii('WAVEfmt '), 8)
  put(16, 16)
  view.setUint16(20, 1, true)
  view.setUint16(22, 2, true)
  put(24, sampleRate)
  put(28, sampleRate * 4)
  view.setUint16(32, 4, true)
  view.setUint16(34, 16, true)
  bytes.set(ascii('data'), 36)
  put(40, samples * 4)
  const echo = Math.round(sampleRate * 0.201)
  for (let j = 0; j < samples; j++) {
    if (j > echo) {
      left[j] += right[j - echo] * 0.149
      right[j] += left[j - echo] * 0.149
    }
    const fade = Math.min(1, (samples - j) / 3120)
    view.setInt16(44 + 4 * j, Math.round(Math.tanh(left[j] * 1.88) * 32730 * fade), true)
    view.setInt16(46 + 4 * j, Math.round(Math.tanh(right[j] * 1.88) * 32730 * fade), true)
  }
  return bytes
}
