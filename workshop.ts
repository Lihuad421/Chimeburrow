import { clamp, verses } from './catalog.ts'
import type { P } from './catalog.ts'
import {
  copyDesign,
  starter,
  validDesign,
  minPins,
  maxPins,
  weather,
  climate,
  Trail,
  workshopRun,
  readDesign,
} from './trails.ts'
import type { Design } from './trails.ts'
import type { Pages } from './pages.ts'
import type { Island } from './lens.ts'
import { button as b, mark, round } from './marks.ts'
import { download } from './studio.ts'

type Drag = { id: number; start: P; from: P; value: Design }
type Result = 'changed' | 'reject' | 'idle'
const clone = copyDesign

/** Rebuild the mesh only when the pointer lifts. During a drag the overlay
 * samples the same Catmull–Rom curve as the game. Keep undo records independent
 * of the blueprint embedded in a saved run. */
export class Workshop {
  menu: Pages
  past: Design[] = []
  future: Design[] = []
  selected = 4
  drag?: Drag
  constructor(menu: Pages) {
    this.menu = menu
  }
  get design() {
    return this.menu.m.design
  }
  get run() {
    return workshopRun(this.design)
  }
  get last() {
    return this.design.knots.length - 1
  }
  get endpoint() {
    return this.selected === 0 || this.selected === this.last
  }
  get shown() {
    return this.drag?.value ?? this.design
  }
  private replace(d: Design) {
    this.menu.m.design = clone(d)
    this.selected = clamp(this.selected, 0, this.last)
  }
  private apply(d: Design): Result {
    if (JSON.stringify(this.design) === JSON.stringify(d)) return 'idle'
    if (!validDesign(d)) return 'reject'
    this.future.length = 0
    if (this.past.length >= 40) this.past.shift()
    this.past.push(clone(this.design))
    this.replace(d)
    return 'changed'
  }
  accept(text: string) {
    const result = this.apply(readDesign(text))
    if (result === 'changed') this.selected = 1
    return result
  }
  private set(d: Design, i: number, x: number, y: number) {
    const round = (v: number) => Math.round(v * 10) / 10
    d.knots[i] = [
      i === 0 || i === this.last ? d.knots[i][0] : round(clamp(x, -8.6, 7.4)),
      round(clamp(y, -3.9, 3.9)),
    ]
  }
  nudge(x: number, z: number) {
    const d = clone(this.design),
      [u, v] = d.knots[this.selected]
    this.set(d, this.selected, u + x, v + z)
    return this.apply(d)
  }
  command(action: string): Result {
    const d = clone(this.design),
      i = this.selected
    switch (action) {
      case 'layout-save': {
        const file = new Blob([JSON.stringify(d)], { type: 'application/json' })
        download('Chimeburrow-' + this.run.seed + '.grove', file)
        return 'idle'
      }
      case 'layout-open':
        document.getElementById('blueprint')?.click()
        return 'idle'
      case 'layout-season':
        d.season = (d.season + 1) % 4
        break
      case 'layout-sky':
        d.sky = (d.sky + 1) % weather.length
        break
      case 'layout-tempo':
        d.tempo = d.tempo === 10 ? 13 : d.tempo - 1
        break
      case 'layout-reset':
        return this.apply(starter())
      case 'layout-mirror':
        d.knots = d.knots.map(([x, y]) => [x, -y])
        break
      case 'layout-undo': {
        const old = this.past.pop()
        if (!old) return 'idle'
        this.future.push(clone(this.design))
        this.replace(old)
        return 'changed'
      }
      case 'layout-redo': {
        const next = this.future.pop()
        if (!next) return 'idle'
        this.past.push(clone(this.design))
        this.replace(next)
        return 'changed'
      }
      case 'layout-cut':
        if (this.endpoint || d.knots.length <= minPins) return 'idle'
        d.knots.splice(i, 1)
        break
      case 'layout-add': {
        if (d.knots.length >= maxPins) return 'idle'
        const next = i === this.last ? i : i + 1
        const [ax, ay] = d.knots[next - 1],
          [bx, by] = d.knots[next]
        d.knots.splice(next, 0, [0, 0])
        const theta = Math.atan2(by - ay, bx - ax)
        // The centre of a short segment can overlap a marker. Try a small elbow.
        for (const offset of [0, 0.8, -0.8, 1.35, -1.35, 1.89, -1.89]) {
          const x = (ax + bx) / 2 - Math.sin(theta) * offset,
            z = (ay + by) / 2 + Math.cos(theta) * offset
          d.knots[next] = [
            Math.round(clamp(x, -8.6, 7.4) * 10) / 10,
            Math.round(clamp(z, -3.9, 3.9) * 10) / 10,
          ]
          if (validDesign(d)) {
            this.selected = next
            return this.apply(d)
          }
        }
        return 'reject'
      }
      default:
        return 'idle'
    }
    return this.apply(d)
  }
  start(e: PointerEvent, i: number, w: Island) {
    if (this.drag || !this.design.knots[i] || e.button !== 0) return false
    this.selected = i
    this.drag = {
      id: e.pointerId,
      start: w.worldAt(e.clientX, e.clientY),
      from: this.design.knots[i],
      value: clone(this.design),
    }
    this.place(w)
    return true
  }
  move(e: PointerEvent, w: Island) {
    const d = this.drag
    if (!d || d.id !== e.pointerId) return
    const p = w.worldAt(e.clientX, e.clientY)
    this.set(d.value, this.selected, d.from[0] + p[0] - d.start[0], d.from[1] + p[1] - d.start[1])
    this.place(w)
  }
  drop(e: PointerEvent): Result {
    if (!this.drag || this.drag.id !== e.pointerId) return 'idle'
    const draft = this.drag.value
    this.drag = undefined
    return this.apply(draft)
  }
  place(w: Island) {
    const d = this.shown
    const road = new Trail(d.knots)
    const path = document.getElementById('ink')
    path?.setAttribute(
      'd',
      road.points
        .map((p, i) => {
          const [x, y] = w.screen(p, 0.113)
          return (i ? 'L' : 'M') + x.toFixed(2) + ',' + y.toFixed(2)
        })
        .join(''),
    )
    const size = clamp(w.pp * 0.83, 24, 52)
    document.querySelectorAll<HTMLElement>('[data-knot]').forEach((el, i) => {
      const [x, y] = w.screen(d.knots[i], 0.113)
      el.style.left = x + 'px'
      el.style.top = y + 'px'
      el.style.width = size + 'px'
      el.style.height = size + 'px'
      el.setAttribute('aria-pressed', String(i === this.selected))
    })
    const length = document.getElementById('trail-length')
    if (length) length.textContent = road.total.toFixed(1) + ' m'
  }
  frame(w: Island, l: Parameters<Island['frame']>[0]) {
    const top = document.querySelector('.maker-head')?.getBoundingClientRect().bottom || 64
    const bar = l.w < l.h ? '.editor .lower' : '.maker-tools'
    const bottom =
      innerHeight - (document.querySelector(bar)?.getBoundingClientRect().top || innerHeight - 85)
    w.frame(l, top + 4, bottom + 7)
    this.place(w)
  }
  html() {
    const d = this.design,
      m = this.menu.m,
      l = this.menu.say,
      k = m.lang
    const resume = m.saved.workshop
    const count = d.knots.length
    return `<div class="field editor">
    <svg class="tracing" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><path id="ink"/></defs><use href="#ink" stroke="#463029a1" stroke-width="5"/><use href="#ink" stroke="#fef2b5" stroke-width="2.6" stroke-dasharray="6 7"/></svg>
    <div class="markers">
     ${d.knots.map((_, i) => `<button type="button" data-knot="${i}" aria-label="${l('路标 ', 'Marker ') + (i + 1)}" class="marker ${i === 0 || i === count - 1 ? 'end' : ''}">${i === 0 ? mark('play') : i === count - 1 ? mark('home') : i}</button>`).join('')}
    </div>
    <header class="maker-head">
     <div>
      ${round('back', 'back', l('完成并返回', 'Save and go back'))}
      <section><h2>${l('绘径工坊', 'Map maker')}</h2><small>#${this.run.seed} · <b id="trail-length"></b></small></section>
     </div>
     <div class="history">
      ${round('layout-undo', 'undo', l('撤销', 'Undo'), 'mini', !this.past.length)}
      ${round('layout-redo', 'redo', l('重做', 'Redo'), 'mini', !this.future.length)}
      ${round('layout-mirror', 'rotate', l('镜像', 'Mirror'), 'mini')}
      ${round('layout-reset', 'trash', l('恢复初始小径，可撤销', 'Reset trail (undoable)'), 'mini')}
     </div>
     <div class="files">
      ${b('layout-open', `<span>${l('打开', 'Open')}</span>`, 'minor', 'upload', l('打开 .grove', 'Open .grove'))}
      ${b('layout-save', `<span>${l('导出', 'Export')}</span>`, 'minor', 'download', l('导出 .grove', 'Export .grove'))}
      ${this.menu.sound()}
     </div>
     <input type="file" accept=".grove,application/json" id="blueprint" hidden>
    </header>
    <div class="lower">
     <div class="explain">${mark('pen')}<span>${l('拖动路标重绘小路，松手后树桩会重新生长。', 'Drag markers to redraw the trail. Stumps regrow when you let go.')}</span></div>
     <div class="maker-tools table">
      <div class="tints">
       ${b('layout-season', verses[d.season].tag[k], 'setter', 'leaf', l('切换季节', 'Change season'))}
       ${b('layout-sky', weather[d.sky][k], 'setter', 'wind', climate[d.sky][k])}
       ${b('layout-tempo', Math.round(1200 / d.tempo) + ' BPM', 'setter', 'notes', l('切换节拍', 'Change tempo'))}
      </div>
      <div class="measure">
       ${round('layout-cut', 'minus', l('删除路标', 'Remove marker'), 'mini', this.endpoint || count <= minPins)}
       <strong>${count} / ${maxPins}</strong>
       ${round('layout-add', 'plus', l('在选中位置后插入', 'Insert after marker'), 'mini', count >= maxPins)}
      </div>
      <div class="send">
       ${resume ? round('continue:workshop', 'rotate', l('继续上次试玩', 'Resume saved test'), 'mini') : ''}
       ${b('layout-play', l('试玩', 'Play'), 'golden', 'play', l('试玩六波关卡', 'Play six waves'))}
      </div>
     </div>
    </div>
  </div>`
  }
}
