import { Garden, priceFor } from './garden.ts'
import type { RecordBook } from './garden.ts'
import { read, save, remember, settle, stars, unlockCost } from './diary.ts'
import { Pages } from './pages.ts'
import type { Page } from './pages.ts'
import { Field, dialog } from './field.ts'
import { clamp, has, shift, STEP } from './catalog.ts'
import { groves, runTitle } from './trails.ts'
import { Workshop } from './workshop.ts'
import type { Run, Setlist } from './trails.ts'
import { button as b, mark } from './marks.ts'
import { Studio, download } from './studio.ts'
import { Jukebox } from './jukebox.ts'
import { fromGarden, pitch } from './score.ts'
import { Collection, Island, Lens } from './lens.ts'
import { Traces } from './traces.ts'

const host = document.getElementById('game')!,
  ui = document.getElementById('ui')!
const surface = document.getElementById('scene') as HTMLCanvasElement
const layer = document.createElement('canvas')
layer.id = 'traces'
layer.setAttribute('aria-hidden', 'true')
host.insertBefore(layer, ui)
const notice = document.createElement('div')
notice.className = 'notice'
notice.role = 'status'
host.append(notice)
const overlay = new Traces(layer),
  m = read(),
  menu = new Pages(m),
  l = menu.say
const music = new Jukebox(),
  studio = new Studio(menu, music)
const maker = new Workshop(menu)
let screen: Page = 'foyer',
  lens: Lens | undefined,
  field: Field | undefined,
  island: Island | undefined,
  book: Collection | undefined
let angleKick = 0,
  noticeId = 0,
  hasWarned = false,
  pending: Run | undefined
let menuError = false,
  elapsed = 0,
  updating = false,
  clock = 0
const refreshSound = () => music.settings(m.quiet, m.music, m.effects)
refreshSound()
function toast(message: string) {
  notice.textContent = message
  notice.classList.add('show')
  window.clearTimeout(noticeId)
  noticeId = window.setTimeout(() => notice.classList.remove('show'), 2620)
}
function write() {
  if (!save(m) && !hasWarned) {
    hasWarned = true
    toast(
      l(
        '浏览器存储不可用。本次进度只保留到关页。',
        'Storage unavailable. This tab can keep playing without saves.',
      ),
    )
  }
}
function lockIn() {
  if (field) remember(m, field.game)
  write()
}
function blocked() {
  return dialog(
    l('需要 WebGL 2', 'WebGL 2 needed'),
    `<p>${l('浏览器未能创建 3D 场景。请在支持 WebGL 2 的浏览器中开启硬件加速，或先试一试乐房。', 'This browser could not create the scene. Enable hardware acceleration in a WebGL 2 browser. The song studio is still available.')}</p>${b('studio', l('前往乐房', 'Song studio'), 'pine', 'notes')}`,
  )
}
function earlier(run: Run) {
  const record = m.saved[run.mode]!
  return dialog(
    l('这条路还有进度', 'A journey is in progress'),
    `<p>${runTitle(record.run, m.lang)} · ${l('第 ' + (record.wave + 1) + ' 波', 'Wave ' + (record.wave + 1))}</p>
  <div class="pausemenu">${b('continue:' + run.mode, l('继续这场守夜', 'Continue the saved run'), 'pine', 'play')}
  ${b('replace', l('替换存档并重新开始', 'Replace save and start over'), 'line', 'rotate')}
  ${b('dismiss', l('取消', 'Cancel'), 'textbtn')}</div>`,
  )
}
function paint() {
  const prev = ui.querySelector<HTMLElement>('.scrollpage')?.scrollTop
  document.documentElement.lang = m.lang ? 'en' : 'zh-CN'
  document.documentElement.classList.toggle('reduced', m.reduce)
  host.dataset.live = screen
  ui.dataset.screen = screen
  let content = ''
  switch (screen) {
    case 'foyer':
      content = menu.home()
      break
    case 'atlas':
      content = menu.atlas()
      break
    case 'modes':
      content = menu.extraPage()
      break
    case 'medals':
      content = menu.achievements()
      break
    case 'library':
      content = menu.library()
      break
    case 'settings':
      content = menu.options()
      break
    case 'howto':
      content = menu.help()
      break
    case 'studio':
      content = studio.html()
      break
    case 'workshop':
      content = maker.html()
      break
    case 'loading':
      content = `<div class="loading">${mark('bud')}<b>${l('森林正在调音…', 'Tuning the forest…')}</b></div>`
      break
    case 'field':
      if (field) content = field.body()
      break
  }
  ui.innerHTML = content + (menuError ? blocked() : pending ? earlier(pending) : '')
  if (prev) {
    const scroll = ui.querySelector('.scrollpage')
    if (scroll) scroll.scrollTop = prev
  }
  if (screen === 'studio') studio.cursor()
  if (field && island && screen === 'field') {
    field.refresh()
    fit()
  }
  if (screen === 'workshop') fit()
  if (ui.querySelector('[role="dialog"]'))
    ui.querySelectorAll<HTMLElement>(
      ':scope > .page,:scope > .foyer,.editor,.field-top,.lower,#patch',
    ).forEach((x) => (x.inert = true))
}
function fit() {
  if (!lens) return
  lens.fit(m.quality)
  overlay.fit(lens)
  if (screen === 'workshop' && island) maker.frame(island, lens)
  if (island && field) {
    field.layout()
    island.frame(lens, field.lastTop, field.lastBottom)
    field.place(island)
    if (field.overlay) {
      island.draw(lens, clock, 0, m.reduce)
      overlay.paint(island, clock, 0, field.cursor, m.reduce, field.overlay === 'photo')
    }
  }
}
function drawBook() {
  if (!book || !lens) return
  const stage = document.getElementById('showpiece')
  if (!stage) return
  book.draw(lens, clock, angleKick, stage.getBoundingClientRect(), m.reduce)
}
function openBook(index: number, style = false) {
  try {
    lens ??= new Lens(surface)
    menu.index = (index + 15) % 15
    if (!style) menu.branch = 0
    book?.dispose()
    book = new Collection(menu.index, m.cloak, menu.branch ? 3 : 0, menu.branch)
    angleKick = 0.191
    paint()
    fit()
    drawBook()
  } catch (err) {
    renderError(err)
  }
}
function cleanup() {
  maker.drag = undefined
  island?.dispose()
  book?.dispose()
  book = undefined
  field = undefined
  island = undefined
  overlay.clear()
  if (lens) {
    lens.web.clear()
    lens.web.renderLists.dispose()
  }
}
function go(next: Page) {
  window.clearTimeout(noticeId)
  notice.classList.remove('show')
  if (screen === 'studio') studio.stop()
  pending = undefined
  menuError = false
  if (island || book || field) cleanup()
  screen = next
  music.reset()
  if (next === 'library') {
    openBook(menu.index)
    return
  }
  if (next === 'workshop') {
    drawDesign('changed')
    return
  }
  paint()
}
function drawDesign(result: 'idle' | 'changed' | 'reject') {
  if (screen !== 'workshop') return
  if (result === 'reject')
    toast(
      l('路标太近或小径过长。请给乐器留些空地。', 'Space the markers out and leave some planting room.'),
    )
  if (result === 'changed') {
    try {
      lens ??= new Lens(surface)
      island?.dispose()
      island = new Island(new Garden(maker.run), m.cloak, m.quality)
    } catch (err) {
      renderError(err)
      return
    }
    write()
  }
  paint()
}
function renderError(err: unknown) {
  console.warn('Scene unavailable', err)
  cleanup()
  screen = 'foyer'
  menuError = true
  paint()
}
function start(run: Run, record?: RecordBook, force = false) {
  if (updating) return
  if (!record && !force && m.saved[run.mode]) {
    pending = run
    paint()
    return
  }
  if (run.mode === 'story' && !menu.unlocked(run.stage)) return
  updating = true
  go('loading')
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      try {
        lens ??= new Lens(surface)
        const game = new Garden(run, record)
        island = new Island(game, m.cloak, m.quality)
        field = new Field(menu, game)
        menu.level = run.stage
        elapsed = 0
        screen = 'field'
        music.reset()
        paint()
        fit()
        island.draw(lens, clock, 0, m.reduce)
        lockIn()
      } catch (err) {
        renderError(err)
      } finally {
        updating = false
      }
    }),
  )
}
function continueSaved(mode?: Setlist) {
  const slot = m.saved[mode || m.latest || 'story']
  if (slot) start(slot.run, slot)
}
function snap() {
  if (!lens || !island || !field) return
  island.draw(lens, clock, 0, m.reduce)
  const canvas = document.createElement('canvas')
  canvas.width = surface.width
  canvas.height = surface.height
  const c = canvas.getContext('2d')!
  c.drawImage(surface, 0, 0)
  c.drawImage(layer, 0, 0, canvas.width, canvas.height)
  canvas.toBlob((blob) => {
    if (blob) download('Chimeburrow-' + (menu.level + 1) + '.png', blob)
  })
}
function preview() {
  if (!field) return
  music.current = fromGarden(field.game.plants, field.game.board.tempo, field.game.board.season)
  music.reset()
  field.previewBeat = -1
}
function signal() {
  if (!field || !island) return
  const g = field.game
  for (const e of g.cues) {
    island.signal(e)
    overlay.cue(e, m.speed)
  }
  music.paint(g.cues, g.board.season, m.speed)
  g.cues.length = 0
}
function advance() {
  if (!field || !island) return
  const f = field,
    g = f.game
  g.step()
  signal()
  if (g.phase !== 'march') {
    f.reset()
    elapsed = 0
    if (g.phase === 'lost' || g.phase === 'won') {
      f.newBadges = settle(m, g).map((a) => a.name[m.lang])
      write()
    } else if (g.phase === 'choose') lockIn()
    paint()
  }
}
function play(action: string, i: number) {
  if (!field || !island) return
  const f = field,
    g = f.game,
    u = f.cursor,
    t = f.active
  const planning = g.phase === 'plan'
  const modal = f.overlay
  const after = () => {
    if (g.phase === 'plan') {
      island!.sync()
      lockIn()
      if (f.cursor.preview) preview()
    }
    paint()
  }
  if (action === 'dismiss') {
    if (modal === 'nighthelp' || modal === 'photo' || modal === 'again' || modal === 'leave')
      f.overlay = 'pause'
    else f.overlay = ''
    paint()
    return
  }
  if (action === 'pause') {
    f.overlay = modal === 'pause' ? '' : 'pause'
    paint()
    return
  }
  if (['visitors', 'gifts', 'nighthelp', 'photo', 'leave', 'again'].includes(action)) {
    f.overlay = action as typeof f.overlay
    paint()
    return
  }
  if (action === 'picture') {
    snap()
    return
  }
  if (action === 'retry') {
    start(g.run, undefined, true)
    return
  }
  if (action === 'depart') {
    if (planning) lockIn()
    go('foyer')
    return
  }
  if (action === 'advance' && g.phase === 'won' && g.run.stage < 11) {
    start({ ...g.run, stage: g.run.stage + 1 })
    return
  }
  if (action === 'return-editor') {
    go('workshop')
    return
  }
  if (action === 'song-result' && m.last) {
    studio.command('song-load', 0, 0)
    write()
    go('studio')
    return
  }
  if (action === 'choose' && g.choose(i)) {
    f.reset()
    lockIn()
    music.hit(0, 77)
    paint()
    return
  }
  if (action === 'branch' && modal === 'which') {
    if (t && g.improve(t.spot, i)) {
      f.overlay = ''
      music.hit(3, 62)
      music.hit(0, 69, 1, 0.121)
      after()
    }
    return
  }
  if (modal) return
  if (action === 'speed') {
    m.speed = (m.speed % 3) + 1
    write()
    paint()
    return
  }
  if (!planning) {
    if (g.phase !== 'march') return
    if (action === 'disrupt') {
      const threat = g.chanter
      if (threat && g.lantern(threat.pos)) {
        u.cast = false
        u.point = undefined
        signal()
        paint()
      }
    } else if (action === 'cast' && g.fuel >= 1 && !g.countDown) {
      u.cast = !u.cast
      u.point = undefined
      paint()
    } else if (action === 'encore' && g.encore()) {
      u.cast = false
      island.keeperKick = 1
      signal()
      music.hit(0, 81)
      paint()
    } else if (action === 'unpick') {
      u.cast = false
      paint()
    }
    return
  }
  const place = (spot: number, kind: number) => {
    if (!g.plant(spot, kind)) {
      toast(l('蜜露不足。可回收其他植株。', 'Need more dew. Try refunding a plant.'))
      return
    }
    f.reset()
    if (f.intro && g.plants.length === 1) f.cursor.pick = f.hintKind
    music.hit(kind, pitch(kind, g.board.season, 0))
    after()
  }
  switch (action) {
    case 'pick': {
      if (i >= g.unlock || i < 0) return
      if (u.selection >= 0 && !t) {
        place(u.selection, i)
        return
      }
      const active = u.pick === i
      f.reset()
      f.cursor.pick = active ? -1 : i
      if (!active) music.hit(i, pitch(i, g.board.season, 0), 0.71)
      break
    }
    case 'spot': {
      if (u.moving && t) {
        if (g.move(t.spot, i)) {
          f.reset()
          f.cursor.selection = i
          after()
        } else {
          u.moving = false
          paint()
        }
        return
      }
      if (!g.on(i) && u.pick >= 0) {
        place(i, u.pick)
        return
      }
      if (!g.on(i) && u.help && u.selection < 0 && i === f.hintSpot) {
        place(i, f.hintKind)
        return
      }
      const same = u.selection === i
      f.reset()
      f.cursor.selection = same ? -1 : i
      break
    }
    case 'move':
      if (t) u.moving = !u.moving
      break
    case 'sell':
      if (t && g.sell(t.spot)) {
        f.reset()
        after()
      }
      return
    case 'unpick':
      f.reset()
      break
    case 'up': {
      if (!t || g.dew < priceFor(t)) break
      if (t.level === 1) f.overlay = 'which'
      else if (g.improve(t.spot)) {
        music.hit(0, 74)
        after()
        return
      }
      break
    }
    case 'aim':
      if (t && g.focus(t.spot)) lockIn()
      break
    case 'note': {
      if (!t) break
      if (has(t.mask, i)) {
        f.dragBeat = f.dragBeat === i ? -1 : i
        music.hit(t.kind, pitch(t.kind, g.board.season, i))
      } else if (f.dragBeat >= 0) {
        g.tune(t.spot, t.mask ^ (1 << f.dragBeat) ^ (1 << i))
        f.dragBeat = -1
        music.hit(t.kind, pitch(t.kind, g.board.season, i))
        after()
        return
      } else toast(l('先点亮拍，再点空拍', 'Select a lit step first'))
      break
    }
    case 'shift':
    case 'auto': {
      if (!t) break
      const mask = action === 'shift' ? shift(t.mask, i) : g.recommend(t.spot, t.kind)
      g.tune(t.spot, mask)
      f.dragBeat = -1
      after()
      return
    }
    case 'preview':
      if (!g.plants.length) return
      u.preview = !u.preview
      preview()
      break
    case 'launch':
      if (!g.plants.some((p) => p.kind !== 4)) {
        toast(l('先种下能攻击的乐器', 'Plant an attacking instrument first'))
        return
      }
      if (f.intro) m.intro = true
      lockIn()
      if (g.launch()) {
        f.reset()
        music.reset()
        elapsed = 0
        music.hit(4, 43)
        music.hit(0, 67, 0.7, 0.116)
        overlay.clear()
        paint()
        return
      }
      break
  }
  paint()
}
function handle(value: string) {
  const [action, idx, sub] = value.split(':'),
    i = Number(idx),
    j = Number(sub)
  if (updating) return
  music.unlock()
  if (
    ![
      'song-cell',
      'song-sample',
      'song-play',
      'spot',
      'pick',
      'note',
      'preview',
      'up',
      'branch',
      'shift',
      'mute',
      'speed',
    ].includes(action)
  )
    music.hit(3, 65, 0.19)
  if (action === 'mute') {
    m.quiet = !m.quiet
    refreshSound()
    write()
    paint()
    return
  }
  if (action === 'fullscreen') {
    const p = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.()
    if (p) p.catch(() => toast(l('当前浏览器无法切换全屏', 'Fullscreen is unavailable')))
    else toast(l('当前浏览器无法切换全屏', 'Fullscreen is unavailable'))
    return
  }
  if (screen === 'field') {
    play(action, i)
    return
  }
  if (action === 'workshop') {
    go('workshop')
    return
  }
  if (screen === 'workshop' && action.startsWith('layout-')) {
    if (action === 'layout-play') start(maker.run)
    else if (action === 'layout-open' || action === 'layout-save') maker.command(action)
    else drawDesign(maker.command(action))
    return
  }
  if (action.startsWith('song-')) {
    studio.command(action, i, j)
    if (action === 'song-copy') toast(l('已复制本小节', 'Bar copied'))
    if (action === 'song-load' && m.last) toast(l('最近的布阵已载入', 'Garden score loaded'))
    write()
    paint()
    return
  }
  if (action === 'import-song') {
    document.getElementById('sheet')?.click()
    return
  }
  if (action === 'dismiss') {
    menuError = false
    pending = undefined
    paint()
    return
  }
  if (action === 'replace' && pending) {
    start(pending, undefined, true)
    return
  }
  if (action === 'continue') {
    continueSaved(idx as Setlist)
    return
  }
  if (action === 'resume-saved') {
    continueSaved()
    return
  }
  if (action === 'back') {
    go('foyer')
    return
  }
  if (['atlas', 'library', 'studio', 'settings', 'modes', 'medals', 'howto'].includes(action)) {
    if (action === 'atlas')
      menu.level = m.stars.every(Boolean)
        ? 11
        : Math.max(
            0,
            m.stars.findIndex((n) => !n),
          )
    if (action === 'studio') {
      music.current = m.score
      studio.bar = 0
      studio.stop()
    }
    go(action as Page)
    return
  }
  switch (action) {
    case 'lang':
      m.lang = m.lang ? 0 : 1
      break
    case 'language':
      m.lang = i ? 1 : 0
      break
    case 'quality':
      m.quality = i
      break
    case 'audio':
      m.quiet = !!i
      refreshSound()
      break
    case 'reduce':
      m.reduce = !!i
      break
    case 'difficulty':
      m.difficulty = i
      break
    case 'level':
      menu.level = i
      break
    case 'travel':
      menu.level = (menu.level + i + 12) % 12
      break
    case 'extra':
      menu.extra = i
      break
    case 'random':
      menu.seed = 100000 + Math.floor(Math.random() * 900000)
      break
    case 'go':
      start({
        mode: 'story',
        stage: screen === 'foyer' ? 0 : menu.level,
        difficulty: m.difficulty,
        seed: 0,
      })
      return
    case 'begin-extra':
      if (menu.extra === 2) {
        const code = document.querySelector<HTMLInputElement>('#seed')?.value || ''
        if (!/^\d{1,8}$/.test(code)) {
          toast(l('请输入 1 到 8 位数字', 'Enter one to eight digits'))
          return
        }
        menu.seed = Number(code)
      }
      start(menu.run())
      return
    case 'show':
      openBook(i)
      return
    case 'browse':
      openBook(menu.index + i)
      return
    case 'crown':
      menu.branch = i
      openBook(14, true)
      return
    case 'spec':
      menu.branch = menu.branch === i ? 0 : i
      openBook(menu.index, true)
      return
    case 'coat':
      if (stars(m) >= unlockCost[i]) {
        m.cloak = i
        write()
        openBook(0, true)
      }
      return
    default:
      return
  }
  write()
  paint()
}

let turning: { pointer: number; x: number; y: number; moved: number } | undefined
ui.addEventListener('click', (e) => {
  const target = e.target as HTMLElement
  const el = target.closest<HTMLButtonElement>('button[data-action]')
  if (el) {
    if (!el.disabled) handle(el.dataset.action!)
    return
  }
  if (field && island && !field.overlay && !target.closest('.lower,.field-top,.veil')) {
    if (field.cursor.cast) {
      const p = island.worldAt(e.clientX, e.clientY)
      if (field.game.lantern(p)) {
        field.cursor.cast = false
        signal()
        paint()
      } else toast(l('瞄准岛上的地面', 'Aim at the island'))
    } else if (field.active || field.cursor.pick >= 0 || field.cursor.selection >= 0) play('unpick', 0)
  }
})
ui.addEventListener('pointerdown', (e) => {
  music.unlock()
  const target = e.target as HTMLElement
  if (screen === 'workshop' && island && !pending) {
    const pin = target.closest<HTMLElement>('[data-knot]')
    if (pin && maker.start(e, Number(pin.dataset.knot), island)) {
      e.preventDefault()
      ui.setPointerCapture(e.pointerId)
    }
    return
  }
  if (!book || !target.closest('#showpiece') || target.closest('button')) return
  turning = { pointer: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }
  ui.setPointerCapture(e.pointerId)
})
ui.addEventListener('pointermove', (e) => {
  if (screen === 'workshop' && island) maker.move(e, island)
  if (book && turning && turning.pointer === e.pointerId) {
    const dx = e.clientX - turning.x,
      dy = e.clientY - turning.y
    turning.moved += Math.abs(dx) + Math.abs(dy)
    book.angle += dx * 0.014
    book.tilt = clamp(book.tilt + dy * 0.006, -0.31, 0.66)
    if (turning.moved > 4) book.idle = false
    turning.x = e.clientX
    turning.y = e.clientY
  }
  if (field && island && !field.overlay) {
    if (field.cursor.cast) field.cursor.point = island.worldAt(e.clientX, e.clientY)
    const s = (e.target as HTMLElement).closest<HTMLButtonElement>('.spot')
    field.cursor.hovering = s ? Number(s.dataset.action!.split(':')[1]) : -1
  }
})
ui.addEventListener('pointerup', (e) => {
  if (screen === 'workshop' && maker.drag?.id === e.pointerId) {
    if (island) maker.move(e, island)
    drawDesign(maker.drop(e))
    return
  }
  if (book && turning && turning.pointer === e.pointerId && turning.moved < 6) {
    angleKick = 1
    if (menu.index > 0 && menu.index <= 6) music.hit(menu.index - 1, pitch(menu.index - 1, 0, 0))
    else music.hit(3, menu.index === 0 ? 62 : 53)
  }
  turning = undefined
})
ui.addEventListener('pointercancel', () => {
  turning = undefined
  if (maker.drag) {
    maker.drag = undefined
    paint()
  }
})
ui.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement
  if (t.id === 'seed' && /^\d{1,8}$/.test(t.value)) {
    menu.seed = Number(t.value)
    const label = document.querySelector('.run-card h3')
    if (label) label.textContent = groves[menu.run().stage].name[m.lang]
  }
  const name = t.dataset.slider
  if (name === 'effects' || name === 'music') {
    m[name] = Number(t.value) / 100
    refreshSound()
    write()
    if (t.nextElementSibling) t.nextElementSibling.textContent = t.value
  }
})
ui.addEventListener('change', async (e) => {
  const input = e.target as HTMLInputElement
  if (input.id === 'blueprint' && input.files?.[0] && screen === 'workshop') {
    try {
      const file = input.files[0]
      if (file.size > 915) throw Error('Long map')
      const raw = await file.text()
      if (document.getElementById('blueprint') !== input) return
      drawDesign(maker.accept(raw))
      toast(l('已读入小径', 'Map opened'))
    } catch {
      toast(l('无法读取这份 .grove 地图', 'Invalid .grove map'))
    }
    input.value = ''
    return
  }
  if (input.id === 'sheet' && input.files?.[0]) {
    try {
      const file = input.files[0]
      if (file.size > 1900) throw Error('Long file')
      studio.accept(await file.text())
      write()
      paint()
      toast(l('已读入乐谱', 'Score opened'))
    } catch {
      toast(l('无法读取这份 .dew 乐谱', 'Invalid .dew score'))
    }
    input.value = ''
  }
})
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || updating || e.repeat) return
  if ((e.target as HTMLElement)?.tagName === 'INPUT') {
    if (e.code === 'Escape') (e.target as HTMLElement).blur()
    return
  }
  if (e.code === 'Escape') {
    if (pending || menuError) handle('dismiss')
    else if (field) {
      if (field.overlay) handle('dismiss')
      else if (field.game.phase === 'choose' || ['lost', 'won'].includes(field.game.phase)) return
      else if (field.cursor.cast || field.cursor.selection >= 0 || field.cursor.pick >= 0)
        handle('unpick')
      else handle('pause')
    } else if (screen !== 'foyer') handle('back')
    return
  }
  if (pending || menuError) return
  if (e.code === 'KeyM') {
    handle('mute')
    return
  }
  if (screen === 'workshop' && island && !maker.drag) {
    if (e.code === 'KeyZ') handle(e.shiftKey ? 'layout-redo' : 'layout-undo')
    else if (e.code === 'Delete') handle('layout-cut')
    else if (e.code === 'Space') {
      e.preventDefault()
      handle('layout-play')
    } else if (e.code.startsWith('Arrow')) {
      e.preventDefault()
      const x = e.code === 'ArrowLeft' ? -0.3 : e.code === 'ArrowRight' ? 0.3 : 0
      const y = e.code === 'ArrowUp' ? -0.3 : e.code === 'ArrowDown' ? 0.3 : 0
      drawDesign(island.portrait ? maker.nudge(-y, x) : maker.nudge(x, y))
    }
    return
  }
  if (field && !field.overlay) {
    if (field.game.phase === 'plan' && /^Digit[1-6]$/.test(e.code))
      handle('pick:' + (Number(e.code.slice(-1)) - 1))
    else if (field.game.phase === 'plan' && e.code === 'KeyR') handle('preview')
    else if (e.code === 'Space' && ['plan', 'march'].includes(field.game.phase)) {
      e.preventDefault()
      handle(field.working ? 'pause' : 'launch')
    } else if (field.working && e.code === 'KeyQ') handle('cast')
    else if (field.working && e.code === 'KeyE') handle('encore')
    else if (e.code === 'KeyF' && ['plan', 'march'].includes(field.game.phase)) handle('speed')
  } else if (field?.overlay === 'pause' && e.code === 'Space') {
    e.preventDefault()
    handle('dismiss')
  } else if (screen === 'studio' && e.code === 'Space') {
    e.preventDefault()
    handle('song-play')
  } else if (screen === 'library' && ['ArrowLeft', 'ArrowRight'].includes(e.code))
    handle('browse:' + (e.code === 'ArrowLeft' ? -1 : 1))
})
window.addEventListener('resize', fit)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && field?.working) {
    field.overlay = 'pause'
    paint()
  }
  if (document.hidden) write()
  music.hush(document.hidden)
})
surface.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  if (field?.working) field.overlay = 'pause'
  write()
  toast(l('显卡上下文丢失，重新打开后可继续', 'Graphics interrupted. Reopen to resume.'))
})
surface.addEventListener('webglcontextrestored', () => location.reload())
function update(dt: number) {
  if (document.hidden) return
  if (!field?.overlay) clock += dt
  if (field && island && lens) {
    const f = field
    if (f.working) {
      elapsed += dt * m.speed
      while (elapsed >= 1 / STEP && f.working) {
        elapsed -= 1 / STEP
        advance()
      }
      f.refresh()
    } else if (!f.overlay && f.cursor.preview && f.game.phase === 'plan') {
      const beat = music.idle('studio')
      if (beat >= 0 && f.previewBeat !== beat % 8) {
        f.previewBeat = beat % 8
        for (const p of f.game.plants)
          if (has(p.mask, beat)) {
            island.signal({ type: 'note', kind: p.kind, spot: p.spot, beat, answer: false })
          }
        f.refresh()
      }
    }
    if (!f.overlay) {
      lens.pace(dt)
      lens.fit(m.quality)
      island.draw(lens, clock, dt, m.reduce)
      overlay.paint(island, clock, dt, f.cursor, m.reduce)
    }
  } else if (screen === 'workshop' && island && lens) {
    lens.pace(dt)
    lens.fit(m.quality)
    island.draw(lens, clock, dt, m.reduce)
    music.idle('menu')
  } else if (book) {
    angleKick = Math.max(0, angleKick - dt * 1.43)
    drawBook()
    music.idle('menu')
  } else if (screen === 'studio') {
    if (studio.frame()) paint()
  } else if (screen !== 'loading') music.idle('menu')
}
let prev = performance.now()
function frame(now: number) {
  const dt = Math.min(0.25, Math.max(0, (now - prev) / 1000))
  prev = now
  update(dt)
  requestAnimationFrame(frame)
}
paint()
requestAnimationFrame(frame)
