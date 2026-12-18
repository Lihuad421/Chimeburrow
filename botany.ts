import * as T from 'three'
import { Clay, turn, sin, cos, tint, glow, porcelain, polar, plus } from './clay.ts'
import type { Paint, V3 } from './clay.ts'
import { bell } from './keeper.ts'
import type { Puppet } from './keeper.ts'
import { voices } from './catalog.ts'

const yellow = 0xffc444,
  pearl = 0xfff0c0,
  wood = 0x733623,
  brass = 0xd67821
const jade = 0x23603d,
  blade = 0x9cd856

export function flower(c: Clay, p: V3, r: number, color: Paint) {
  for (let i = 0; i < 5; i++) {
    const a = (turn * i) / 5
    c.ball(polar(p, a, 0.54 * r), [r * 0.36, r * 0.21, r * 0.54], color, [-0.23, a, 0], 6, pearl)
  }
  c.ball(plus(p, 0, r * 0.12, 0), r * 0.4, yellow, [0, 0, 0], 7)
}
function plinth(c: Clay, lv: number, spec: number, ink: Paint) {
  const bark = tint(wood, ink, 0.09)
  c.lathe(
    [0, 0, 0],
    [
      [0, 0.06],
      [0, 0.506],
      [0.065, 0.53],
      [0.12, 0.48],
      [0.39, 0.529],
      [0.44, 0.572],
      [0.51, 0.565],
      [0.53, 0.433],
      [0.5, 0.02],
    ],
    [wood, wood, 0x9c4831, wood, bark, brass, yellow, 0x673321, 0x3c2729],
    24,
    12,
    0.026,
  )
  c.ring([0, 0.12, 0], 0.49, 0.036, lv ? yellow : brass)
  c.ring([0, 0.395, 0], 0.53, 0.02, brass)
  for (let i = 0; i < 12; i++) {
    const a = (turn * i) / 12
    const origin: V3 = [0, 0.14, 0]
    c.rod(
      polar(origin, a, 0.505),
      polar(origin, a, 0.546, 0.23),
      0.012,
      lv > 1 ? yellow : 0x50251d,
      0.019,
      5,
    )
    if (i % 2 === 0)
      c.ball(
        polar([0, 0.256, 0], a + 0.253, 0.544),
        [lv ? 0.057 : 0.032, lv ? 0.086 : 0.041, 0.032],
        lv ? ink : brass,
        [0, a, 0.01],
        7,
        pearl,
      )
  }
  for (let i = 0; i < 10; i++) {
    const a = (turn * i) / 10
    c.leaf(
      polar([0, 0.48, 0], a, 0.2),
      polar([0, 0.48, 0], a, 0.865 + 0.06 * cos(i * 5), i % 2 ? 0.15 : -0.117),
      0.19,
      0.127,
      jade,
      i % 2 ? blade : 0x4baa6d,
      i % 2 === 1,
    )
  }
  if (lv) {
    for (let i = 0; i < lv; i++) {
      const a = 0.37 * i - 0.185 * (lv - 1)
      c.ball(polar([0, 0.243, 0], a, 0.562), 0.061, ink, [0, 0, 0], 8, pearl)
    }
  }
  if (spec) {
    for (let i = 0; i < 5; i++) {
      const a = (i * turn) / 5 + 0.28
      if (spec === 1) flower(c, polar([0, 0.69, 0], a, 0.668), 0.131, ink)
      else {
        const p = polar([0, 0.49, 0], a, 0.633)
        c.lathe(
          p,
          [
            [0.005, 0.03],
            [0.23, 0.105],
            [0.354, 0.004],
          ],
          [brass, ink, pearl],
          5,
        )
      }
    }
  }
  if (lv >= 3) {
    c.ring([0, 0.101, 0], 0.611, 0.04, ink)
    c.ring([0, 0.132, 0], 0.617, 0.013, pearl)
  }
}

function yellowbell(c: Clay, lv: number, spec: number) {
  c.tube(
    [
      [0, 0, 0],
      [-0.18, 0.38, -0.09],
      [-0.225, 0.992, -0.061],
      [-0.12, 1.312, 0.05],
      [0.087, 1.413, 0.083],
      [0.247, 1.351, 0.12],
      [0.287, 1.223, 0.12],
    ],
    [0.109, 0.089, 0.078, 0.071, 0.053, 0.043, 0.031],
    [jade, jade, blade, blade, jade, jade, jade],
    10,
  )
  bell(c, [0.262, 0.797, 0.133], 0.9, true)
  c.ball([0.263, 0.534, 0.126], 0.15, 0xff9511, [0, 0, 0], 13, pearl)
  for (let i = 0; i < 5; i++) {
    const a = (i * turn) / 5
    c.leaf(
      [0.227, 1.147, 0.125],
      polar([0.227, 1.12, 0.125], a, 0.412, -0.148),
      0.158,
      0.11,
      jade,
      blade,
      true,
    )
  }
  c.leaf([-0.16, 0.88, -0.015], [-0.802, 1.128, 0.066], 0.218, 0.066, jade, blade, true)
  c.leaf([-0.154, 1.087, 0.025], [-0.43, 1.611, 0.032], 0.145, 0.071, jade, blade, true)
  if (spec === 1 || lv > 1) {
    c.rod([-0.182, 1, 0], [-0.472, 0.871, 0.153], 0.045, jade)
    bell(c, [-0.495, 0.666, 0.168], 0.41, true, 0xff8746)
  }
}
function panpipes(c: Clay, lv: number, spec: number) {
  for (let i = -1; i <= 1; i++) {
    const top = 1.44 - Math.abs(i) * 0.32 - i * 0.146
    const o: V3 = [i * 0.374, 0, i * i * 0.113]
    const indigo = 0x195281,
      icy = 0x55ddf9
    c.lathe(
      o,
      [
        [0, 0.126],
        [0.07, 0.202],
        [top - 0.17, 0.149],
        [top - 0.087, 0.207],
        [top, 0.187],
        [top, 0.131],
        [top - 0.062, 0.128],
        [top - 0.12, 0.001],
      ],
      [indigo, indigo, icy, icy, pearl, icy, indigo, 0x232442],
      12,
    )
    for (const h of [0.15, 0.473, top - 0.139])
      c.ring(plus(o, 0, h, 0), 0.17, 0.027, lv ? yellow : 0x8ceafc)
    for (let k = 0; k < 2; k++)
      c.ball(plus(o, 0, top - 0.289 - 0.163 * k, 0.161), [0.056, 0.065, 0.03], indigo, [0, 0, 0], 8)
    if (spec === 1)
      c.lathe(
        plus(o, 0, top + 0.093, 0),
        [
          [0, 0.002],
          [0.15, 0.088],
          [0.278, 0.001],
        ],
        [indigo, icy, pearl],
        5,
      )
  }
  c.ring([0, 0.26, 0], 0.464, 0.051, brass)
  for (const d of [-1, 1]) {
    c.leaf([0.199 * d, 0.202, 0], [0.76 * d, 0.792, -0.144], 0.169, 0.012, 0x277bd1, 0x6ee8fc, true)
  }
}
function drum(c: Clay, _lv: number, spec: number) {
  const red = 0xed4928,
    tan = 0xf3bc66
  c.lathe(
    [0, 0, 0],
    [
      [0, 0.321],
      [0.1, 0.394],
      [0.411, 0.28],
      [0.501, 0.648],
      [0.567, 0.678],
      [0.829, 0.637],
      [0.977, 0.574],
      [1.02, 0.412],
      [0.99, 0.031],
    ],
    [0x893d20, tan, pearl, 0xf5cd91, 0xa62421, red, 0xfa5e37, tan, pearl],
    28,
    7,
    0.026,
  )
  c.ring([0, 0.551, 0], 0.647, 0.04, yellow)
  c.ring([0, 1.002, 0], 0.455, 0.046, wood)
  c.ring([0, 1.04, 0], 0.429, 0.026, yellow)
  for (let i = 0; i < 14; i++) {
    const a = (i * turn) / 14
    c.ball(
      polar([0, 0.78, 0], a, 0.642),
      [0.059, 0.097, 0.045],
      i % 2 ? 0xffce7b : pearl,
      [-0.143, a, 0.29],
      8,
    )
    c.rod(
      polar([0, 0.566, 0], a, 0.682),
      polar([0, 0.956, 0], a + ((i % 2 ? -1 : 1) * turn) / 14, 0.61),
      0.015,
      tan,
    )
  }
  for (const d of [-1, 1]) {
    const a: V3 = [0.455 * d, 0.51, 0.555],
      b: V3 = [-0.46 * d, 1.33, 0.219]
    c.rod(a, b, 0.031, wood, 0.055)
    c.ball(b, 0.132, spec === 1 ? 0xff7525 : brass, [0, 0, 0], 13, pearl)
  }
}
function harp(c: Clay) {
  const pink = 0xe95793,
    violet = 0x7c3863
  const knots: V3[] = [
    [-0.414, 0.136, 0],
    [-0.59, 0.467, 0.023],
    [-0.584, 1.347, 0],
    [-0.434, 1.563, 0.066],
    [-0.204, 1.487, 0.034],
    [0.041, 1.236, 0.026],
    [0.214, 1.192, 0],
    [0.42, 1.316, 0.025],
    [0.536, 1.443, 0],
  ]
  c.tube(
    knots,
    [0.134, 0.112, 0.087, 0.121, 0.11, 0.086, 0.079, 0.073, 0.046],
    [violet, pink, pink, yellow, brass, pink, pink, yellow, pearl],
    12,
  )
  c.tube(
    [
      [-0.43, 0.128, 0],
      [-0.18, 0.094, 0.03],
      [0.174, 0.157, 0],
      [0.431, 0.42, 0],
      [0.57, 0.791, 0],
      [0.536, 1.41, 0],
    ],
    [0.123, 0.129, 0.134, 0.133, 0.079, 0.063],
    [violet, pink, pink, brass, yellow, yellow],
    12,
  )
  for (let i = 0; i < 6; i++) {
    const z = i / 5,
      x = -0.395 + 0.794 * z
    const h = 1.377 + 0.1 * cos(z * 5) - 0.12 * z
    c.rod([x, 0.125 + 0.243 * z * z * z, 0.02], [x, h, 0.02], 0.015, i % 2 ? 0xfdf1e0 : yellow)
    c.ball([x, h, 0.02], 0.047, pearl)
  }
  for (const d of [-1, 1]) {
    c.leaf([-0.018, 0.057, 0.013], [0.769 * d, 0.888, -0.157], 0.154, 0.151, 0xc03989, 0xff94bd, true)
    c.leaf([-0.018, 0.028, 0.101], [0.763 * d, 0.41, 0.19], 0.205, 0.111, 0x8d1968, 0xf9858b, true)
  }
  c.ball([0.527, 1.397, 0.026], 0.141, pink, [0, 0, 0], 14, pearl)
  flower(c, [-0.484, 1.485, 0.086], 0.17, pearl)
}
function gourd(c: Clay) {
  c.lathe(
    [0, 0, 0],
    [
      [0, 0.173],
      [0.17, 0.439],
      [0.541, 0.531],
      [0.793, 0.443],
      [0.927, 0.271],
      [1.048, 0.314],
      [1.267, 0.28],
      [1.355, 0.027],
    ],
    [0x665424, 0xab7e1b, 0xe6b429, 0xe9e74c, 0x98cc2f, 0x95cd24, 0xc7ef47, 0x438135],
    32,
    8,
    0.063,
  )
  c.ring([0, 0.909, 0], 0.298, 0.054, brass)
  c.ring([0, 0.158, 0], 0.417, 0.042, wood)
  c.tube(
    [
      [0.003, 1.288, 0],
      [0.011, 1.521, 0],
      [0.16, 1.621, 0.062],
    ],
    [0.079, 0.063, 0.019],
    jade,
    9,
  )
  c.leaf([0.01, 1.486, 0], [-0.597, 1.603, 0.119], 0.223, 0.125, jade, blade, true)
  for (const d of [-1, 1]) {
    const pipe: V3[] = [
      [0.37 * d, 0.387, 0.092],
      [0.548 * d, 0.517, 0.028],
      [0.614 * d, 0.704, 0.019],
      [0.66 * d, 0.94, 0.194],
      [0.72 * d, 1.061, 0.325],
      [0.731 * d, 1.076, 0.34],
      [0.707 * d, 1.038, 0.312],
      [0.671 * d, 0.983, 0.248],
      [0.661 * d, 0.962, 0.226],
    ]
    c.tube(
      pipe,
      [0.142, 0.094, 0.081, 0.146, 0.244, 0.189, 0.16, 0.12, 0.001],
      [wood, brass, yellow, yellow, pearl, wood, 0x382329, 0x382329, wood],
      16,
    )
  }
  for (let i = 0; i < 3; i++) c.ball([0, 0.387 + 0.147 * i, 0.532], 0.054, 0x502525)
}
function duskwire(c: Clay) {
  const amethyst = 0xab60df,
    dark = 0x382451
  for (let i = 0; i < 8; i++) {
    const a = (i * turn) / 8
    c.leaf(
      [0, 0.104, 0],
      polar([0, 0.49, 0], a, 0.764, i % 2 ? 0.6 : 0.244),
      0.21,
      0.023,
      dark,
      amethyst,
      true,
    )
  }
  for (const d of [-1, 1]) {
    c.tube(
      [
        [0, 0.32, 0],
        [d * 0.37, 0.491, 0],
        [d * 0.46, 0.848, 0],
        [d * 0.454, 1.191, 0],
        [d * 0.41, 1.44, 0],
      ],
      [0.142, 0.1, 0.073, 0.078, 0.112],
      [dark, amethyst, yellow, amethyst, pearl],
      10,
    )
    c.ball([d * 0.41, 1.442, 0], 0.121, amethyst, [0, 0, 0], 14, pearl)
    c.rod([d * 0.409, 1.431, 0], [0, 0.491, 0], 0.016, pearl)
    c.rod([d * 0.41, 1.399, 0], [-d * 0.106, 0.47, 0], 0.011, yellow)
  }
  c.lathe(
    [0, 0, 0],
    [
      [0.525, 0.01],
      [0.99, 0.259],
      [1.211, 0.175],
      [1.58, 0.004],
    ],
    [dark, amethyst, 0xc0adff, pearl],
    7,
  )
  c.ring([0, 0.99, 0], 0.276, 0.029, yellow)
}
const tops = [yellowbell, panpipes, drum, harp, gourd, duskwire]

export function instrument(kind: number, level: number, spec: number, f: T.Texture): Puppet {
  const root = new T.Group(),
    body = new Clay(),
    top = new Clay()
  const ink = voices[kind].tone
  plinth(body, level, spec, ink)
  tops[kind](top, level, spec)
  const mat = porcelain()
  const head = top.bake(mat),
    urn = body.bake(mat)
  const n = glow(f, [0, 1.34, 0.23], 1.68, ink, 0.11)
  root.add(urn, head, n)
  return {
    root,
    play(t, k, phase = 0) {
      const a = t * 2.76 + phase
      head.position.y = 0.488 + 0.012 * sin(a) + 0.092 * k
      head.rotation.z = 0.041 * sin(a) + 0.165 * k * cos(phase)
      head.rotation.y = 0.144 * sin(a * 0.56) + 0.147 * k
      const s = 0.925 + 0.047 * level
      head.scale.set(s * (1 + 0.11 * k), s * (1 - 0.151 * k), s * (1 + 0.11 * k))
      n.material.opacity = 0.094 + 0.64 * k + 0.044 * Math.sin(a)
    },
  }
}
