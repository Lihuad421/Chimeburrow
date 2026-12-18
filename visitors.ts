import * as T from 'three'
import { Clay, pi, turn, tint, sin, cos, plus, polar, porcelain } from './clay.ts'
import type { V3, Paint } from './clay.ts'
import { species, verses } from './catalog.ts'
import { flower } from './botany.ts'
import type { Puppet } from './keeper.ts'

const dark = 0x241831,
  pupil = 0x150e25,
  gold = 0xffc447,
  bright = 0xffeb92
function eyes(cl: Clay, center: V3, spread: number, scale: number, angry = false) {
  for (let d of [-1, 1]) {
    const p = plus(center, d * spread, 0, 0)
    cl.ball(p, [0.084 * scale, 0.104 * scale, 0.039 * scale], pupil, [0, d * 0.27, d * 0.21], 10)
    cl.ball(
      plus(p, 0, 0.002, 0.027 * scale),
      [0.06 * scale, 0.075 * scale, 0.025 * scale],
      0xff9e1e,
      [0, d * 0.19, d * (angry ? 0.52 : 0.08)],
      12,
      bright,
    )
    cl.ball(plus(p, -0.006, 0.027 * scale, 0.056 * scale), 0.023 * scale, 0xfffee1, [0, 0, 0], 8)
    if (angry)
      cl.ball(
        plus(p, 0.016, 0.088 * scale, 0.027),
        [0.144 * scale, 0.038 * scale, 0.034 * scale],
        dark,
        [0, d * 0.21, d * 0.426],
        9,
      )
  }
}
function antenna(cl: Clay, p: V3, d: number, s: number, c: Paint) {
  const b = plus(p, 0.079 * d * s, 0.183 * s, -0.023 * s)
  const e = plus(p, 0.196 * d * s, 0.239 * s, 0.053 * s)
  cl.tube([p, b, e], [0.026 * s, 0.022 * s, 0.009 * s], dark, 6)
  cl.ball(e, 0.046 * s, c, [0, 0, 0], 8, bright)
}
function small(cl: Clay, left: Clay, right: Clay, kind: number, ink: Paint) {
  cl.ball([0, 0.356, 0], [0.367, 0.301, 0.382], 0x543561, [0, 0, 0], 14, ink)
  cl.ball([0, 0.339, 0.219], [0.277, 0.204, 0.201], dark, [0, 0, 0], 12, 0x382046)
  eyes(cl, [0, 0.365, 0.392], 0.113, 0.8)
  for (let i = 0; i < 12; i++) {
    const a = (i * turn) / 12
    const x = cos(a) * 0.252,
      y = 0.356 + sin(a) * 0.182,
      s = 0.08 + 0.057 * sin(i * 7.3)
    cl.tube(
      [
        [x * 0.8, y, -0.046],
        [x, y, 0.052],
        [x + cos(a) * s, y + sin(a) * s, 0.148],
        [x + cos(a) * 0.179, y + sin(a) * 0.131, 0.119],
      ],
      [0.107, 0.126, 0.087, 0.002],
      tint(ink, dark, 0.04 + (i % 4) * 0.047),
      7,
    )
  }
  for (const d of [-1, 1]) {
    antenna(cl, [0.121 * d, 0.57, 0.02], d, 1, ink)
    const side = d === 1 ? right : left
    side.ball([0.203 * d, 0.096, 0.031], [0.103, 0.102, 0.16], dark, [0.17, d * 0.1, 0.01], 8)
    side.ball([0.304 * d, 0.277, 0.133], [0.099, 0.089, 0.096], dark, [0, 0, 0], 7, ink)
  }
  if (kind === 5) {
    cl.lathe(
      [0, 0.02, -0.163],
      [
        [0.107, 0.021],
        [0.214, 0.436],
        [0.615, 0.418],
        [0.775, 0.323],
        [0.951, 0.099],
        [0.986, 0.003],
      ],
      [0x9c284f, 0xe5556a, ink, ink, gold, bright],
      20,
      5,
      0.091,
    )
    for (let i = 0; i < 5; i++) {
      const a = (turn * i) / 5
      cl.ring(polar([0, 0.641, -0.162], a, 0.365), 0.068, 0.015, bright, [pi / 2, 0, -a], 9, 4)
      cl.leaf(
        [0, 0.901, -0.155],
        polar([0, 0.908, -0.154], a, 0.426, 0.118),
        0.115,
        0.128,
        0x185745,
        0x8fcb41,
      )
    }
  }
}
function fox(cl: Clay, left: Clay, right: Clay, c: Paint) {
  cl.ball([0, 0.325, -0.079], [0.242, 0.228, 0.467], dark, [0, 0, 0], 11, c)
  cl.ball([0, 0.465, 0.253], [0.321, 0.269, 0.268], 0xa32e29, [0, 0, 0], 13, c)
  cl.ball([0, 0.411, 0.422], [0.249, 0.175, 0.13], dark)
  cl.ball([0, 0.336, 0.528], [0.12, 0.083, 0.066], 0xffb373)
  cl.ball([0, 0.358, 0.583], 0.046, pupil)
  eyes(cl, [0, 0.45, 0.53], 0.124, 0.723, true)
  for (let d of [-1, 1]) {
    cl.tube(
      [
        [0.175 * d, 0.547, 0.162],
        [0.27 * d, 0.678, 0.092],
        [0.328 * d, 0.879, -0.031],
      ],
      [0.116, 0.107, 0.005],
      [dark, c, bright],
      8,
    )
    cl.leaf([d * 0.178, 0.469, 0.31], [d * 0.458, 0.507, -0.208], 0.126, 0.032, 0xa52e25, gold)
    const leg = d === 1 ? right : left
    for (const f of [-1, 1]) {
      leg.ball(
        [0.123 * d * f, 0.196, 0.247 * f - 0.071],
        [0.095, 0.176, 0.122],
        dark,
        [0.21 * f, 0, 0],
        10,
      )
      cl.ball(
        [0.109 * d * f, 0.246, 0.229 * f - 0.071],
        [0.097, 0.163, 0.116],
        dark,
        [0.146 * f, 0, 0],
        9,
        c,
      )
    }
  }
  cl.tube(
    [
      [0, 0.335, -0.365],
      [0.035, 0.381, -0.587],
      [0.015, 0.535, -0.736],
      [0, 0.733, -0.938],
      [0, 0.758, -1.125],
    ],
    [0.062, 0.129, 0.198, 0.116, 0.003],
    [0xad2937, c, c, bright, bright],
    11,
  )
}
function snail(cl: Clay, left: Clay, right: Clay, c: Paint) {
  cl.ball([0, 0.164, 0.018], [0.354, 0.151, 0.649], 0x195359, [0, 0, 0], 12, c)
  cl.tube(
    [
      [-0.089, 0.332, 0.643],
      [-0.028, 0.291, 0.652],
      [0.043, 0.293, 0.652],
      [0.092, 0.327, 0.641],
    ],
    0.009,
    dark,
    5,
  )
  cl.ball([0, 0.371, 0.431], [0.286, 0.246, 0.229], 0x246066, [0, 0, 0], 12, c)
  for (const d of [-1, 1]) {
    cl.rod([d * 0.133, 0.44, 0.488], [d * 0.21, 0.723, 0.569], 0.061, c, 0.038)
    cl.ball([d * 0.21, 0.723, 0.569], 0.128, dark)
    cl.ball([d * 0.21, 0.742, 0.676], [0.055, 0.064, 0.032], bright)
  }
  cl.ball([0, 0.563, -0.161], [0.456, 0.481, 0.492], 0x493435, [0, 0, 0], 20, 0xc17235)
  cl.ring([0, 0.569, -0.161], 0.487, 0.058, gold, [0, 0, pi / 2], 20)
  for (let d of [-1, 1]) {
    const rim = d > 0 ? right : left
    const path: V3[] = []
    for (let j = 0; j <= 23; j++) {
      const a = (turn * j) / 14,
        r = 0.39 - 0.0149 * j
      path.push([
        d * (0.018 + 0.456 * Math.sqrt(1 - (r / 0.478) ** 2)),
        0.568 + cos(a) * r,
        -0.152 + sin(a) * r,
      ])
    }
    rim.tube(path, 0.038, [gold, gold, gold, ...Array<Paint>(21).fill(0xf3a44b)], 6)
    cl.ball([d * 0.443, 0.573, -0.154], 0.077, c)
    for (let k = 0; k < 8; k++) {
      const a = (k * turn) / 8
      cl.ball([d * 0.171, 0.565 + 0.451 * sin(a), -0.155 + 0.464 * cos(a)], 0.047, bright, [0, 0, 0], 7)
    }
  }
}
function moth(cl: Clay, left: Clay, right: Clay, regent: boolean, ink: Paint, season: number) {
  const gem = verses[season].glint
  const outside = regent ? 0x442b5e : 0x65458e
  cl.ball([0, 0.566, -0.078], [0.224, 0.213, 0.46], dark, [-0.18, 0, 0], 13, outside)
  cl.ball([0, 0.62, 0.201], [0.292, 0.286, 0.236], outside, [0, 0, 0], 14, ink)
  cl.ball([0, 0.611, 0.351], [0.229, 0.18, 0.149], dark)
  eyes(cl, [0, 0.627, 0.464], 0.108, 0.831, regent)
  for (const d of [-1, 1]) {
    antenna(cl, [0.116 * d, 0.785, 0.261], d, 1.05, gold)
    const wing = d === 1 ? right : left,
      flip = d > 0 ? 1 : -1
    // Wing pigment is layered on both faces so the pattern survives the downstroke.
    for (let k = 0; k < 2; k++) {
      const length = k ? 0.377 : 0.521
      const o: V3 = [d * (k ? 0.391 : 0.524), 0, k ? -0.249 : 0.133]
      const angle = -d * (k ? -0.611 : 0.329)
      const rot: V3 = [0.03, angle, 0]
      wing.ball(o, [length, 0.072, 0.238], outside, rot, 13)
      for (let f of [-1, 1]) {
        wing.ball(
          plus(o, 0, 0.023 * f, 0),
          [length * 0.9, 0.067, 0.202],
          ink,
          rot,
          13,
          tint(ink, bright, 0.32),
        )
        const eye = plus(o, 0.133 * d, 0.078 * f, k ? -0.069 : 0.063)
        wing.ball(eye, [0.126, 0.029, 0.122], regent ? gem : 0x773879, rot, 10)
        wing.ball(
          plus(eye, 0, 0.016 * f, 0),
          [0.078, 0.026, 0.072],
          regent ? 0xffdf56 : 0xffbe96,
          rot,
          11,
        )
        wing.ball(plus(eye, 0, 0.037 * f, 0), [0.042, 0.016, 0.04], outside, rot, 9)
      }
      if (regent)
        wing.tube(
          [
            o,
            plus(o, length * flip, 0.018, k ? -0.234 : 0.15),
            plus(o, (length + 0.069) * flip, 0.063, k ? -0.562 : 0.04),
          ],
          [0.095, 0.069, 0.002],
          [gold, gem, outside],
          8,
        )
      if (regent && k === 0) {
        const rim = plus(o, 0.306 * d, 0.05, 0.161)
        if (season === 0) flower(wing, rim, 0.087, 0xffdbc6)
        if (season === 1)
          for (let n = 0; n < 3; n++)
            wing.ball(
              plus(rim, (0.063 - n * 0.094) * d, 0.026, -0.22 + n * 0.104),
              0.026 + n * 0.011,
              bright,
            )
        if (season === 2)
          for (const dz of [-0.044, 0.069])
            wing.tube(
              [rim, plus(rim, 0.19 * d, 0.053, dz), plus(rim, 0.384 * d, 0.083, dz - 0.134)],
              [0.079, 0.049, 0.003],
              [0xe73d2e, 0xff9124, bright],
              7,
            )
        if (season === 3)
          for (const dz of [-0.079, 0.079])
            wing.rod(rim, plus(rim, 0.286 * d, 0.047, dz), 0.094, 0xc9f7ff, 0.002, 5)
      }
    }
    for (let i = 0; i < 3; i++)
      cl.rod(
        [0.101 * d, 0.516, 0.119 - 0.158 * i],
        [0.216 * d, 0.298, 0.19 - 0.148 * i],
        0.025,
        dark,
        0.012,
        5,
      )
  }
  if (regent) {
    cl.ring([0, 0.818, 0.185], 0.231, 0.044, gold)
    for (let i = 0; i < 7; i++) {
      const a = (turn * i) / 7,
        p = polar([0, 0.843, 0.181], a, 0.202)
      const tip = polar(p, a, 0.11, 0.227 + 0.059 * cos(2 * a))
      cl.rod(p, tip, 0.092, 0xe98e19, 0.011)
      if (season === 3) cl.rod(tip, plus(tip, 0, 0.135, 0), 0.071, 0xe6ffff, 0.002, 5)
      else cl.ball(tip, season === 1 ? 0.059 : 0.039, season === 1 ? ink : bright)
    }
    cl.ball([0, 0.894, 0.424], [0.068, 0.09, 0.038], gem)
  }
}
function mender(cl: Clay, left: Clay, right: Clay, c: Paint) {
  cl.ball([0, 0.411, 0], [0.348, 0.381, 0.305], 0x294836, [0, 0, 0], 15, c)
  cl.ball([0, 0.412, 0.166], [0.279, 0.254, 0.199], dark)
  eyes(cl, [0, 0.426, 0.343], 0.114, 0.859)
  cl.lathe(
    [0, 0, 0],
    [
      [0.58, 0.169],
      [0.591, 0.484],
      [0.626, 0.526],
      [0.79, 0.39],
      [0.923, 0.165],
      [1.045, 0.012],
    ],
    [0xffda8b, 0x89ab45, 0xcbed52, 0x239367, 0x2c715b, 0xb7df3b],
    21,
    7,
    0.092,
    0.097,
  )
  for (let i = 0; i < 7; i++) {
    const a = (turn * i) / 7
    flower(cl, polar([0, 0.79, 0], a, 0.354), 0.082, 0xfffcd7)
  }
  for (const d of [-1, 1]) {
    const feet = d === -1 ? left : right
    feet.ball([d * 0.17, 0.117, 0.065], [0.12, 0.118, 0.182], dark, [0, 0, 0], 8)
    cl.ball([d * 0.311, 0.28, 0.091], 0.106, 0x35865a)
  }
  cl.rod([0.323, 0.046, 0.141], [0.482, 0.74, 0.194], 0.032, 0x67242a)
  cl.ball([0.475, 0.711, 0.191], 0.129, 0x6dffbf, [0, 0, 0], 11, bright)
}
function crab(cl: Clay, left: Clay, right: Clay, c: Paint) {
  cl.ball([0, 0.443, 0], [0.536, 0.338, 0.433], 0x3c285b, [0, 0, 0], 14, c)
  cl.ball([0, 0.36, 0.29], [0.318, 0.215, 0.18], dark)
  eyes(cl, [0, 0.394, 0.438], 0.157, 1.14, true)
  for (const d of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const z = (k - 1) * 0.235
      cl.tube(
        [
          [d * 0.356, 0.318, z],
          [d * 0.571, 0.26, z * 1.42],
          [d * 0.613, 0.017, z * 1.58],
        ],
        [0.062, 0.078, 0.027],
        dark,
        7,
      )
    }
    const hand = d === 1 ? right : left
    hand.ball([d * 0.487, 0.453, 0.313], [0.217, 0.222, 0.201], 0x633b79, [0, 0, 0], 10, c)
    for (const s of [-1, 1])
      hand.tube(
        [
          [0.487 * d, 0.46, 0.418],
          [d * 0.488 + s * 0.12, 0.484, 0.506],
          [d * 0.49 + s * 0.079, 0.553, 0.72],
        ],
        [0.116, 0.094, 0.002],
        [c, c, bright],
        9,
      )
    cl.rod([d * 0.334, 0.605, -0.041], [d * 0.461, 0.935, -0.079], 0.154, gold, 0.004)
  }
  for (let k = -1; k <= 1; k++)
    cl.ball(
      [0, 0.743 - k * k * 0.069, -0.09 + k * 0.162],
      [0.258, 0.086, 0.116],
      0x434173,
      [0, 0, 0],
      10,
      c,
    )
}
export class Visitor {
  kind: number
  model = new T.Group()
  constructor(kind: number, season = 0) {
    this.kind = kind
    const c = new Clay(),
      a = new Clay(),
      b = new Clay(),
      ink = species[kind].tone
    switch (kind) {
      case 0:
      case 5:
        small(c, a, b, kind, ink)
        break
      case 1:
        fox(c, a, b, ink)
        break
      case 2:
        snail(c, a, b, ink)
        break
      case 3:
      case 7:
        moth(c, a, b, kind === 7, kind === 7 ? verses[season].ink : ink, season)
        break
      case 4:
        mender(c, a, b, ink)
        break
      case 6:
        crab(c, a, b, ink)
    }
    const mat = porcelain()
    this.model.add(c.bake(mat), a.bake(mat), b.bake(mat))
  }
  spawn(): Puppet {
    const root = this.model.clone(),
      [body, a, b] = root.children,
      k = this.kind
    return {
      root,
      play(t, pulse, phase = 0) {
        const stride = sin(t * (k === 1 ? 17.8 : 11.9) + phase)
        const bob = sin(t * (k === 2 ? 4 : 5.95) + phase)
        root.scale.set(1 + 0.115 * pulse, 1 - 0.2 * pulse, 1 + 0.077 * pulse)
        if (k === 3 || k === 7) {
          body.position.y = 0.138 * bob
          a.position.y = b.position.y = 0.596 + body.position.y
          a.rotation.z = -(0.366 + 0.691 * sin(t * (k === 3 ? 17 : 9.7) + phase))
          b.rotation.z = -a.rotation.z
        } else if (k === 2) {
          body.position.y = 0.011 * bob
        } else {
          body.position.y = 0.048 * Math.abs(stride) + 0.035 * bob
          body.rotation.z = stride * 0.054
          a.rotation.x = stride * (k === 6 ? 0.192 : k === 1 ? 0.195 : 0.307)
          b.rotation.x = -a.rotation.x
          a.position.y = 0.043 + 0.04 * stride
          b.position.y = 0.043 - 0.04 * stride
        }
      },
    }
  }
}
