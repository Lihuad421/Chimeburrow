import * as T from 'three'
import { pi, feather, release } from './clay.ts'
import { keeper } from './keeper.ts'
import { instrument } from './botany.ts'
import { Visitor } from './visitors.ts'

/** Regenerate the interface portraits directly from the game meshes. */
export function portraits() {
  const cell = 256,
    cols = 6
  const f = feather(),
    canvas = document.createElement('canvas')
  canvas.width = cols * cell
  canvas.height = 3 * cell
  const ctx = canvas.getContext('2d')!
  const painter = new T.WebGLRenderer({ antialias: true, alpha: true })
  painter.setSize(cell, cell)
  const c = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 40)
  for (let i = 0; i < 18; i++) {
    const s = new T.Scene()
    const character =
      i < 6 ? instrument(i, 1, 0, f) : i < 14 ? new Visitor(i - 6).spawn() : keeper(i - 14, f)
    character.play(i === 9 || i === 13 ? 1.462 : 1.122, 0.02, i * 0.414)
    character.root.traverse((o) => {
      if (o instanceof T.Sprite) o.visible = false
    })
    character.root.rotation.y =
      i >= 14 ? 0.016 : i === 8 ? -0.792 : i === 7 ? -0.593 : i === 9 || i === 13 ? -0.081 : -0.28
    const size =
      i < 6 ? 1.352 : i < 14 ? [0.588, 0.846, 0.83, 1.213, 0.726, 0.766, 0.914, 1.305][i - 6] : 1.071
    const focus =
      i < 6 ? 1.043 : i < 14 ? (i === 13 ? 0.652 : i === 9 ? 0.653 : i === 11 ? 0.568 : 0.481) : 1.621
    const angle = i === 9 || i === 13 ? pi * 0.153 : i >= 14 ? 0.025 : 0.276
    c.position.set(0, focus + 7 * Math.sin(angle), 7 * Math.cos(angle))
    c.lookAt(0, focus, 0)
    c.zoom = 1 / size
    c.updateProjectionMatrix()
    s.add(character.root, new T.HemisphereLight(0xfffbe6, 0xdcc2ed, 1.96))
    const sun = new T.DirectionalLight(0xffe5bd, 2.37)
    sun.position.set(-5, 7, 4)
    const rim = new T.DirectionalLight(0xffe672, 2.86)
    rim.position.set(2, 4, -7)
    s.add(sun, rim)
    painter.render(s, c)
    ctx.drawImage(painter.domElement, (i % cols) * cell, Math.floor(i / cols) * cell)
    release(s)
  }
  painter.dispose()
  return canvas.toDataURL('image/webp', 0.93)
}
