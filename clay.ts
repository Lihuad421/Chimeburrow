import * as T from 'three'

export type V3 = [number, number, number]
export type Paint = number | string | T.Color
export const pi = Math.PI,
  turn = pi * 2
export const { sin, cos } = Math
export function tint(a: Paint, b: Paint, t: number) {
  return new T.Color(a).lerp(new T.Color(b), t)
}
export function v(p: V3) {
  return new T.Vector3(...p)
}
export function plus([x, y, z]: V3, dx: number, dy: number, dz: number): V3 {
  return [x + dx, y + dy, z + dz]
}
export function polar(p: V3, a: number, r: number, h = 0) {
  return plus(p, sin(a) * r, h, cos(a) * r)
}
export function vec(u: T.Vector3): V3 {
  return [u.x, u.y, u.z]
}
export function pick<T>(list: T[], rng: () => number) {
  return list[Math.floor(rng() * list.length)]
}

/** Indexed, vertex-painted parts. Each moving part can have its own pivot, but
 * an entire static garden or character body can share a draw call. */
export class Clay {
  vertices: number[] = []
  colors: number[] = []
  faces: number[] = []
  point(p: V3, c: Paint) {
    const color = c instanceof T.Color ? c : new T.Color(c)
    const i = this.vertices.length / 3
    this.vertices.push(...p)
    this.colors.push(color.r, color.g, color.b)
    return i
  }
  tri(a: V3, b: V3, c: V3, color: Paint, tip: Paint = color) {
    this.faces.push(this.point(a, color), this.point(b, color), this.point(c, tip))
  }
  quad(a: number, b: number, c: number, d: number) {
    this.faces.push(a, b, c, b, d, c)
  }
  // Horizontal rings run clockwise when seen from below.
  grid(nx: number, ny: number, loop: boolean, sample: (i: number, j: number) => [V3, Paint]) {
    const start = this.vertices.length / 3,
      cols = nx + (loop ? 0 : 1)
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i < cols; i++) {
        const [p, c] = sample(i, j)
        const k = this.point(p, c)
        if (j !== ny && i < nx) {
          const next = i + 1 < cols ? k + 1 : start + j * cols
          this.quad(k, next, k + cols, next + cols)
        }
      }
  }
  ball(p: V3, r: V3 | number, c: Paint, rotate: V3 = [0, 0, 0], n = 12, light: Paint = c) {
    const [rx, ry, rz] = typeof r === 'number' ? [r, r, r] : r
    const rot = new T.Euler(...rotate),
      m = Math.max(4, Math.round(n * 0.67))
    const bands = Array.from({ length: m + 1 }, (_, j) => tint(c, light, j / m))
    this.grid(n, m, true, (i, j) => {
      const a = (turn * i) / n,
        b = (j / m - 0.5) * (pi - 0.001)
      const q = new T.Vector3(rx * cos(b) * sin(a), ry * sin(b), rz * cos(a) * cos(b)).applyEuler(rot)
      return [plus(p, q.x, q.y, q.z), bands[j]]
    })
  }
  // [height, radius, local x, local z]. Positive groove counts flute the vessel.
  lathe(
    p: V3,
    rows: [number, number, number?, number?][],
    coat: Paint | Paint[],
    n = 20,
    groove = 0,
    fold = 0,
    ripple = 0,
  ) {
    this.grid(n, rows.length - 1, true, (i, j) => {
      const [h, r, x = 0, z = 0] = rows[j],
        a = (turn * i) / n
      const scale = 1 + sin(groove * a) * fold
      return [
        plus(p, x + sin(a) * r * scale, h + sin(a * groove) * ripple * r, z + cos(a) * r * scale),
        Array.isArray(coat) ? coat[Math.min(coat.length - 1, j)] : coat,
      ]
    })
  }
  rod(a: V3, b: V3, r: number, c: Paint, r2 = r, n = 8) {
    this.tube([a, b], [r, r2], c, n)
  }
  // Parallel-transport frames avoid twists around bends. Each profile ring may
  // have its own radius and pigment for striped tails and bamboo.
  tube(path: V3[], r: number | number[], coat: Paint | Paint[], n = 9) {
    const pts = path.map(v)
    let x = new T.Vector3(1, 0, 0)
    const bases = pts.map((_, i) => {
      const d = pts[Math.min(pts.length - 1, i + 1)]
        .clone()
        .sub(pts[Math.max(0, i - 1)])
        .normalize()
      if (Math.abs(x.dot(d)) > 0.985)
        x = Math.abs(d.y) < 0.8 ? new T.Vector3(0, 1, 0) : new T.Vector3(0, 0, 1)
      const z = x.clone().cross(d).normalize()
      x = d.clone().cross(z).normalize()
      return [x, z]
    })
    this.grid(n, path.length - 1, true, (i, j) => {
      const [u, b] = bases[j],
        a = (turn * i) / n,
        R = Array.isArray(r) ? r[j] : r
      return [
        vec(
          pts[j]
            .clone()
            .addScaledVector(u, R * sin(a))
            .addScaledVector(b, R * cos(a)),
        ),
        Array.isArray(coat) ? coat[j] : coat,
      ]
    })
  }
  ring(p: V3, r: number, thick: number, c: Paint, rot: V3 = [0, 0, 0], n = 24, sides = 6) {
    const e = new T.Euler(...rot)
    this.grid(n, sides, true, (i, j) => {
      const a = (turn * i) / n,
        b = (turn * j) / sides,
        rad = r + cos(b) * thick
      const q = new T.Vector3(sin(a) * rad, sin(b) * thick, cos(a) * rad).applyEuler(e)
      return [plus(p, q.x, q.y, q.z), c]
    })
  }
  leaf(p: V3, tip: V3, w: number, arch: number, c: Paint, lit: Paint = c, vein = false) {
    const A = v(p),
      D = v(tip).sub(A),
      L = Math.max(0.01, Math.hypot(D.x, D.z))
    const side = new T.Vector3(D.z / L, 0, -D.x / L)
    const path: V3[] = []
    const point = (t: number, b: number) => {
      const swell = Math.pow(Math.max(0.001, sin(pi * t)), 0.72)
      const d = A.clone()
        .addScaledVector(D, t)
        .addScaledVector(side, b * w * swell)
      d.y += swell * (arch + (0.5 - Math.abs(b)) * w * 0.35)
      return vec(d)
    }
    this.grid(4, 6, false, (i, j) => [point(1 - j / 6, i / 2 - 1), tint(c, lit, 1 - j / 6)])
    if (vein) {
      for (let j = 1; j < 7; j++) path.push(plus(point(j / 7, 0), 0, 0.008, 0))
      this.tube(path, [0.009, 0.012, 0.012, 0.01, 0.007, 0.003], tint(lit, 0xffed9f, 0.35), 5)
    }
  }
  box(p: V3, size: V3, c: Paint, rot: V3 = [0, 0, 0]) {
    const e = new T.Euler(...rot)
    const q = (mask: number) =>
      vec(
        new T.Vector3(...size)
          .multiply(new T.Vector3(mask & 1 ? 0.5 : -0.5, mask & 2 ? 0.5 : -0.5, mask & 4 ? 0.5 : -0.5))
          .applyEuler(e)
          .add(v(p)),
      )
    for (const [a, b, d, f] of [
      [4, 5, 6, 7],
      [1, 0, 3, 2],
      [0, 4, 2, 6],
      [5, 1, 7, 3],
      [6, 7, 2, 3],
      [0, 1, 4, 5],
    ])
      this.quad(this.point(q(a), c), this.point(q(b), c), this.point(q(d), c), this.point(q(f), c))
  }
  mount(other: Clay, p: V3, scale = 1, angle = 0) {
    const offset = this.vertices.length / 3
    for (let i = 0; i < other.vertices.length; i += 3) {
      const x = other.vertices[i] * scale,
        y = other.vertices[i + 1] * scale,
        z = other.vertices[i + 2] * scale
      this.vertices.push(
        x * cos(angle) + z * sin(angle) + p[0],
        p[1] + y,
        -x * sin(angle) + z * cos(angle) + p[2],
      )
      this.colors.push(other.colors[i], other.colors[i + 1], other.colors[i + 2])
    }
    for (const i of other.faces) this.faces.push(offset + i)
  }
  geometry() {
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(this.vertices, 3))
    geom.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    geom.setIndex(this.faces)
    geom.computeVertexNormals()
    return geom
  }
  bake(m: T.Material = porcelain(), shadows = true) {
    const mesh = new T.Mesh(this.geometry(), m)
    mesh.castShadow = shadows
    mesh.receiveShadow = true
    return mesh
  }
}
export function porcelain() {
  const m = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.81,
    metalness: 0.015,
    side: T.DoubleSide,
  })
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 fiber;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfiber = position;')
    shader.fragmentShader =
      `
     varying vec3 fiber;
     float nap(vec3 p){
       p=fract(p*vec3(.1031, .1030, .0973));
       p+=dot(p,p.zyx+33.33);
       return fract((p.x+p.y)*p.z);
     }
   ` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
     #include <color_fragment>
     vec3 strand=fiber*vec3(137.,69.,105.);
     float lod=1.-smoothstep(.8,2.65,length(fwidth(strand)));
     float grain=(nap(floor(strand))-.5)*.176 + (nap(floor(strand*2.1))-.5)*.11;
     diffuseColor.rgb*=1.+grain*lod;
   `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
     float edge = pow(1.0 - max(dot(normal, normalize(vViewPosition)), 0.0), 3.0);
     outgoingLight += edge * (vec3(.052,.044,.028) + diffuseColor.rgb * .26) * smoothstep(-.7,.75,normal.y);
     #include <opaque_fragment>`,
        )
  }
  return m
}
export function canvasMap(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d')!)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  return t
}
export function feather() {
  return canvasMap(128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [t, a] of [
      [0, 1],
      [0.22, 0.79],
      [0.52, 0.32],
      [0.82, 0.06],
      [1, 0],
    ])
      g.addColorStop(t, 'rgba(255,255,255,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}
export function shade(map: T.Texture, r: number, alpha = 0.72) {
  const m = new T.Mesh(
    new T.PlaneGeometry(r * 2, r * 1.6),
    new T.MeshBasicMaterial({
      color: 0x171429,
      map,
      transparent: true,
      depthWrite: false,
      opacity: alpha,
    }),
  )
  m.rotation.x = -pi / 2
  m.position.y = 0.022
  return m
}
export function glow(map: T.Texture, p: V3, r: number, c: Paint, opacity: number) {
  const s = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color: c,
      transparent: true,
      opacity,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  s.scale.setScalar(r)
  s.position.set(...p)
  return s
}
export function release(root: T.Object3D) {
  const seen = new Set<unknown>()
  function dispose(o?: { dispose: () => void } | null) {
    if (o && !seen.has(o)) {
      seen.add(o)
      o.dispose()
    }
  }
  root.traverse((o) => {
    if (o instanceof T.InstancedMesh) dispose(o)
    const mesh = o as T.Mesh
    dispose(mesh.geometry)
    for (const mat of [mesh.material].flat()) {
      if (!mat) continue
      for (const u of Object.values(mat)) if (u instanceof T.Texture) dispose(u)
      if (mat instanceof T.ShaderMaterial)
        for (const x of Object.values(mat.uniforms)) if (x.value instanceof T.Texture) dispose(x.value)
      dispose(mat)
    }
  })
}
