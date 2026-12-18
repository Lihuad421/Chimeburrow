import { button as b, portrait, round, zero } from './marks.ts'
import { clonePiece, keyNames, midi, newPiece, pitch, readPiece, waveFile } from './score.ts'
import type { Piece } from './score.ts'
import { has, shift, voices, clamp } from './catalog.ts'
import type { Jukebox } from './jukebox.ts'
import type { Pages } from './pages.ts'

export function download(name: string, file: Blob) {
  const a = document.createElement('a'),
    url = URL.createObjectURL(file)
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 2500)
}
export class Studio {
  menu: Pages
  music: Jukebox
  bar = 0
  playing = false
  head = -1
  clip?: number[]
  history: Piece[] = []
  follow = true
  constructor(menu: Pages, music: Jukebox) {
    this.menu = menu
    this.music = music
  }
  get piece() {
    return this.menu.m.score
  }
  get row() {
    return this.piece.rows[this.bar]
  }
  private remember() {
    if (this.history.length === 40) this.history.shift()
    this.history.push(clonePiece(this.piece))
  }
  stop() {
    this.playing = false
    this.head = -1
    this.music.reset()
  }
  accept(s: string) {
    const p = readPiece(s)
    this.remember()
    this.menu.m.score = p
    this.music.current = p
    this.bar = 0
    this.stop()
  }
  command(action: string, i: number, j: number) {
    const p = this.piece,
      m = this.menu.m,
      part = this.row
    if (action === 'song-play') {
      if (this.playing) this.stop()
      else {
        this.music.reset()
        this.playing = true
        this.follow = true
        this.music.step = this.bar * 8 - 1
      }
    } else if (action === 'song-bar') {
      this.bar = i
      this.follow = false
    } else if (action === 'song-bpm') {
      this.remember()
      p.bpm = clamp(p.bpm + i, 60, 164)
    } else if (action === 'song-pitch') {
      this.remember()
      p.key = (p.key + 1) % 4
      this.music.hit(0, pitch(0, p.key, 0))
    } else if (action === 'song-cell') {
      this.remember()
      part[i] ^= 1 << j
      if (has(part[i], j)) this.music.hit(i, pitch(i, p.key, this.bar * 8 + j))
    } else if (action === 'song-sample') {
      this.music.hit(i, pitch(i, p.key, this.bar * 8))
    } else if (action === 'song-rotate') {
      this.remember()
      part[i] = shift(part[i])
    } else if (action === 'song-copy') this.clip = part.slice()
    else if (action === 'song-paste' && this.clip) {
      this.remember()
      p.rows[this.bar] = this.clip.slice()
    } else if (action === 'song-empty') {
      this.remember()
      p.rows[this.bar].fill(0)
    } else if (action === 'song-undo' && this.history.length) m.score = this.history.pop()!
    else if (action === 'song-load' && m.last) {
      this.remember()
      m.score = clonePiece(m.last)
      this.stop()
      this.bar = 0
    } else if (action === 'song-example') {
      this.remember()
      m.score = newPiece()
      this.stop()
      this.bar = 0
    } else if (action === 'song-export') {
      m.songs++
      const filename = 'Chimeburrow-' + p.bpm + 'bpm.'
      if (i === 0) download(filename + 'mid', new Blob([midi(p)], { type: 'audio/midi' }))
      if (i === 1) download(filename + 'wav', new Blob([waveFile(p)], { type: 'audio/wav' }))
      if (i === 2) download(filename + 'dew', new Blob([JSON.stringify(p)], { type: 'application/json' }))
    }
    this.music.current = m.score
  }
  frame() {
    const k = this.music.idle(this.playing ? 'studio' : 'quiet')
    if (this.playing && k !== this.head && k >= 0) {
      this.head = k
      if (this.follow && this.bar !== k >> 3) {
        this.bar = k >> 3
        return true
      }
      this.cursor()
    }
    return false
  }
  cursor() {
    const active = this.playing && this.head >= 0
    document
      .querySelectorAll<HTMLElement>('[data-bar]')
      .forEach((el) =>
        el.classList.toggle('hearing', active && Number(el.dataset.bar) === this.head >> 3),
      )
    document
      .querySelectorAll<HTMLElement>('[data-col]')
      .forEach((el) =>
        el.classList.toggle(
          'playing',
          active && this.head >> 3 === this.bar && Number(el.dataset.col) === this.head % 8,
        ),
      )
  }
  html() {
    const l = this.menu.say,
      m = this.menu.m,
      p = this.piece
    const cmds = [
      ['song-undo', 'undo', l('撤销', 'Undo'), !this.history.length],
      ['song-copy', 'copy', l('复制本小节', 'Copy bar'), false],
      ['song-paste', 'download', l('粘贴', 'Paste'), !this.clip],
      ['song-empty', 'trash', l('清空本小节', 'Clear bar'), false],
    ] as const
    const eight = Array.from({ length: 8 }, (_, i) => i)
    return `<div class="page studio">
    ${this.menu.header(l('林间乐房', 'Song studio'), l('八小节 · 六件乐器', 'Eight bars · six instruments'), b('song-load', l('载入最近布阵', 'Last garden'), 'minor', 'leaf', '', !m.last))}
    <div class="scrollpage"><div class="desk">
      <div class="transport">
       ${b('song-play', this.playing ? l('停止', 'Stop') : l('播放', 'Play'), 'golden', this.playing ? 'stop' : 'play')}
       <div class="bpm">${round('song-bpm:-3', 'minus', l('减速', 'Slow down'), 'mini', p.bpm <= 60)}<strong>${p.bpm} <small>BPM</small></strong>${round('song-bpm:3', 'plus', l('加速', 'Speed up'), 'mini', p.bpm >= 164)}</div>
       ${b('song-pitch', keyNames[p.key], 'key', 'notes', l('变调', 'Transpose'))}
       <div class="tinycmd">${cmds.map(([a, i, t, d]) => round(a, i, t, 'mini', d)).join('')}</div>
      </div>
      <div class="strip"><small>${l('小节', 'BAR')}</small>${eight.map((i) => `<div data-bar="${i}">${b('song-bar:' + i, zero(i + 1), this.bar === i ? 'on' : '')}</div>`).join('')}</div>
      <div class="piano">${voices
        .map(
          (v, i) => `<div class="voice" style="--tone:${v.tone}">
        ${b('song-sample:' + i, portrait(i) + `<span>${v.name[m.lang]}</span>`, 'name', '', v.name[m.lang])}
        ${eight.map((j) => `<span data-col="${j}"><button data-action="song-cell:${i}:${j}" aria-label="${v.name[m.lang]} ${j + 1}" aria-pressed="${has(this.row[i], j)}" class="keypad ${has(this.row[i], j) ? 'on' : ''}"><i></i></button></span>`).join('')}
        ${round('song-rotate:' + i, 'redo', l('旋转一拍', 'Shift a step'), 'mini')}
      </div>`,
        )
        .join('')}</div>
      <div class="exports">${b('song-example', l('初始乐谱', 'Example'), 'textbtn', 'notes')}${b('import-song', l('打开 .dew', 'Open .dew'), 'textbtn', 'upload')}
      <div>${['MIDI', 'WAV', '.dew'].map((q, i) => b('song-export:' + i, q, 'line', 'download')).join('')}</div></div>
      <p class="studiohelp">${l('点亮节拍格写旋律。第八小节后循环播放。相同乐器的布阵会合并在一行，.dew 可带回乐房继续编辑。', 'Light up steps to write a looping score. Imported plants of one kind share a row. Save .dew to edit or share your song.')}</p>
      <input type="file" id="sheet" accept=".dew,application/json" hidden>
    </div></div></div>`
  }
}
