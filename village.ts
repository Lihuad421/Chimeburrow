import { Clay, pi, turn, sin, cos, tint, plus, polar } from './clay.ts'
import type { V3, Paint } from './clay.ts'
import { bell } from './keeper.ts'
import { flower } from './botany.ts'
import type { P } from './catalog.ts'

export interface Palette {
  leaf: Paint[]
  moss: Paint[]
  grass: string[]
  path: string[]
  stone: string[]
  roof: Paint
  water: Paint[]
  fog: Paint
  sky: Paint
  rim: Paint
  scatter: Paint[]
  tall: Paint
}
export const seasonsPaint: Palette[] = [
  {
    leaf: [0x285342, 0x488940, 0x7ca63a, 0x99bd4e],
    moss: [0x264f39, 0x416c43, 0x8bb944],
    grass: ['#69a244', '#8ebe52', '#3e833f', '#c0d24d'],
    path: ['#96592f', '#d29446', '#e8bc76', '#ffe59e'],
    stone: ['#638781', '#697b71', '#617471', '#9ca68d'],
    roof: 0xe74d2b,
    water: [0x104d53, 0x168886, 0x52d6b9],
    fog: 0x487e78,
    sky: 0xfff9d2,
    rim: 0xffc46b,
    scatter: [0xffe995, 0xe96279, 0xece4ff, 0xff9934],
    tall: 0x255952,
  },
  {
    leaf: [0x135651, 0x189b79, 0x55ad5b, 0xb5d253],
    moss: [0x16534d, 0x1f7f63, 0x7aa641],
    grass: ['#47a574', '#7bc976', '#247d5e', '#aed555'],
    path: ['#88432d', '#c58145', '#e4ac69', '#ffe0a3'],
    stone: ['#637281', '#547780', '#547778', '#719c98'],
    roof: 0xed7345,
    water: [0x123957, 0x137993, 0x68efd9],
    fog: 0x319996,
    sky: 0xebfff9,
    rim: 0xffcf80,
    scatter: [0xff7d9d, 0xffdae8, 0xfaac5e, 0xe7abfc],
    tall: 0x12676b,
  },
  {
    leaf: [0x943421, 0xd55920, 0xe0831f, 0xfdb634],
    moss: [0x483523, 0x865125, 0xc99532],
    grass: ['#be802e', '#e1aa45', '#896036', '#eeb63c'],
    path: ['#763f35', '#ae5c36', '#d69061', '#fed295'],
    stone: ['#715b54', '#856851', '#816656', '#a89b77'],
    roof: 0x468371,
    water: [0x233653, 0x26657b, 0x62cab5],
    fog: 0x864740,
    sky: 0xffebc6,
    rim: 0xffaf50,
    scatter: [0xc53522, 0xffc849, 0xff8023, 0xfff2aa],
    tall: 0x83452a,
  },
  {
    leaf: [0x34536e, 0x488894, 0x77b1bb, 0xebfcff],
    moss: [0x365574, 0x51809d, 0x94b9cc],
    grass: ['#a3c6d7', '#e0edf2', '#80b3cd', '#bddeed'],
    path: ['#704f49', '#9e6655', '#bc9685', '#ffd2ad'],
    stone: ['#58667e', '#596681', '#678596', '#7093b8'],
    roof: 0x933d42,
    water: [0x16264c, 0x2a5791, 0x80d7ed],
    fog: 0x456581,
    sky: 0xfffbf3,
    rim: 0xffca95,
    scatter: [0x9b83e4, 0xe15c55, 0xe9feff, 0x78a7f6],
    tall: 0x245073,
  },
]
const timber = 0x774026,
  bark = 0x522e24,
  gold = 0xf3a427,
  sun = 0xffde6c,
  cream = 0xffe5b2
export function cottage(pal: Palette, season: number, main = true) {
  const c = new Clay()
  const roof = pal.roof
  c.lathe(
    [0, 0, 0],
    [
      [0, 0.01],
      [0, 1.15],
      [0.14, 1.19],
      [0.32, 0.964],
      [1.47, 0.892],
      [1.74, 1.072],
      [1.92, 0.945],
      [1.92, 0.001],
    ],
    [bark, bark, timber, 0xb9763f, 0xffcb79, 0xb76b30, timber, timber],
    40,
    10,
    0.048,
  )
  for (let i = 0; i < 14; i++) {
    const a = (i * turn) / 14
    const p: V3 = [0, 0.065, 0]
    c.tube(
      [
        polar(p, a, 1.19),
        polar(p, a, 0.946, 0.252),
        polar(p, a, 0.906, 0.676),
        polar(p, a, 0.975, 1.614),
      ],
      [0.14, 0.089, 0.063, 0.121],
      [bark, timber, timber, bark],
      8,
    )
    if (i % 2 === 0 && i !== 0) {
      const q = polar([0, 0.914, 0], a, 0.937)
      c.ball(q, [0.365, 0.369, 0.13], bark, [0, a, 0], 14)
      c.ball(polar(q, a, 0.075), [0.276, 0.281, 0.109], sun, [0, a, 0], 16, 0xffb430)
      c.ring(polar(q, a, 0.134), 0.282, 0.034, 0xf1a431, [pi / 2, 0, -a], 20)
      c.rod(polar(q, a, 0.178, -0.257), polar(q, a, 0.178, 0.266), 0.029, timber)
      c.rod(
        polar(polar(q, a, 0.168), a + pi / 2, 0.284),
        polar(polar(q, a, 0.168), a - pi / 2, 0.284),
        0.027,
        timber,
      )
    }
  }
  for (let i = -3; i <= 3; i++) {
    const x = 0.148 * i,
      y = 0.783 + Math.cos(x * 2.9) * 0.38
    c.box([x, y * 0.5, 1.036], [0.142, y, 0.146], i % 2 ? 0x803a22 : 0x993722)
  }
  c.rod([-0.52, 0.033, 1.021], [-0.52, 0.706, 1.021], 0.096, bark)
  c.rod([0.52, 0.033, 1.021], [0.52, 0.706, 1.021], 0.096, bark)
  c.tube(
    Array.from({ length: 16 }, (_, i) => [
      0.52 * cos((i * pi) / 15),
      0.706 + 0.522 * sin((i * pi) / 15),
      1.021,
    ]),
    0.096,
    bark,
  )
  c.ball([0.282, 0.48, 1.166], 0.081, gold)
  c.ball([0, 0.834, 1.109], [0.19, 0.19, 0.042], sun)
  c.ring([0, 0.834, 1.138], 0.176, 0.038, gold, [pi / 2, 0, 0])
  for (let i = 0; i < 3; i++)
    c.box(
      [0, 0.069 + i * 0.068, 1.44 - i * 0.187],
      [1.18 - i * 0.113, 0.123, 0.32],
      i % 2 ? 0xb4835c : 0xd5975e,
    )
  // Pleated gills are visible below the rolled, scalloped edge of the cap.
  c.lathe(
    [0, 0, 0],
    [
      [1.639, 0.081],
      [1.675, 1.169],
      [1.77, 1.525],
      [1.92, 1.598],
      [2.15, 1.39],
      [2.46, 1.016],
      [2.548, 0.743],
      [2.663, 0.52],
      [2.78, 0.011],
    ],
    [timber, cream, 0xffd190, bark, roof, roof, tint(roof, 0xffb947, 0.36), roof, roof],
    48,
    8,
    0.041,
    0.038,
  )
  c.lathe(
    [0, 0, 0],
    [
      [1.833, 1.576],
      [1.912, 1.642],
      [1.971, 1.611],
      [2.236, 1.352],
      [2.582, 0.907],
      [2.808, 0.356],
      [2.867, 0.014],
    ],
    [bark, tint(roof, bark, 0.43), roof, roof, roof, tint(roof, 0xffb74e, 0.28), roof],
    48,
    8,
    0.042,
    0.038,
  )
  for (let i = 0; i < 24; i++) {
    const a = (i * turn) / 24,
      h = sin(a * 8) * 0.061
    c.rod(polar([0, 1.584, 0], a, 0.955), polar([0, 1.786 + h, 0], a, 1.54), 0.039, 0x945022, 0.032)
    if (i % 2 === 1) {
      const pos = polar([0, 2.141 + h * 0.63, 0], a, 1.464 + sin(a * 8) * 0.063)
      c.ball(pos, [0.145 + 0.048 * cos(i), 0.131, 0.045], 0xffdf9c, [-0.766, a, 0], 11, cream)
    }
    if (i % 3 === 0)
      c.ball(
        polar([0, 2.529 + h * 0.5, 0], a + 0.25, 0.977),
        [0.081, 0.104, 0.055],
        cream,
        [-0.744, a + 0.25, 0],
        9,
      )
    if (i % 2 === 0) {
      const p = polar([0, 1.767 + h, 0], a, 1.532)
      c.rod(p, plus(p, 0, -0.113, 0), 0.017, timber)
      c.ball(plus(p, 0, -0.161, 0), 0.073, sun, [0, 0, 0], 8)
    }
  }
  if (season === 3)
    c.lathe(
      [0, 0, 0],
      [
        [2.318, 1.327],
        [2.431, 1.226],
        [2.688, 0.88],
        [2.923, 0.237],
        [2.96, 0.011],
      ],
      [0xb2d9ed, 0xe9fcff, 0xffffff, 0xffffff, 0xc1eafa],
      48,
      8,
      0.042,
      0.079,
    )
  if (main) {
    c.lathe(
      [0, 2.722, 0],
      [
        [0, 0.472],
        [0.123, 0.563],
        [0.175, 0.533],
        [0.176, 0.004],
      ],
      [timber, timber, gold, 0xe7aa50],
      16,
    )
    for (const d of [-1, 1])
      for (const s of [-1, 1]) {
        const q: V3 = [0.333 * d, 2.81, 0.273 * s]
        c.rod(q, plus(q, 0, 0.971, 0), 0.073, timber, 0.057)
      }
    bell(c, [0, 3.262, 0], 0.773, false, gold)
    c.lathe(
      [0, 3.736, 0],
      [
        [0, 0.014],
        [0, 0.716],
        [0.109, 0.697],
        [0.372, 0.342],
        [0.636, 0.033],
      ],
      [bark, timber, roof, roof, gold],
      8,
    )
    c.ball([0, 4.392, 0], 0.121, sun)
  } else {
    c.rod([0.53, 2.3, -0.291], [0.612, 3.137, -0.291], 0.132, timber, 0.179)
    c.ring([0.608, 3.106, -0.291], 0.18, 0.042, bark)
  }
  for (let i = 0; i < 11; i++) {
    const a = i * 2.224 + 0.6
    if (cos(a) > 0.744) continue
    const p = polar([0, 0.124, 0], a, 1.136)
    c.ball(p, [0.291, 0.203, 0.31], pal.moss[0], [0, 0, 0], 8, pal.leaf[2])
    if (i % 2) flower(c, plus(p, 0, 0.206, 0), 0.165, pal.scatter[i % 4])
  }
  return c
}

export function gateArch(pal: Palette) {
  const c = new Clay()
  const path: V3[] = []
  for (let i = 0; i <= 18; i++) {
    const a = (pi * i) / 18
    path.push([1.018 * cos(a), 0.29 + 1.547 * sin(a), 0.06 * sin(4 * a)])
  }
  c.tube(path, 0.235, [...path.map((_, i) => (i % 2 ? bark : timber))], 11)
  for (let d of [-1, 1]) {
    c.ball([d, 0.176, 0], [0.385, 0.42, 0.453], pal.stone[0], [0, 0, 0], 8)
    for (let i = 0; i < 3; i++)
      c.ball(
        [d * (1.137 - i * 0.027), 0.48 + 0.398 * i, -0.07],
        [0.235, 0.321, 0.335],
        pal.moss[0],
        [0, d, 0],
        9,
        pal.leaf[2],
      )
  }
  for (let i = 0; i < 7; i++) {
    const p = path[6 + i]
    c.ball(p, [0.227, 0.316, 0.311], pal.leaf[0], [0, i, 0], 7, pal.leaf[(i % 3) + 1])
  }
  bell(c, [0, 1.57, 0.252], 0.448)
  return c
}
export function evergreen(c: Clay, p: V3, h: number, pal: Palette, snow: boolean, rng: () => number) {
  const trunk = plus(p, 0.091 * h, 0.91 * h, 0)
  c.rod(p, trunk, h * 0.086, timber, h * 0.022)
  for (let j = 0; j < 4; j++) {
    const height = h * (0.241 + 0.167 * j)
    const r = h * (0.273 - 0.037 * j)
    const q = plus(p, 0.04 * j, height, 0),
      ink = j > 1 ? pal.leaf[1] : pal.tall
    c.lathe(
      q,
      [
        [0, r * 0.1],
        [0.067 * r, r],
        [r * 0.46, r * 0.726],
        [r * 1.531, r * 0.134],
        [r * 1.843, 0.002],
      ],
      [pal.leaf[0], ink, ink, pal.leaf[Math.min(3, j + 1)], pal.leaf[2]],
      14,
      7,
      0.143,
      0.064,
    )
    if (snow) {
      c.lathe(
        q,
        [
          [r * 0.281, r * 0.351],
          [r * 0.354, r * 0.938],
          [r * 1.076, r * 0.476],
          [r * 1.54, r * 0.241],
          [r * 1.928, 0.004],
        ],
        [0x5d99b7, 0x99c5e6, 0xe9f7ff, 0xf2faff, 0xffffff],
        14,
        7,
        0.099,
        0.103,
      )
    }
  }
  if (rng() > 0.54) flower(c, plus(trunk, 0, -h * 0.25, h * 0.207), h * 0.043, pal.scatter[2])
}
export function crown(c: Clay, p: V3, h: number, pal: Palette, rng: () => number) {
  const drift = 0.18 * (rng() - 0.5) * h
  const top = plus(p, drift, 0.711 * h, -0.022)
  c.tube(
    [p, plus(p, drift * 0.421, 0.34 * h, 0), top],
    [0.114 * h, 0.064 * h, 0.029 * h],
    [bark, timber, bark],
    9,
  )
  for (let j = 0; j < 7; j++) {
    const q = polar(top, (turn * j) / 7, h * (0.16 + 0.065 * rng()), h * (rng() - 0.6) * 0.29)
    const r = h * (0.151 + 0.066 * rng())
    c.rod(plus(p, drift * 0.421, 0.34 * h, 0), q, 0.029 * h, bark, 0.013 * h)
    c.ball(
      q,
      [r, r * (1.03 + 0.231 * rng()), r],
      pal.leaf[0],
      [0, 0, j * 0.104],
      8,
      pal.leaf[1 + (j % 3)],
    )
    for (let k = 0; k < 4; k++) {
      const a = k * 1.61 + j
      const o = polar(q, a, r * 0.758, r * rng() * 0.421)
      c.ball(o, r * 0.497, pal.moss[1], [0, 0, 0], 6, pal.leaf[1 + (k % 3)])
    }
  }
  c.ball(
    plus(top, 0, h * 0.158, 0),
    [h * 0.238, h * 0.21, h * 0.211],
    pal.leaf[1],
    [0, 0, 0],
    9,
    pal.leaf[3],
  )
}
export function lantern(c: Clay, p: V3, side: number) {
  const arm = plus(p, 0, 1.221, 0)
  c.rod(p, arm, 0.066, bark, 0.042)
  c.ball(arm, 0.08, gold)
  c.rod(arm, plus(arm, side * 0.363, 0, 0), 0.042, timber)
  const o = plus(arm, side * 0.277, -0.282, 0)
  c.lathe(
    o,
    [
      [-0.234, 0.003],
      [-0.169, 0.149],
      [-0.09, 0.145],
      [0.123, 0.145],
      [0.172, 0.203],
      [0.246, 0.074],
      [0.291, 0.021],
    ],
    [timber, bark, sun, 0xfff0a6, bark, 0x864728, gold],
    8,
  )
  for (let k = 0; k < 4; k++) {
    const a = (turn * k) / 4
    c.rod(polar(o, a, 0.151, -0.136), polar(o, a, 0.151, 0.124), 0.014, timber)
  }
  return o
}
export function lightString(c: Clay, a: V3, b: V3, sag: number) {
  const pts = Array.from({ length: 13 }, (_, i): V3 => {
    const t = i / 12
    return [
      a[0] * (1 - t) + b[0] * t,
      a[1] * (1 - t) + b[1] * t - sag * sin(pi * t),
      a[2] * (1 - t) + b[2] * t,
    ]
  })
  c.tube(pts, 0.014, bark, 5)
  for (let i = 1; i < 12; i += 2) {
    const p = pts[i]
    c.rod(p, plus(p, 0, -0.107, 0), 0.014, bark)
    c.ball(plus(p, 0, -0.147, 0), 0.078, i % 4 === 1 ? sun : 0xff9d36, [0, 0, 0], 7, cream)
  }
  return pts.filter((_, i) => i % 2 === 1)
}
export function toadstool(c: Clay, p: V3, h: number, pal: Palette) {
  const r = 0.427 * h
  c.rod(p, plus(p, 0, 0.756 * h, 0), 0.149 * h, cream, 0.116 * h)
  c.lathe(
    p,
    [
      [0.654 * h, 0.02],
      [0.651 * h, r],
      [0.723 * h, r],
      [0.938 * h, r * 0.562],
      [h, 0.001],
    ],
    [
      cream,
      tint(pal.roof, 0xffcb71, 0.5),
      tint(pal.roof, 0xa05425, 0.47),
      tint(pal.roof, 0xe47c3d, 0.51),
      0xffc484,
    ],
    10,
    5,
    0.065,
  )
  for (let i = 0; i < 4; i++)
    c.ball(polar(p, (i * pi) / 2, 0.329 * h, 0.86 * h), h * 0.047, cream, [0, 0, 0], 5)
}
export function asPoint([x, z]: P, y = 0): V3 {
  return [x, y, z]
}
