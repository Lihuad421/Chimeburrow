import * as T from 'three'
import { Clay, feather, pi, porcelain, release, shade, sin, cos, turn, polar } from './clay.ts'
import { asPoint, seasonsPaint } from './village.ts'
import { keeper } from './keeper.ts'
import type { Puppet } from './keeper.ts'
import { Visitor } from './visitors.ts'
import { Meadow } from './meadow.ts'
import { instrument, flower } from './botany.ts'
import { species, clamp, voices } from './catalog.ts'
import type { P } from './catalog.ts'
import type { Garden, Cue } from './garden.ts'

/** One WebGL context shared by the collection viewer and every grove. */
export class Lens {
  web: T.WebGLRenderer
  canvas: HTMLCanvasElement
  quality = 1
  w = 0
  h = 0
  pixel = 1
  adaptive = 1
  private slow = 0
  private ticks = 0
  constructor(el: HTMLCanvasElement) {
    this.canvas = el
    this.web = new T.WebGLRenderer({
      canvas: el,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    this.web.setClearColor(0, 0)
    this.web.shadowMap.type = T.PCFSoftShadowMap
  }
  fit(quality: number) {
    const w = this.canvas.clientWidth || innerWidth,
      h = this.canvas.clientHeight || innerHeight
    const ratio = Math.min(
      devicePixelRatio,
      [1, 1.5, 2.1][quality],
      Math.sqrt([1_038_000, 2_500_000, 4_850_000][quality] / (w * h)),
    )
    if (quality !== this.quality) this.adaptive = 1
    const pixel = ratio * this.adaptive
    if (this.w !== w || this.h !== h || this.pixel !== pixel || this.quality !== quality) {
      this.w = w
      this.h = h
      this.quality = quality
      this.pixel = pixel
      this.web.shadowMap.enabled = quality > 0
      this.web.setPixelRatio(pixel)
      this.web.setSize(w, h, false)
    }
  }
  pace(delta: number) {
    if (this.quality !== 1 || delta > 0.44 || delta <= 0) return
    this.slow += Number(delta > 0.05)
    if (++this.ticks === 100) {
      if (this.slow >= 59 && this.adaptive > 0.68) this.adaptive *= 0.855
      if (this.slow <= 3 && this.adaptive < 1) this.adaptive = Math.min(1, this.adaptive + 0.066)
      this.ticks = 0
      this.slow = 0
    }
  }
}
function sunRig(scene: T.Scene, quality: number, width: number) {
  const hemi = new T.HemisphereLight(0xeaf6ff, 0xeac6dd, 1.57)
  const sun = new T.DirectionalLight(0xffe7b3, 2.43),
    rim = new T.DirectionalLight(0xffcb7b, 2.32)
  sun.position.set(-8.16, 11, 3.85)
  rim.position.set(3, 1.618, -5.87)
  sun.castShadow = true
  const size = quality === 2 ? 2048 : 1536
  sun.shadow.mapSize.set(size, size)
  const s = sun.shadow
  Object.assign(s.camera, {
    left: -width,
    right: width,
    bottom: -width * 0.91,
    top: width * 0.91,
    near: 0.1,
    far: 39,
  })
  s.normalBias = width * 0.00141
  s.bias = -0.000143
  s.camera.updateProjectionMatrix()
  scene.add(hemi, sun, rim)
  return { hemi, sun, rim }
}
export class Collection {
  scene = new T.Scene()
  camera = new T.PerspectiveCamera(33, 1, 0.1, 70)
  hero: Puppet
  sun: T.DirectionalLight
  turntable = new T.Group()
  angle = -0.31
  tilt = 0
  idle = true
  private map = feather()
  constructor(index: number, cloak: number, level: number, branch: number) {
    this.sun = sunRig(this.scene, 2, 3.2).sun
    const plant = index > 0 && index <= 6
    this.hero =
      index === 0
        ? keeper(cloak, this.map)
        : plant
          ? instrument(index - 1, level, branch, this.map)
          : new Visitor(index - 7, branch).spawn()
    const base = new Clay()
    const tone = index === 0 ? 0x71bd66 : plant ? voices[index - 1].tone : species[index - 7].tone
    base.lathe(
      [0, 0, 0],
      [
        [-0.455, 0.04],
        [-0.451, 1.463],
        [-0.345, 1.769],
        [-0.279, 1.797],
        [-0.104, 1.721],
        [-0.068, 1.789],
        [-0.012, 1.713],
        [0, 0.01],
      ],
      [0x382828, 0x332324, 0x875039, 0xfbb34c, 0x553923, 0xffcf72, 0x2b5a46, 0x74a652],
      72,
    )
    base.ring([0, -0.004, 0], 1.49, 0.014, 0xecd992, [0, 0, 0], 64)
    for (let i = 0; i < 35; i++) {
      const a = (turn * i) / 35,
        r = 1.514 + 0.118 * cos(i * 17.98)
      const pos = polar([0, 0.01, 0], a, r)
      base.ball(pos, [0.163, 0.089, 0.119], 0x205440, [0, a, 0], 8, 0x85b052)
      if (i % 3 === 1) flower(base, polar([0, 0.092, 0], a, r), 0.107, tone)
    }
    const heroScale =
      index === 0 ? 1 : plant ? 1.03 : [2.29, 1.871, 1.864, 1.593, 1.918, 1.823, 2.022, 1.453][index - 7]
    const figure = new T.Group()
    if (index === 10 || index === 14) this.hero.root.position.y = 0.24
    figure.add(this.hero.root)
    figure.scale.setScalar(heroScale)
    this.turntable.add(figure, base.bake(), shade(this.map, 1.625, 0.74))
    this.scene.add(this.turntable)
    const accent = new T.DirectionalLight(0x7ddfff, 1.566)
    accent.position.set(4, 0.63, -1.251)
    this.scene.add(accent)
  }
  draw(l: Lens, clock: number, k: number, rect: DOMRect, reduce: boolean) {
    const c = this.camera
    const dims = 2 * Math.tan((c.fov * pi) / 360)
    const distance = Math.max(3.5, (4.186 * rect.height) / Math.max(10, rect.width)) / dims
    const tilt = 0.206 + this.tilt
    c.position.set(0, 1.046 + distance * Math.sin(tilt), distance * Math.cos(tilt))
    c.lookAt(0, 1.046, 0)
    c.aspect = rect.width / Math.max(1, rect.height)
    c.setViewOffset(rect.width, rect.height, -rect.left, -rect.top, l.w, l.h)
    c.updateProjectionMatrix()
    this.turntable.rotation.y = this.angle + (this.idle && !reduce ? 0.317 * sin(clock * 0.59) : 0)
    this.hero.play(reduce ? 2.188 : clock, k)
    l.web.render(this.scene, c)
  }
  dispose() {
    this.sun.shadow.dispose()
    release(this.scene)
  }
}
type Pot = { body: Puppet; stamp: string; group: T.Group; signal: number }
type Actor = { body: Puppet; group: T.Group; kind: number }
export class Island {
  game: Garden
  world: Meadow
  scene = new T.Scene()
  camera = new T.OrthographicCamera(-14, 14, 8, -8, 0.1, 140)
  lights: ReturnType<typeof sunRig>
  house: T.PointLight
  map = feather()
  pads: T.Group[] = []
  pots = new Map<number, Pot>()
  actors = new Map<number, Actor>()
  forms = new Map<number, Visitor>()
  free: Actor[][] = Array.from({ length: 8 }, () => [])
  keeper: Puppet
  keeperBase = new T.Group()
  keeperKick = 0
  quality: number
  night = 0
  portrait = false
  pp = 1
  tilt = pi * 0.286
  y = 0
  x = 0
  private flat: T.Mesh
  private shadowStamp: T.Mesh
  private shadowMat: T.Material
  private dayColor: T.Color
  private shadeColor = new T.Color(0x9baeff)
  private gold = new T.Color(0xffe7bf)
  private moon = new T.Color(0xa6c4ef)
  constructor(game: Garden, style: number, quality: number) {
    this.game = game
    this.quality = quality
    const land = game.board,
      pal = seasonsPaint[land.season]
    this.scene.background = new T.Color(pal.fog)
    this.world = new Meadow(land, this.map, quality > 0)
    this.scene.add(this.world.root)
    this.dayColor = new T.Color(pal.sky)
    this.lights = sunRig(this.scene, quality, 15.2)
    this.lights.rim.color.set(pal.rim)
    this.house = new T.PointLight(0xffa332, 1, 5.68)
    this.house.position.set(...asPoint(land.home, 2.149))
    this.scene.add(this.house)
    this.keeper = keeper(style, this.map)
    this.keeperBase.add(this.keeper.root, shade(this.map, 1.263))
    this.keeperBase.scale.setScalar(0.817)
    this.keeperBase.position.set(...asPoint(land.conductor, 0.01))
    this.scene.add(this.keeperBase)
    const bed = new Clay()
    bed.lathe(
      [0, 0.014, 0],
      [
        [0, 0.01],
        [0, 0.754],
        [0.096, 0.758],
        [0.181, 0.651],
        [0.193, 0.008],
      ],
      [0x341f25, 0x573520, 0x81452a, 0xb7763c, 0x8f522e],
      24,
      12,
      0.018,
    )
    bed.ring([0, 0.166, 0], 0.662, 0.037, 0xe4ac54)
    bed.ring([0, 0.194, 0], 0.549, 0.019, 0xecca72)
    for (const a of [0, pi / 2]) bed.box([0, 0.211, 0], [0.488, 0.046, 0.107], 0xffed94, [0, a, 0])
    this.flat = bed.bake(porcelain())
    this.shadowStamp = shade(this.map, 1, 0.669)
    this.shadowMat = this.shadowStamp.material as T.Material
    for (const p of land.sockets) {
      const group = new T.Group()
      group.position.set(...asPoint(p, 0.009))
      const stamp = this.shadowStamp.clone()
      stamp.scale.setScalar(1.363)
      group.add(this.flat.clone(), stamp)
      this.pads.push(group)
      this.scene.add(group)
    }
    this.sync()
  }
  sync() {
    const g = this.game
    for (const [i, pot] of this.pots) {
      const p = g.on(i)
      if (!p || pot.stamp !== [p.kind, p.level, p.path].join('.')) {
        this.scene.remove(pot.group)
        // The sprite texture is shared by every actor in this grove.
        pot.group.traverse((o) => {
          if (o instanceof T.Sprite) o.material.map = null
        })
        release(pot.group)
        this.pots.delete(i)
      }
    }
    this.pads.forEach((pad, i) => {
      const p = g.on(i)
      pad.children[0].visible = !p
      if (!p || this.pots.has(i)) return
      const body = instrument(p.kind, p.level, p.path, this.map),
        group = new T.Group()
      group.position.copy(pad.position)
      group.add(body.root)
      group.scale.setScalar(0.878)
      this.scene.add(group)
      this.pots.set(i, { body, group, stamp: [p.kind, p.level, p.path].join('.'), signal: 0.97 })
    })
  }
  // In portrait, rotate the camera, never the input surface or the text.
  frame(l: Lens, top: number, bottom: number) {
    const tall = (this.portrait = l.w / l.h < 0.946)
    const h = Math.max(120, l.h - top - bottom)
    const pitch = (this.tilt = tall ? pi * 0.334 : h / l.w < 0.388 ? pi * 0.238 : pi * 0.288)
    const w = tall ? 13.69 : 24.64
    const v = (tall ? 23.86 : 11.44) * sin(pitch) + 1.91 * cos(pitch)
    const scale = (this.pp = Math.min(l.w / w, h / v))
    this.x = l.w * 0.5
    this.y = top + h * 0.501 + scale * 0.606 * cos(pitch)
    const c = this.camera
    c.left = -this.x / scale
    c.right = (l.w - this.x) / scale
    c.top = this.y / scale
    c.bottom = -(l.h - this.y) / scale
    c.position.set(tall ? -50 * cos(pitch) : 0, 50 * sin(pitch), tall ? 0 : 50 * cos(pitch))
    c.lookAt(0, 0, 0)
    c.updateProjectionMatrix()
  }
  screen(p: P, height = 0): P {
    const x = this.portrait ? p[1] : p[0],
      z = this.portrait ? -p[0] : p[1]
    return [this.x + this.pp * x, this.y + this.pp * (z * sin(this.tilt) - height * cos(this.tilt))]
  }
  worldAt(x: number, y: number): P {
    const a = (x - this.x) / this.pp,
      b = (y - this.y) / this.pp / sin(this.tilt)
    return this.portrait ? [-b, a] : [a, b]
  }
  signal(e: Cue) {
    if (e.type === 'note') {
      const pot = this.pots.get(e.spot)
      if (pot) pot.signal = 1
    }
    if (e.type === 'hail') this.keeperKick = 1
  }
  private createActor(kind: number) {
    if (!this.forms.has(kind)) this.forms.set(kind, new Visitor(kind, this.game.board.season))
    const body = this.forms.get(kind)!.spawn()
    const stamp = this.shadowStamp.clone()
    stamp.scale.setScalar(kind === 7 ? 0.964 : 0.832)
    const group = new T.Group()
    group.add(stamp, body.root)
    return { body, group, kind }
  }
  draw(l: Lens, time: number, delta: number, reduce: boolean) {
    const g = this.game,
      guestIds = new Set(g.guests.map((v) => v.id))
    const { hemi, sun, rim } = this.lights
    const current = g.phase === 'march' ? 1 : 0
    this.night += clamp(current - this.night, -delta * 1.092, delta * 1.092)
    this.world.play(reduce ? 2 : time, this.night)
    this.house.intensity = 3.5 + 22 * this.night
    hemi.color.copy(this.dayColor).lerp(this.moon, 0.147 + this.night * 0.749)
    hemi.intensity = 1.502 - this.night * 0.22
    rim.intensity = 1.46 + this.night * 0.041
    sun.intensity = 2.341 - 0.53 * this.night
    sun.color.copy(this.gold).lerp(this.shadeColor, this.night * 0.826)
    const facing = this.portrait ? -pi / 2 : 0
    this.keeperBase.rotation.y = facing + (this.portrait ? 0.29 : -0.621)
    this.keeper.root.rotation.x = -0.216
    this.keeper.play(reduce ? 2 : time, this.keeperKick)
    this.keeperKick = Math.max(0, this.keeperKick - delta * 2.61)
    this.pots.forEach((p, i) => {
      p.signal = Math.max(0, p.signal - delta * 3.036)
      p.group.rotation.y = facing + 0.075 * sin(i * 83)
      p.body.play(reduce ? 2 : time, p.signal, i * 1.618)
    })
    for (const [id, a] of this.actors)
      if (!guestIds.has(id)) {
        this.scene.remove(a.group)
        this.free[a.kind].push(a)
        this.actors.delete(id)
      }
    for (const v of g.guests) {
      let a = this.actors.get(v.id)
      if (!a) {
        a = this.free[v.kind].pop() || this.createActor(v.kind)
        this.scene.add(a.group)
        this.actors.set(v.id, a)
      }
      const flying = !!species[v.kind].fly
      a.group.position.set(...asPoint(v.pos, 0.004))
      const size =
        (v.mini ? 0.727 : v.kind === 7 ? 1.378 : 1.052) * (reduce ? 1 : Math.min(1, 0.22 + 0.124 * v.age))
      a.group.scale.setScalar(size)
      a.group.rotation.y = g.board.trails[v.door].angle(v.s)
      a.body.root.position.y = flying ? (v.chant ? 0.456 : 0.263) : 0
      a.body.play(reduce ? 1.54 : time * (v.chill ? 0.691 : v.chant ? 1.61 : 1), v.hit / 6, v.id)
    }
    l.web.render(this.scene, this.camera)
  }
  dispose() {
    this.lights.sun.shadow.dispose()
    release(this.scene)
    for (const form of this.forms.values()) release(form.model)
    this.shadowMat.dispose()
    this.map.dispose()
  }
}
