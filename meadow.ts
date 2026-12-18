import * as T from 'three'
import { dist, hash } from './catalog.ts'
import type { P } from './catalog.ts'
import { Clay, sin, cos, turn, pi, pick, porcelain, plus, polar, tint, glow } from './clay.ts'
import type { V3, Paint } from './clay.ts'
import {
  cottage,
  gateArch,
  evergreen,
  crown,
  lightString,
  lantern,
  asPoint,
  seasonsPaint,
  toadstool,
} from './village.ts'
import type { Palette } from './village.ts'
import { Clearing, distanceToPaths } from './trails.ts'
import { flower } from './botany.ts'

/** The two shores share a perturbed superellipse. A flat play surface keeps
 * pointer-to-world math exact, including at bridged crossings. */
const contour = (x: number, z: number) =>
  (Math.abs(x / 12.4) ** 4.6 + Math.abs(z / 6.77) ** 4.6) ** (1 / 4.6)
function radius(a: number) {
  return (
    (1 + 0.016 * sin(a * 17) + 0.013 * cos(a * 23) + 0.014 * sin(a * 8 + 1)) / contour(sin(a), cos(a))
  )
}

function paintGround(land: Clearing, pal: Palette, high: boolean) {
  const canvas = document.createElement('canvas')
  const width = high ? 2048 : 1280
  canvas.width = width
  canvas.height = width / 2
  const b = canvas.getContext('2d')!
  const q = width / 26
  b.scale(q, q)
  b.translate(13, 6.5)
  const rng = hash(1733 + land.season)
  b.fillStyle = pal.grass[0]
  b.fillRect(-14, -8, 28, 16)
  function fleck([x, z]: P, r: number, h: number, color: string, alpha = 1, angle = 0) {
    b.globalAlpha = alpha
    b.fillStyle = color
    b.beginPath()
    b.ellipse(x, z, r, h, angle, 0, turn)
    b.fill()
  }
  function soft([x, z]: P, r: number, color: string, a: number) {
    const g = b.createRadialGradient(x, z, r * 0.14, x, z, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color + '00')
    b.globalAlpha = a
    b.fillStyle = g
    b.fillRect(x - r, z - r, 2 * r, 2 * r)
  }
  for (let i = 0; i < 346; i++) {
    const p: P = [rng() * 26 - 13, rng() * 13 - 6.5]
    soft(p, 0.493 + 2.1 * rng(), pick(pal.grass, rng), 0.57)
  }
  for (let i = 0; i < 19500; i++) {
    const p: P = [rng() * 26 - 13, rng() * 13 - 6.5]
    const r = 0.007 + 0.059 * rng()
    fleck(p, r, r * 0.456, pick(pal.grass, rng), 0.18 + rng() * 0.431, rng() * pi)
  }
  for (const place of land.sockets) soft(place, 1.63, '#152928', 0.62)
  soft(land.home, 2.773, '#142129', 0.74)
  for (const p of land.gate) soft(p, 1.87, '#1e2631', 0.74)
  b.lineCap = 'round'
  b.lineJoin = 'round'
  for (const [w, shade, alpha] of [
    [1.74, '#352229', 0.1],
    [1.62, '#502d1d', 0.21],
    [1.452, pal.path[0], 0.91],
    [1.367, pal.path[1], 1],
    [1.225, pal.path[2], 0.754],
  ] as const) {
    b.globalAlpha = alpha
    b.strokeStyle = shade
    b.lineWidth = w
    b.beginPath()
    for (const route of land.trails) {
      b.moveTo(...route.points[0])
      for (const p of route.points) b.lineTo(...p)
    }
    b.stroke()
  }
  for (const route of land.trails) {
    const along = (s: number, d: number): P => {
      const [x, z] = route.on(s),
        a = route.angle(s)
      return [x + cos(a) * d, z - sin(a) * d]
    }
    for (let s = 0.08; s < route.total; s += 0.029) {
      const a = route.angle(s)
      for (let i = 0; i < 2; i++) {
        const u = (rng() - 0.5) * 1.32
        fleck(
          along(s, u),
          0.021 + rng() * 0.086,
          0.014 + rng() * 0.037,
          pick(pal.path, rng),
          0.354,
          -a + 0.77 * rng(),
        )
      }
      const d = (rng() < 0.5 ? 1 : -1) * (0.629 + rng() * 0.296)
      const edge = along(s, d)
      if (s % 1.3 < 0.31 && distanceToPaths(land.trails, edge) > 0.61) {
        fleck(edge, 0.029 + 0.132 * rng(), 0.041 + rng() * 0.031, pick(pal.path, rng), 0.68, -a)
      }
    }
    for (let s = 0.442; s < route.total - 0.6; s += 0.338 + rng() * 0.237) {
      if (rng() < 0.413) continue
      const [x, z] = along(s, rng() * 0.469 - 0.234),
        a = route.angle(s)
      b.save()
      b.translate(x, z)
      b.rotate(-a + rng() * 0.281)
      const holes = rng() < 0.553
      for (let i = 0; i < (holes ? 2 : 1); i++) {
        const u = holes ? -0.203 + i * 0.411 : 0
        const w = holes ? 0.166 : 0.214 + 0.154 * rng()
        b.globalAlpha = 0.68
        const draw = (y: number, c: string) => {
          b.fillStyle = c
          b.beginPath()
          b.moveTo(u - w, y - 0.109)
          b.lineTo(u + w * 0.689, y - 0.157)
          b.quadraticCurveTo(u + w * 1.04, y - 0.107, u + w * 0.882, y + 0.067)
          b.lineTo(u + w * 0.453, y + 0.142)
          b.lineTo(u - w * 0.909, y + 0.115)
          b.closePath()
          b.fill()
        }
        draw(0.046, pal.path[1])
        draw(0, rng() < 0.526 ? pal.path[3] : pal.path[2])
      }
      b.restore()
    }
  }
  // Shade the grass around the stones. Radial falloff leaves the centre bright.
  const g = b.createRadialGradient(0, 0, 3, 0, 0, 13.3)
  g.addColorStop(0, '#ffe7950c')
  g.addColorStop(0.66, '#bfd05100')
  g.addColorStop(1, '#1125316a')
  b.globalAlpha = 1
  b.fillStyle = g
  b.fillRect(-14, -9, 28, 18)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
function island(land: Clearing, pal: Palette, high: boolean) {
  const g = new T.Group(),
    top = new Clay(),
    cliff = new Clay(),
    segments = 168
  top.grid(segments, 1, true, (i, j) => {
    const a = (turn * i) / segments,
      r = j ? 0.001 : radius(a) * 0.996
    return [[r * sin(a), 0, r * cos(a)], 0xffffff]
  })
  const geom = top.geometry(),
    uv = []
  for (let i = 0; i < top.vertices.length; i += 3)
    uv.push(0.5 + top.vertices[i] / 26, 0.5 - top.vertices[i + 2] / 13)
  geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const surface = new T.Mesh(
    geom,
    new T.MeshStandardMaterial({ map: paintGround(land, pal, high), roughness: 1 }),
  )
  surface.receiveShadow = true
  g.add(surface)
  const inks = [
    pal.stone[0],
    pal.stone[1],
    pal.stone[2],
    0x5a482d,
    pal.moss[0],
    pal.moss[1],
    pal.grass[0],
  ]
  const levels = [
    [-1.831, 0.991],
    [-1.102, 1.013],
    [-0.711, 1.006],
    [-0.473, 1.003],
    [-0.313, 1.029],
    [-0.11, 1.018],
    [0, 0.994],
  ]
  cliff.grid(segments, levels.length - 1, true, (i, j) => {
    const a = (turn * i) / segments,
      [h, m] = levels[j],
      r = radius(a) * m
    return [[r * sin(a), h + (j === 6 ? 0 : 0.042 * sin(i * 0.57)), r * cos(a)], inks[j]]
  })
  g.add(cliff.bake())
  return g
}

function water(pal: Palette) {
  const material = new T.ShaderMaterial({
    uniforms: {
      clock: { value: 0 },
      deep: { value: new T.Color(pal.water[0]) },
      clearBlue: { value: new T.Color(pal.water[1]) },
      foam: { value: new T.Color(pal.water[2]) },
    },
    vertexShader: `varying vec3 world;
   void main(){vec4 v=modelMatrix*vec4(position,1.);world=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}`,
    fragmentShader: `
    uniform float clock;
    uniform vec3 deep,clearBlue,foam;
    varying vec3 world;
    vec2 hash(vec2 p){vec3 q=fract(vec3(p.x,p.y,p.x)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
    void main(){
      vec2 p=world.xz;
      vec2 dst=abs(p/vec2(12.4,6.77));
      float radius=pow(pow(dst.x,4.6)+pow(dst.y,4.6),1./4.6);
      float a=atan(p.x,p.y);
      float near=radius-1.-.016*sin(a*17.)-.013*cos(a*23.)-.014*sin(a*8.+1.);
      near+=.01*sin(p.x*5.+p.y+clock)+.006*sin(p.y*8.+clock);
      float swell=.45+.32*sin(p.y*3.-clock+cos(p.x))+.2*cos(p.x*.91+p.y*6.73+clock*1.7);
      vec3 color=mix(deep,clearBlue,.54*swell+.49*exp(-2.*abs(near)));
      color=mix(color,foam,.46*exp(-8.*abs(near)));
      float ring=1.-smoothstep(.002,.005,abs(near-.081-.011*sin(clock*1.9+a*21.)));
      color+=foam*(ring*.2+.37*(1.-smoothstep(.005,.04,near)));
      vec2 uv=p*vec2(.974,3.91)+vec2(clock*.177,.34*sin(clock*.38+p.x));
      vec2 pos=hash(floor(uv)),r=abs(fract(uv)-pos);
      float spec=(1.-smoothstep(.011,.058,r.x*.166+r.y*.328))*pow(max(sin(pos.y*35.+clock*1.43),0.),5.);
      color+=foam*spec*.87;
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
  })
  const plane = new T.Mesh(new T.PlaneGeometry(128, 128), material)
  plane.rotation.x = -pi / 2
  plane.position.y = -1.125
  return plane
}
export class Meadow {
  root = new T.Group()
  lights: T.Sprite[] = []
  lake: ReturnType<typeof water>
  constructor(land: Clearing, map: T.Texture, high: boolean) {
    const s = land.season,
      pal = seasonsPaint[s],
      rng = hash(868 + land.meta.knots.length + land.sky * 32 + s * 19)
    this.lake = water(pal)
    this.root.add(island(land, pal, high), this.lake)
    const garden = new Clay(),
      cliffs = new Clay(),
      bank = new Clay(),
      trim = new Clay()
    const shine = (p: V3, r: number, col: Paint = 0xffaf38) => {
      const l = glow(map, p, r, col, 0.62)
      this.lights.push(l)
      this.root.add(l)
    }
    const home = asPoint(land.home, 0.005)
    garden.mount(cottage(pal, s), home, 0.915, -0.624)
    shine(plus(home, -0.26, 3.051, 0.115), 2.154)
    shine(plus(home, -0.672, 0.933, 0.747), 1.563)
    for (const p of land.gate) {
      garden.mount(gateArch(pal), asPoint(p), 0.97, 1.032)
      shine(asPoint([p[0] + 0.344, p[1] + 0.11], 1.377), 1.65, 0xff994b)
    }
    const avoid = (p: P, d: number) =>
      dist(p, land.home) < d + 1.41 ||
      dist(p, land.conductor) < d + 0.83 ||
      land.gate.some((t) => dist(p, t) < d + 0.91) ||
      land.sockets.some((t) => dist(p, t) < d + 0.83) ||
      distanceToPaths(land.trails, p) < 0.719 + d
    const bases: P[] = []
    for (let i = 0; i < 218; i++) {
      const a = (turn * i) / 218,
        r = radius(a),
        x = sin(a),
        z = cos(a)
      const rock: V3 = [x * (r + 0.232), -1.072, z * (r + 0.231)]
      if (rng() < 0.55) {
        const h = 0.354 + rng() * 0.519
        cliffs.ball(
          rock,
          [0.317 + rng() * 0.472, h, 0.496],
          pal.stone[0],
          [rng() * 0.43, a, rng() * 0.23],
          7,
          pal.stone[3],
        )
        if (rng() < 0.736)
          cliffs.ball(
            plus(rock, 0, h * 0.795, 0),
            [0.472, 0.167, 0.393],
            pal.moss[1],
            [0, a, 0],
            7,
            s === 3 ? 0xe0f9ff : pal.leaf[2],
          )
      }
      if (i % 2 === 0) {
        const pos: V3 = [x * (r - 0.134), -0.03, z * (r - 0.134)]
        bank.ball(
          pos,
          [0.389 + rng() * 0.36, 0.219 + rng() * 0.21, 0.396],
          pal.moss[1],
          [0.07, a, 0.12],
          7,
          s === 3 ? 0xe8f7ff : pal.leaf[2],
        )
      }
      if (i % 5 === 0 && rng() > 0.23) {
        const spot: V3 = [x * (r + 1.134 + rng() * 1.83), -1.095, z * (r + 1.134 + rng() * 1.83)]
        for (let j = 0; j < 3; j++) {
          const q = polar(spot, (j * turn) / 3, 0.401)
          const rad = 0.149 + rng() * 0.321
          bank.ball(
            q,
            [rad, 0.033, rad],
            s === 3 ? 0x99cde4 : 0x185c52,
            [0, rng() * 2, 0],
            10,
            s === 3 ? 0xd6f4ff : 0x65b461,
          )
          if (j === 1 && s !== 3)
            flower(bank, plus(q, 0, 0.041, 0), rad * 0.551, s === 1 ? 0xff5794 : 0xffde5a)
        }
      }
    }
    const buildTree = (p: P, size: number, pine: boolean) => {
      if (pine) evergreen(garden, asPoint(p), size, pal, s === 3, rng)
      else crown(garden, asPoint(p), size, pal, rng)
      bases.push(p)
    }
    // Keep tall scenery on the far edge or at the sides of the playfield.
    for (let i = 0; i < 220; i++) {
      const x = rng() * 23.17 - 11.55,
        z = rng() * 11.94 - 5.971,
        p: P = [x, z]
      const far = z < -4.511 || Math.abs(x) > 9.817
      if (!far || contour(x, z) > 0.965 || avoid(p, 0.68) || bases.some((q) => dist(p, q) < 1.22))
        continue
      if (z > 1.3 && land.gate.some((q) => Math.abs(x - q[0]) < 1.66 && z - q[1] < 3.66)) continue
      let h = (z < 0 ? 2.28 : 1.368) + rng() * (z < 0 ? 2.089 : 1.015)
      const protect = [...land.sockets, ...land.gate, land.conductor, land.home]
      // Test both screen directions. In portrait the near bank is the west shore.
      while (
        h > 1.01 &&
        protect.some(
          (q) =>
            dist(q, [x + 0.43 * h, z]) < 0.398 * h + 0.96 ||
            dist(q, [x, z - 0.71 * h]) < 0.398 * h + 0.97,
        )
      )
        h -= 0.41
      buildTree(p, h, s === 3 || rng() < (s === 1 ? 0.09 : 0.43))
    }
    if (land.home[1] > -0.975) garden.mount(cottage(pal, s, false), [9.279, 0, -4.612], 0.571, -0.53)
    for (let i = 0; i < 340; i++) {
      const x = rng() * 23.611 - 11.8,
        z = rng() * 12.811 - 6.401,
        p: P = [x, z]
      const size = rng() * 0.521 + 0.174
      if (contour(x, z) > 0.981 || avoid(p, size * 0.94) || bases.some((q) => dist(p, q) < 0.471))
        continue
      if (i % 7 === 1) toadstool(trim, asPoint(p), size * 1.273, pal)
      else if (i % 5 === 0) {
        cliffs.ball(
          asPoint(p, 0.104),
          [size, 0.713 * size, size * 0.832],
          pick(pal.stone, rng),
          [0.22, x, 0.256],
          7,
          pal.stone[3],
        )
        if (s === 3 || rng() < 0.487)
          cliffs.ball(
            asPoint(p, size * 0.607 + 0.093),
            [size * 0.846, size * 0.284, size * 0.668],
            pal.moss[1],
            [0, x, 0],
            7,
            s === 3 ? 0xe6f6ff : pal.leaf[2],
          )
      } else if (Math.abs(z) > 3.16 || Math.abs(x) > 7.111) {
        for (let j = 0; j < 4; j++) {
          const o = polar(asPoint(p, 0.076), j * 1.711, size * 0.604)
          trim.ball(o, size * 0.656, pal.moss[0], [0, rng(), 0], 7, pal.leaf[1 + Math.floor(rng() * 3)])
          if (j % 2 === 0) flower(trim, plus(o, 0, size * 0.644, 0), 0.121, pick(pal.scatter, rng))
        }
      }
    }
    for (let i = 0; i < (high ? 3109 : 1998); i++) {
      const x = rng() * 24.55 - 12.275,
        z = rng() * 13.06 - 6.52,
        p: P = [x, z]
      if (contour(x, z) > 0.982 || avoid(p, 0.064)) continue
      const q = asPoint(p, 0.009)
      const r = 0.067 + 0.105 * rng()
      const color = pick(pal.grass, rng)
      for (let j = 0; j < 3; j++) {
        const u = (j - 1) * r * 0.451
        trim.tri(
          plus(q, u - r * 0.218, 0, 0),
          plus(q, u + r * 0.23, 0, 0.023),
          plus(q, u * 1.861, r * (0.641 + rng() * 0.993), r * 0.496),
          color,
          tint(pal.grass[1], 0xffef9c, 0.167),
        )
      }
      if (i % 14 === 1) {
        const tip = plus(q, 0.076, 0.221 + 0.062 * rng(), 0.041)
        trim.rod(q, tip, 0.012, pal.moss[1], 0.009, 4)
        flower(trim, tip, 0.075 + rng() * 0.061, pick(pal.scatter, rng))
      }
      if (i % 19 === 3)
        for (let j = 0; j < 5; j++) {
          const t = (j * turn) / 5,
            r = 0.234 + 0.251 * rng()
          trim.leaf(q, polar(q, t, r, r * 0.621), 0.079, 0.135, pal.leaf[0], pal.leaf[2])
        }
    }
    for (const path of land.trails) {
      for (let d = 0.054; d < path.total; d += 0.274 + 0.131 * rng()) {
        const a = path.angle(d),
          p = path.on(d)
        const u = (rng() > 0.5 ? 1 : -1) * (0.734 + rng() * 0.223)
        const q: P = [p[0] + u * cos(a), p[1] - u * sin(a)]
        if (distanceToPaths(land.trails, q) < 0.679) continue
        const rad = 0.05 + rng() * 0.087
        trim.ball(
          asPoint(q, 0.006),
          [rad, 0.519 * rad, rad * 0.774],
          pal.path[1],
          [0.11, -a, 0.21],
          6,
          pal.path[3],
        )
      }
      for (const d of [1.716, Math.min(path.total * 0.442, 11.8), path.total - 2.359]) {
        const a = path.angle(d),
          p = path.on(d),
          q = asPoint(p, 0.034)
        for (const n of [-1, 1]) {
          const start = polar(q, a, 0.249)
          trim.rod(start, polar(q, a + n * 2.125, 0.33), 0.047, 0xffeb98)
        }
      }
    }
    for (let i = 0; i < 7; i++) {
      const p: P = [-8.53 + i * 2.761, -5.842]
      if (avoid(p, 0.231)) continue
      shine(lantern(garden, asPoint(p), i % 2 ? 1 : -1), 1.327)
    }
    for (const x of [-6.47, 5.78]) {
      const endpoints: V3[] = [
        [x - 2.128, 1.746, -6.123],
        [x + 2.261, 1.595, -6.09],
      ]
      for (const p of endpoints) garden.rod([p[0], 0, p[2]], p, 0.064, 0x764121)
      for (const p of lightString(garden, endpoints[0], endpoints[1], 0.542))
        shine(plus(p, 0, -0.147, 0), 0.846)
    }
    const mat = porcelain()
    this.root.add(garden.bake(mat), bank.bake(mat, false), cliffs.bake(mat, false), trim.bake(mat, false))
  }
  play(time: number, night: number) {
    this.lake.material.uniforms.clock.value = time
    this.lights.forEach(
      (l, i) => (l.material.opacity = 0.4 + night * 0.338 + 0.093 * sin(time * 2.06 + i * 7.91)),
    )
  }
}
