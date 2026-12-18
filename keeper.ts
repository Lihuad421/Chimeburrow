import * as T from 'three'
import { Clay, plus, polar, pi, turn, cos, sin, tint, porcelain, glow } from './clay.ts'
import type { V3, Paint } from './clay.ts'
export interface Puppet {
  root: T.Group
  play: (time: number, pulse: number, phase?: number) => void
}
const gold = 0xffbc43,
  light = 0xffea88,
  bronze = 0x99432a,
  ink = 0x332334,
  paw = 0x492838
const fur = 0xcb4b20,
  honey = 0xeb732d,
  ivory = 0xffe4b6,
  snow = 0xfff6e4
export const cloaks = [0x27a583, 0xe84a6d, 0x6567c9, 0xde7624]
export function bell(cl: Clay, o: V3, s: number, flower = false, c: Paint = gold) {
  const rows: [number, number][] = [
    [-0.24, 0.01],
    [-0.24, 0.38],
    [-0.27, 0.44],
    [-0.22, 0.48],
    [-0.16, 0.42],
    [0.06, 0.32],
    [0.23, 0.31],
    [0.36, 0.22],
    [0.4, 0.03],
  ]
  cl.lathe(
    o,
    rows.map(([h, r]) => [h * s, r * s]),
    [bronze, 0xa0541e, light, c, c, tint(c, bronze, 0.27), c, light, c],
    32,
    8,
    flower ? 0.055 : 0.006,
    flower ? 0.084 : 0,
  )
  cl.ring(plus(o, 0, -0.126 * s, 0), 0.383 * s, 0.015 * s, light, [0, 0, 0], 32)
  cl.ball(plus(o, 0, -0.29 * s, 0), s * 0.127, 0xb04820, [0, 0, 0], 12, c)
  cl.ring(plus(o, 0, s * 0.432, 0), s * 0.095, 0.04 * s, c, [pi / 2, 0, 0], 14)
}
export function keeper(style: number, fluff: T.Texture): Puppet {
  const g = new T.Group(),
    shadowcoats = [0x143738, 0x6c203e, 0x302341, 0x71312b]
  const cloth = cloaks[style],
    fold = shadowcoats[style]
  const material = porcelain(),
    body = new Clay(),
    head = new Clay(),
    eyes = new Clay()
  // Belly, hind legs and little velvet toes.
  body.ball([0, 0.77, 0], [0.55, 0.62, 0.46], 0x822f21, [0, 0, 0], 26, honey)
  body.ball([0, 0.72, 0.29], [0.425, 0.46, 0.211], fur, [0.19, 0, 0], 22, 0xfba452)
  for (const d of [-1, 1]) {
    body.ball([d * 0.37, 0.41, 0.005], [0.217, 0.34, 0.28], paw, [0, 0, d * 0.15], 14, 0x9f3f28)
    body.ball([d * 0.32, 0.151, 0.15], [0.204, 0.15, 0.255], ink, [0, d * 0.2, 0], 16, paw)
    for (let k = -1; k <= 1; k++) {
      const pos: V3 = [d * 0.35 + k * 0.082, 0.137, 0.337 - Math.abs(k) * 0.02]
      body.ball(pos, [0.06, 0.067, 0.066], paw, [0, 0, 0], 10, 0x6f3c31)
      body.rod(plus(pos, 0, -0.022, 0.052), plus(pos, 0, -0.056, 0.094), 0.022, 0xf4c691, 0.001)
    }
  }
  // A collar of overlapping leaves cut to different lengths.
  body.ball([0, 1.185, -0.1], [0.685, 0.194, 0.62], fold, [0, 0, 0], 20, cloth)
  for (let i = 0; i < 15; i++) {
    const a = ((i + 0.5) * turn) / 15,
      q = cos(a),
      length = 0.91 - 0.2 * q
    const tip = polar([0, 1.18, 0], a, length * 0.92, -0.62 + 0.39 * q + 0.07 * cos(a * 4))
    body.leaf(
      polar([0, 1.25, 0], a, 0.25),
      tip,
      0.203,
      0.086,
      tint(fold, cloth, (1 + (i % 3)) / 6),
      tint(cloth, 0xc7ee64, 0.055 + 0.169 * (i % 2)),
      true,
    )
  }
  for (const d of [-1, 1]) {
    body.tube(
      [
        [0, 1.088, 0.557],
        [0.176 * d, 1.114, 0.535],
        [0.35 * d, 1.154, 0.48],
        [0.54 * d, 1.214, 0.308],
        [0.601 * d, 1.24, 0.06],
      ],
      0.068,
      cloth,
    )
    body.leaf([0, 1.08, 0.529], [0.15 * d, 0.7 + 0.085 * d, 0.595], 0.115, 0.004, fold, cloth, true)
  }
  for (let d of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      const a = 0.21 + j * 0.118
      const p = polar([0, 1.084 + 0.145 * (1 - cos(a)), 0], d * a, 0.611)
      body.ball(p, 0.012, 0xd3de81, [0, 0, 0], 6)
    }
  }
  body.ball([0, 1.052, 0.617], 0.141, 0x9d4522, [0, 0, 0], 20, light)
  body.ring([0, 1.052, 0.617], 0.136, 0.017, gold)
  body.ball([0, 1.044, 0.747], 0.034, ink)
  body.rod([0, 1.044, 0.749], [0, 0.975, 0.72], 0.009, ink)
  body.ball([-0.044, 1.12, 0.728], 0.024, snow)
  // Head has a wide, pear-shaped cheek line and a slightly smaller crown.
  head.ball([0, 0.021, 0], [0.723, 0.591, 0.579], 0x9b301c, [0, 0, 0], 32, 0xf59040)
  for (const d of [-1, 1]) {
    const p: V3 = [d * 0.514, 0.409, -0.093]
    head.ball(p, [0.235, 0.31, 0.18], ivory, [0, 0, -d * 0.65], 23, snow)
    head.ball(plus(p, 0, 0.005, 0.085), [0.202, 0.264, 0.118], 0x943426, [0, 0, -d * 0.65], 20, fur)
    head.ball(
      plus(p, d * 0.006, 0.032, 0.141),
      [0.145, 0.178, 0.085],
      ink,
      [0, 0, -d * 0.65],
      18,
      0x8e4540,
    )
    for (let i = 0; i < 3; i++) {
      const base = plus(p, (i - 1) * 0.055, 0.01, 0.207)
      head.tube(
        [base, plus(base, -0.019 * d, 0.069, 0.014), plus(base, 0.025 * d, 0.115 - 0.017 * i, 0.004)],
        [0.041, 0.031, 0.002],
        ivory,
      )
    }
    head.ball([d * 0.46, -0.102, 0.16], [0.319, 0.255, 0.307], 0xb03821, [0, 0, -0.29 * d], 22, 0xe06524)
    head.ball(
      [d * 0.502, -0.121, 0.331],
      [0.283, 0.165, 0.18],
      ivory,
      [-0.02, d * 0.21, -0.28 * d],
      23,
      snow,
    )
    // Tufts along the cream mask and russet coat.
    for (let i = 0; i < 4; i++) {
      const pos: V3 = [d * (0.585 + 0.015 * i), -0.245 + i * 0.09, 0.21 + 0.047 * sin(i)]
      head.tube(
        [
          pos,
          plus(pos, 0.098 * d, 0, 0.009),
          plus(pos, d * (0.2 + 0.03 * sin(2 * i)), 0.018 + i * 0.022, -0.056),
        ],
        [0.086, 0.086, 0.002],
        i < 2 ? ivory : fur,
        11,
      )
    }
    head.ball(
      [0.28 * d, -0.093, 0.466],
      [0.177, 0.223, 0.081],
      0x8f3020,
      [0.06, d * 0.395, -0.29 * d],
      20,
      0x622536,
    )
    head.ball([0.376 * d, -0.122, 0.456], [0.119, 0.169, 0.047], 0x882c21, [0.11, d * 0.4, 0.04], 14)
    head.ball(
      [d * 0.293, 0.221, 0.456],
      [0.122, 0.064, 0.051],
      ivory,
      [-0.27, d * 0.4, -0.24 * d],
      19,
      snow,
    )
    const eye: V3 = [d * 0.278, 0.007, 0.556]
    eyes.ball(eye, [0.112, 0.126, 0.065], 0x241325, [-0.09, 0.347 * d, -d * 0.03], 20)
    eyes.ball(
      plus(eye, -0.006 * d, -0.022, 0.014),
      [0.089, 0.101, 0.066],
      0xe5822c,
      [0, 0.347 * d, 0],
      20,
      ink,
    )
    eyes.ball(plus(eye, -0.009 * d, 0.003, 0.036), [0.077, 0.093, 0.058], 0x140e19, [0, 0.31 * d, 0], 18)
    eyes.ball(plus(eye, -0.034, 0.043, 0.087), [0.025, 0.027, 0.013], snow, [-0.21, d * 0.33, 0], 10)
    eyes.ball(plus(eye, 0.021, -0.041, 0.08), [0.013, 0.014, 0.006], light)
    head.ball(
      [d * 0.417, -0.11, 0.514],
      [0.077, 0.028, 0.013],
      0xffad82,
      [-0.16, 0.39 * d, -0.15 * d],
      14,
    )
    for (let i = 0; i < 3; i++) {
      head.tube(
        [
          [d * 0.43, -0.162 - i * 0.029, 0.508],
          [0.613 * d, -0.154 - i * 0.055, 0.535],
          [0.831 * d, -0.132 - i * 0.082, 0.497],
        ],
        [0.005, 0.004, 0.001],
        0xffecc5,
        4,
      )
    }
  }
  // Muzzle and smiling mouth.
  head.ball([0, -0.188, 0.447], [0.322, 0.202, 0.168], 0xf5cc94, [0, 0, 0], 25, snow)
  for (const d of [-1, 1]) {
    head.ball(
      [d * 0.102, -0.136, 0.563],
      [0.155, 0.103, 0.086],
      ivory,
      [0, -d * 0.1, -0.16 * d],
      19,
      snow,
    )
    head.tube(
      [
        [0, -0.156, 0.656],
        [d * 0.042, -0.195, 0.645],
        [d * 0.084, -0.21, 0.639],
        [d * 0.132, -0.209, 0.619],
        [d * 0.168, -0.184, 0.615],
      ],
      [0.011, 0.013, 0.012, 0.01, 0.008],
      ink,
      7,
    )
    for (let i = 0; i < 3; i++)
      head.ball(
        [d * (0.13 + 0.042 * (i % 2)), -0.113 - 0.028 * i, 0.644 - (i % 2) * 0.006],
        0.007,
        0x824731,
      )
  }
  head.rod([0, -0.162, 0.661], [0, -0.086, 0.663], 0.011, ink)
  head.ball([0, -0.081, 0.645], [0.086, 0.056, 0.046], ink, [0, 0, 0], 18, 0x48242a)
  head.ball([-0.025, -0.062, 0.685], [0.031, 0.009, 0.009], 0xf2be89)
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.109
    head.tube(
      [
        [x, 0.512, 0.087],
        [x + 0.02, 0.592, 0.126],
        [x + 0.076, 0.657 - 0.025 * Math.abs(i), 0.147],
      ],
      [0.082, 0.059, 0.002],
      0xed7731,
      10,
    )
  }
  const figure = body.bake(material),
    face = head.bake(material),
    iris = eyes.bake(material)
  face.add(iris)
  figure.add(face)
  // Large swept tail with soft bands and a cream tip.
  const tail = new Clay(),
    path: V3[] = [],
    rs: number[] = [],
    cs: Paint[] = []
  for (let i = 0; i <= 44; i++) {
    const t = i / 44
    path.push([
      sin(t * 2.05) * 1.08,
      t * t * 0.6 + 0.46 * t - 0.11 * sin(t * pi * 1.6),
      -0.15 - 0.21 * sin(t * pi),
    ])
    rs.push(
      0.003 +
        (0.16 + 0.193 * sin(pi * t * 0.76)) *
          Math.sqrt(Math.max(0, 1 - (Math.max(0, t - 0.72) / 0.28) ** 2)),
    )
    cs.push(i >= 38 ? ivory : i % 10 < 5 ? 0xaf3921 : 0xff9a49)
  }
  tail.tube(path, rs, cs, 20)

  const brush = tail.bake(material)
  brush.position.set(0.08, 0.353, -0.243)
  figure.add(brush)
  // Lantern crook and arms pivot from the shoulder.
  const arm = new Clay()
  arm.tube(
    [
      [0, 0, 0],
      [-0.113, -0.126, 0.163],
      [-0.191, -0.141, 0.373],
    ],
    [0.196, 0.165, 0.11],
    [fur, paw, ink],
    14,
  )
  arm.ball([-0.211, -0.111, 0.398], [0.141, 0.151, 0.133], ink, [0, 0, 0.2], 15, paw)
  const staff = new Clay()
  const shaft: V3[] = [
    [-0.231, -0.925, 0.437],
    [-0.204, -0.264, 0.379],
    [-0.245, 0.148, 0.389],
    [-0.221, 0.672, 0.401],
    [-0.309, 0.995, 0.442],
    [-0.474, 1.043, 0.479],
    [-0.612, 0.944, 0.471],
    [-0.653, 0.834, 0.472],
  ]
  staff.tube(shaft, [0.056, 0.044, 0.051, 0.049, 0.048, 0.038, 0.032, 0.015], 0x733417, 12)
  staff.ball(shaft[0], [0.059, 0.078, 0.055], bronze, [0, 0, 0], 14, gold)
  for (let i = 1; i < 7; i++) staff.ball(shaft[i], [0.053, 0.048, 0.051], 0x71351a)
  for (const j of [-0.828, 0.03, 0.07, 0.62, 0.673])
    staff.ring([-0.222 + (j < 0 ? -0.006 : 0), j, 0.393 - (j < 0 ? j * 0.036 : 0)], 0.053, 0.017, gold)
  for (let i = 0; i < 3; i++)
    staff.leaf(
      shaft[4],
      plus(shaft[4], 0.15 - i * 0.173, 0.182 + 0.04 * sin(i * 2.5), -0.112 + 0.096 * i),
      0.083,
      0.055,
      fold,
      cloth,
      true,
    )
  bell(staff, [-0.651, 0.659, 0.472], 0.378, true, light)
  staff.ball([-0.651, 0.555, 0.472], 0.088, 0xfff48c)
  const left = arm.bake(material)
  left.add(staff.bake(material))
  left.add(glow(fluff, [-0.651, 0.531, 0.532], 0.82, 0xffbf49, 0.65))
  left.position.set(-0.442, 0.977, 0.054)
  const idle = new Clay()
  idle.ball([0, -0.172, 0.102], [0.155, 0.247, 0.166], 0x492435, [0, 0, 0.33], 18, fur)
  idle.ball([0.04, -0.283, 0.208], [0.14, 0.159, 0.151], ink, [0.22, 0, 0.36], 18, paw)
  for (let i = 0; i < 3; i++) idle.ball([-0.047 + i * 0.071, -0.351, 0.325], 0.041, paw)
  const right = idle.bake(material)
  right.position.set(0.485, 1.04, 0.139)
  figure.add(left, right)
  g.add(figure)
  return {
    root: g,
    play(t, pulse, phase = 0) {
      const sway = t * 2.47 + phase
      face.position.set(0, 1.722 + 0.023 * sin(sway), 0.029)
      face.rotation.set(
        0.061 * sin(sway * 0.68) - 0.071 - 0.14 * pulse,
        0.135 * sin(sway * 0.45),
        0.065 * cos(sway * 0.52) - 0.132 * pulse,
      )
      iris.scale.y = 1 - 0.947 * Math.pow(Math.max(0, cos(t * 1.82)), 360)
      brush.rotation.set(-0.08 * sin(sway), 0.095 * sin(0.72 * sway), 0.17 * sin(0.66 * sway))
      left.rotation.set(-0.085 * sin(sway * 0.6) + 0.12 * pulse, 0, 0.056 * cos(sway) - 0.52 * pulse)
      right.rotation.x = -0.3 + 0.109 * cos(sway) - 0.587 * pulse
      figure.position.y = 0.098 * pulse
      figure.scale.set(1, 1 + 0.01 * sin(sway) + 0.08 * pulse, 1)
    },
  }
}
