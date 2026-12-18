import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { bar, countBits, dist, shift, has, voices, STEP, LINK, START_HP } from './catalog.ts'
import { Garden, priceFor, wireDistance, joins } from './garden.ts'
import {
  groves,
  Clearing,
  distanceToPaths,
  specialRun,
  utcDay,
  starter,
  workshopRun,
  copyDesign,
  validDesign,
  readDesign,
} from './trails.ts'
import type { Run } from './trails.ts'
import { blank, parseMemory, validBook, remember, settle, stars, medals } from './diary.ts'
import {
  newPiece,
  clonePiece,
  validPiece,
  readPiece,
  fromGarden,
  midi,
  phrase,
  waveFile,
  sampleRate,
} from './score.ts'

const story = (stage = 0, difficulty = 1): Run => ({ mode: 'story', stage, difficulty, seed: 0 })
const step = (g: Garden, ticks: number) => {
  for (let i = 0; i < ticks; i++) {
    g.step()
    g.cues.length = 0
  }
}
function arrange(g: Garden) {
  const order = [0, 1, 2, 0, 3, 1, 2, 5],
    branches = [2, 1, 1, 1, 2, 2]
  while (g.plants.length < g.board.sockets.length) {
    const k = order[g.plants.length % order.length]
    if (!g.plant(g.plants.length, k < g.unlock ? k : 0)) return
  }
  for (const p of g.plants) {
    while (p.level < 3 && priceFor(p) <= g.dew)
      assert.ok(g.improve(p.spot, p.level === 1 ? branches[p.kind] : 0))
  }
}
function finishWave(g: Garden) {
  while (g.phase === 'march' && g.tick < 12000) {
    g.step()
    if (g.fuel >= 1 && g.tick % 10 === 0 && g.guests.length) {
      const first = g.guests.reduce((a, b) => (a.s >= b.s ? a : b))
      const u = g.guests.find((q) => q.kind === 7) || first
      const nearby = g.guests.filter((q) => dist(q.pos, u.pos) < 2.6)
      if (nearby.length >= 3 || g.board.trails[u.door].total - u.s < 5 || u.kind === 7) g.lantern(u.pos)
      else if (g.fuel >= 1.68) g.encore()
    }
    g.cues.length = 0
  }
  assert.notEqual(g.phase, 'march', 'Wave did not terminate')
}
function gift(g: Garden) {
  const order = [0, 2, 9, 1, 8, 3, 4, 5, 11, 10, 6, 7]
  if (g.hp < 9) order.unshift(4)
  const choice = order.find((k) => g.rewards.includes(k))
  assert.ok(choice !== undefined && g.choose(choice))
}
function conduct(run: Run, limit = 9) {
  const g = new Garden(run)
  while (g.phase === 'plan' && g.wave < limit) {
    arrange(g)
    assert.ok(g.launch())
    finishWave(g)
    if (g.phase === 'choose') gift(g)
  }
  return g
}

test('All 65,536 pairs of rhythms count ordered answers, including across the bar line', () => {
  assert.equal(joins(bar(8), bar(1)), 1)
  for (let a = 0; a < 256; a++) {
    assert.equal(shift(shift(a), -1), a)
    for (let b = 0; b < 256; b++) {
      let n = 0
      for (let j = 0; j < 8; j++) {
        if (has(a, j) && has(b, j + 1)) n++
        if (has(b, j) && has(a, j + 1)) n++
      }
      assert.equal(joins(a, b), n)
    }
  }
})
test('A duet reaches only its segment, including either endpoint and a coincident pair', () => {
  assert.equal(wireDistance([1, 1], [0, 0], [2, 0]), 1)
  assert.equal(wireDistance([5, 4], [0, 0], [2, 0]), 5)
  assert.equal(wireDistance([-3, 0], [0, 0], [2, 0]), 3)
  assert.equal(wireDistance([3, 4], [0, 0], [0, 0]), 5)
})
test('Twelve hand-authored trails keep sockets off the path and routes meet at home', () => {
  assert.equal(groves.length, 12)
  assert.equal(groves.filter((r) => r.fork).length, 6)
  for (let i = 0; i < groves.length; i++) {
    const b = new Clearing(story(i))
    assert.ok(b.sockets.length >= 10)
    for (const r of b.trails) {
      assert.deepEqual(r.on(-1), r.points[0])
      assert.deepEqual(r.on(r.total + 0.01), b.home)
      for (let s = 0; s < r.total - 0.2; s += 0.2) {
        assert.ok(dist(r.on(s), r.on(s + 0.2)) <= 0.2001)
        assert.ok(Number.isFinite(r.angle(s)))
      }
    }
    for (const p of b.sockets) {
      assert.ok(distanceToPaths(b.trails, p) >= 1.45)
      const gap = Math.min(...b.sockets.filter((q) => p !== q).map((q) => dist(p, q)))
      assert.ok(gap > 2.47 && gap <= LINK)
    }
  }
})
test('UTC daily and a numeric code reproduce the same board and seven waves', () => {
  const seed = utcDay(new Date('2026-01-01T00:05:00+08:00'))
  assert.equal(seed, 20251231)
  for (const n of [0, 17, 482891, seed, 99999999]) {
    const a = new Garden(specialRun(n, true)),
      b = new Garden(specialRun(n, false))
    assert.deepEqual(a.board, b.board)
    assert.equal(a.board.goal, 7)
    for (let j = 0; j < 7; j++) {
      a.wave = b.wave = j
      assert.deepEqual(a.program(), b.program())
      assert.deepEqual(a.rewards, b.rewards)
      assert.equal(
        a.program().some((x) => x.kind === 7),
        j === 6,
      )
    }
  }
})
test('Buy, rotate, move, swap, branch and refund never create dew', () => {
  for (let kind = 0; kind < 6; kind++)
    for (const branch of [1, 2]) {
      const g = new Garden(story(4))
      g.dew = 1000
      assert.equal(g.plant(683, kind), false)
      assert.equal(g.plant(0, kind), true)
      assert.equal(g.plant(0, kind), false)
      assert.equal(g.plant(1, 1), true)
      assert.ok(g.move(1, 0))
      const p = g.on(1)!
      assert.equal(p.kind, kind)
      assert.ok(g.move(1, 4))
      assert.equal(g.focus(4), kind !== 4)
      assert.equal(g.tune(4, 255), false)
      assert.equal(g.tune(4, NaN), false)
      assert.equal(g.tune(4, shift(p.mask)), true)
      assert.ok(g.improve(4))
      assert.equal(g.improve(4), false)
      assert.equal(g.improve(4, 3), false)
      assert.ok(g.improve(4, branch))
      assert.ok(g.improve(4))
      assert.equal(g.improve(4), false)
      assert.equal(p.path, branch)
      assert.equal(countBits(p.mask), countBits(voices[kind].score))
      assert.ok(g.sell(0) && g.sell(4))
      assert.equal(g.dew, 1000)
    }
})
test('Planning is locked at night, and a Honeybass cannot start a wave alone or farm without a cap', () => {
  const g = new Garden(story(4))
  assert.ok(g.plant(0, 4))
  assert.equal(g.launch(), false)
  assert.ok(g.plant(1, 0))
  assert.ok(g.launch())
  assert.equal(g.sell(0), false)
  assert.equal(g.move(0, 2), false)
  assert.equal(g.tune(1, shift(g.on(1)!.mask)), false)
  assert.equal(g.improve(1), false)
  assert.throws(() => g.checkpoint())
  g.arrival = [{ kind: 0, tick: STEP * 60, door: 0 }]
  step(g, STEP * 58)
  assert.equal(g.stats.banks, 16)
  assert.equal(g.phase, 'march')
})
test('One lamp, shared cooldown and an encore consume exactly the visible cost', () => {
  const g = new Garden(story())
  arrange(g)
  g.launch()
  g.step()
  g.fuel = 2
  assert.equal(g.lantern([NaN, 0]), false)
  assert.equal(g.lantern([99, 0]), false)
  assert.equal(g.fuel, 2)
  assert.ok(g.lantern(g.guests[0].pos))
  assert.equal(g.fuel, 1)
  assert.equal(g.countDown, 2 * STEP)
  g.fuel = 2
  assert.equal(g.encore(), false)
  step(g, 2 * STEP)
  assert.ok(g.encore())
  assert.equal(g.fuel, 0.5)
  assert.equal(g.stats.echoes, 1)
  assert.equal(g.stats.lanterns, 1)
})
/** An isolated regent enters from the far end of an empty path. */
function court(season: number) {
  const g = new Garden(story(3 * season))
  g.board.sockets = [
    [7, 4],
    [7, 1],
  ]
  g.plant(0, 0)
  g.plant(1, 1)
  g.launch()
  g.arrival = [{ kind: 7, tick: 0, door: 0 }]
  step(g, 4 * g.board.tempo)
  assert.equal(g.chanter?.chant, 8 * g.board.tempo)
  return g
}
test('Four eight-step chants apply different effects and expire on time', () => {
  const spring = court(0),
    boss = spring.chanter!
  boss.hp = 0.5 * boss.full
  step(spring, 8 * spring.board.tempo)
  assert.ok(Math.abs(boss.hp - 0.62 * boss.full) < 0.001)
  const summer = court(1)
  step(summer, 8 * summer.board.tempo)
  assert.equal(summer.guests.filter((g) => g.kind === 1).length, 2)
  const fall = court(2)
  step(fall, 8 * fall.board.tempo)
  assert.equal(fall.haste, 16 * fall.board.tempo)
  step(fall, 16 * fall.board.tempo)
  assert.equal(fall.haste, 0)
  const winter = court(3)
  step(winter, 8 * winter.board.tempo)
  assert.equal(winter.frozen.size, 2)
  const before = winter.stats.duets
  step(winter, 8 * winter.board.tempo - 1)
  assert.equal(winter.stats.duets, before)
  step(winter, 1)
  assert.equal(winter.frozen.size, 0)
})
test('Both lantern strikes and three physical wire hits break a chant', () => {
  const g = court(1)
  g.fuel = 1
  assert.ok(g.lantern(g.chanter!.pos))
  assert.equal(g.stats.counters, 1)
  assert.equal(g.chanter, undefined)
  step(g, 8 * g.board.tempo)
  assert.equal(g.guests.length, 1)
  const w = new Garden(story(9))
  const [x, y] = w.board.trails[0].on(1.5)
  w.board.sockets = [
    [x, y - 1.5],
    [x, y + 1.5],
  ]
  assert.ok(w.plant(0, 0) && w.plant(1, 0))
  assert.equal(joins(...(w.plants.map((p) => p.mask) as [number, number])), 8)
  w.launch()
  w.arrival = [{ kind: 7, tick: 0, door: 0 }]
  step(w, 12 * w.board.tempo)
  assert.equal(w.stats.counters, 1)
  assert.equal(w.stats.lanterns, 0)
  assert.equal(w.frozen.size, 0)
})

test('Interrupted intermissions restore the same next wave, regardless of rendering cadence', () => {
  const run = story(0)
  const live = new Garden(run)
  arrange(live)
  live.launch()
  finishWave(live)
  const m = blank()
  remember(m, live)
  const slot = parseMemory(JSON.stringify(m)).saved.story!
  assert.ok(validBook(slot))
  assert.equal(slot.phase, 'choose')
  const restored = new Garden(slot.run, slot)
  assert.deepEqual(restored.rewards, live.rewards)
  for (const g of [live, restored]) {
    gift(g)
    arrange(g)
    g.launch()
  }
  while (live.phase === 'march') step(live, 1)
  while (restored.phase === 'march') step(restored, 11)
  assert.deepEqual(restored.checkpoint(), live.checkpoint())
  assert.equal(restored.score, live.score)
})
test('Isolate a broken slot without changing settings, a score or the other three slots', () => {
  const mem = blank()
  for (const run of [
    story(),
    specialRun(62816, false),
    specialRun(20260214, true),
    { ...story(9), mode: 'endless' as const },
  ]) {
    const g = new Garden(run)
    arrange(g)
    remember(mem, g)
  }
  mem.lang = 1
  mem.music = 0.34
  const good = JSON.stringify(mem)
  assert.deepEqual(parseMemory(good), mem)
  const b = mem.saved.story!
  const p = b.plants[0]
  for (const suspect of [
    { ...b, wave: 342 },
    { ...b, fuel: 8 },
    { ...b, hp: -1 },
    { ...b, plants: [p, p] },
    { ...b, phase: 'march' },
    { ...b, phase: 'choose' },
    { ...b, stats: {} },
    { ...b, plants: [{ ...p, mask: 0 }] },
    { ...b, plants: [{ ...p, spot: 301 }] },
    { ...b, plants: [{ ...p, level: 2, path: 0 }] },
    { ...b, perks: [10, 10] },
    { ...b, run: { ...b.run, stage: 100 } },
  ]) {
    const copy = parseMemory(JSON.stringify({ ...mem, saved: { ...mem.saved, story: suspect } }))
    assert.equal(copy.saved.story, undefined)
    assert.equal(copy.music, 0.34)
    assert.equal(copy.lang, 1)
    assert.deepEqual(copy.score, mem.score)
    assert.equal(Object.keys(copy.saved).length, 3)
  }
  for (const malformed of ['{', 'null', '0', 'null'.repeat(50000)])
    assert.deepEqual(parseMemory(malformed), blank())
})
test('The twelve Keeper routes are winnable through the normal economy without leaking a heart', () => {
  const m = blank()
  for (let stage = 0; stage < 12; stage++) {
    const g = conduct(story(stage))
    assert.equal(g.phase, 'won', 'Grove ' + stage)
    assert.equal(g.wave, groves[stage].goal)
    assert.equal(g.hp, START_HP)
    assert.equal(g.stars, 3)
    settle(m, g)
  }
  assert.equal(stars(m), 36)
  assert.equal(m.heard, 255)
  assert.ok(medals.at(-1)!.check(m))
  assert.equal(m.clears, 12)
  assert.ok(validPiece(m.last))
})
test('Daily records roll forward, never backward. Endless adds a regent every four waves', () => {
  const m = blank()
  const d = conduct(specialRun(20251231, true))
  assert.equal(d.phase, 'won')
  settle(m, d)
  const record = m.daily
  assert.equal(record, d.score)
  const earlier = conduct(specialRun(20251230, true))
  settle(m, earlier)
  assert.equal(m.daily, record)
  assert.equal(m.day, 20251231)
  assert.equal(stars(m), 0)
  const endless = { ...story(0, 0), mode: 'endless' as const }
  const preview = new Garden(endless)
  for (let j = 0; j < 11; j++) {
    preview.wave = j
    assert.equal(
      preview.program().some((q) => q.kind === 7),
      j % 4 === 3,
    )
  }
  const night = conduct(endless, 32)
  assert.equal(night.phase, 'lost')
  assert.ok(night.wave >= 10)
  settle(m, night)
  assert.equal(m.endless, night.wave)
  assert.equal(night.stars, 0)
})
test('Instrument layers merge without aliasing bars and imported scores are bounded', () => {
  const g = new Garden(story())
  g.plant(0, 0)
  g.plant(1, 0)
  const p = fromGarden(g.plants, g.board.tempo, 0)
  assert.equal(p.rows[0][0], 255)
  p.rows[1][0] = 3
  assert.equal(p.rows[0][0], 255)
  assert.deepEqual(readPiece(JSON.stringify({ ...p, unknown: 13 })), p)
  for (const invalid of [
    { ...p, bpm: 59 },
    { ...p, key: -1 },
    { ...p, version: 9 },
    { ...p, rows: [] },
    null,
    'bad',
  ]) {
    assert.throws(() => readPiece(JSON.stringify(invalid)))
  }
  const bad = clonePiece(p)
  bad.rows[4][0] = 256
  assert.throws(() => readPiece(JSON.stringify(bad)))
  assert.throws(() => readPiece(' '.repeat(1901) + JSON.stringify(p)))
})
test('MIDI uses seven synchronous chunks, correct track lengths, pitches and matching note-offs', () => {
  const p = newPiece(),
    bytes = Buffer.from(midi(p))
  assert.equal(bytes.toString('ascii', 0, 4), 'MThd')
  assert.equal(bytes.readUInt32BE(4), 6)
  assert.equal(bytes.readUInt16BE(8), 1)
  assert.equal(bytes.readUInt16BE(10), 7)
  const q = bytes.readUInt16BE(12)
  let r = 14,
    played = 0
  const readTime = () => {
    let n = 0,
      b = 0
    do {
      assert.ok(r < bytes.length)
      b = bytes[r++]
      n = n * 128 + (b & 127)
    } while (b & 128)
    return n
  }
  for (let track = 0; track < 7; track++) {
    assert.equal(bytes.toString('ascii', r, r + 4), 'MTrk')
    const end = r + 8 + bytes.readUInt32BE(r + 4)
    r += 8
    let time = 0,
      active = -1,
      foundEnd = false
    while (r < end) {
      time += readTime()
      const code = bytes[r++]
      if (code === 255) {
        const type = bytes[r++],
          len = readTime()
        if (type === 0x51) assert.equal(bytes.readUIntBE(r, 3), Math.round(60_000_000 / p.bpm))
        if (type === 0x2f) {
          assert.equal(len, 0)
          foundEnd = true
        }
        r += len
      } else if ((code & 240) === 192) {
        assert.equal(bytes[r++], voices[track - 1].mid)
      } else {
        assert.equal(code & 15, track - 1)
        const key = bytes[r++],
          v = bytes[r++]
        if ((code & 240) === 144) {
          const note = phrase(p, (time * 2) / q).find((n) => n.kind === track - 1)!
          assert.ok(v > 0 && v < 128)
          assert.equal(key, note.fret)
          assert.equal(active, -1)
          active = key
          played++
        } else {
          assert.equal(code & 240, 128)
          assert.equal(key, active)
          active = -1
        }
      }
    }
    assert.equal(active, -1)
    assert.equal(r, end)
    assert.equal(foundEnd, true)
    assert.equal(time, q * 32)
  }
  assert.equal(r, bytes.length)
  assert.equal(
    played,
    p.rows.flat().reduce((a, x) => a + countBits(x), 0),
  )
})
test('Stereo PCM has a valid RIFF envelope, fades to zero and is deterministic', () => {
  const p = newPiece(),
    wav = Buffer.from(waveFile(p))
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF')
  assert.equal(wav.toString('ascii', 8, 16), 'WAVEfmt ')
  assert.equal(wav.readUInt32LE(4), wav.length - 8)
  assert.equal(wav.readUInt16LE(22), 2)
  assert.equal(wav.readUInt32LE(24), sampleRate)
  assert.equal(wav.readUInt16LE(34), 16)
  assert.equal(wav.readUInt32LE(40), wav.length - 44)
  assert.equal(wav.length, 44 + 4 * Math.ceil((30 / p.bpm) * sampleRate * 64 + sampleRate * 1.7))
  let peak = 0,
    width = 0
  for (let i = 44; i < wav.length; i += 4) {
    const l = wav.readInt16LE(i),
      r = wav.readInt16LE(i + 2)
    peak = Math.max(peak, Math.abs(l), Math.abs(r))
    width += Math.abs(l - r)
  }
  assert.ok(peak > 15000 && peak < 32767 && width > 1000000)
  assert.equal(wav.readInt32LE(wav.length - 4), 0)
  assert.equal(wav.compare(waveFile(p)), 0)
})

test('A custom map round trip preserves world positions, roster, weather and the separate save', () => {
  const d = starter()
  assert.ok(validDesign(d))
  const run = workshopRun(d),
    g = new Garden(run)
  const parsed = readDesign(JSON.stringify({ ...d, name: 'ignored' }))
  assert.deepEqual(parsed, d)
  d.knots[3][1] += 1
  assert.notDeepEqual(run.design, d)
  const b = new Garden(workshopRun(parsed))
  assert.deepEqual(g.board, b.board)
  assert.deepEqual(g.program(), b.program())
  assert.equal(g.board.goal, 6)
  const keeper = blank()
  arrange(g)
  remember(keeper, g)
  keeper.design = d
  const mem = parseMemory(JSON.stringify(keeper))
  assert.deepEqual(mem.saved.workshop?.run, run)
  assert.deepEqual(mem.design, d)
  const night = conduct(run)
  assert.equal(night.phase, 'won')
  settle(keeper, night)
  assert.equal(stars(keeper), 0)
  assert.equal(keeper.saved.workshop, undefined)
})
test('Map files cannot put a post on top of another, shift a gateway off the island or inject raw fields', () => {
  const d = starter()
  const duplicate = copyDesign(d)
  duplicate.knots[2] = duplicate.knots[5]
  const broken = copyDesign(d)
  broken.knots[0][0] = -22
  const tight = copyDesign(d)
  tight.knots[1][0] = -8.79
  for (const x of [
    duplicate,
    broken,
    tight,
    {},
    null,
    42,
    { ...d, knots: [] },
    { ...d, sky: 8 },
    { ...d, tempo: 0 },
    { ...d, season: 'winter' },
    { ...d, knots: d.knots.concat(d.knots) },
  ]) {
    assert.throws(() => readDesign(JSON.stringify(x)))
  }
  assert.throws(() => readDesign(' '.repeat(916) + JSON.stringify(d)))
  assert.deepEqual(readDesign(JSON.stringify({ ...d, nested: { tag: 'discard' } })), d)
})

test('Both example files open, and the Snowknot challenge can be beaten', () => {
  const open = (name: string) => readFileSync(new URL(name, import.meta.url), 'utf8')
  const d = readDesign(open('snowknot.grove'))
  assert.equal(conduct(workshopRun(d)).phase, 'won')
  assert.equal(readPiece(open('dawn.dew')).bpm, 109)
})
