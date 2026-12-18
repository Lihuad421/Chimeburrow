import { button as b, mark, portrait, round, zero, three } from './marks.ts'
import { voices, aims, has, charms, clamp, species, verses } from './catalog.ts'
import { groves, climate, weather, runTitle } from './trails.ts'
import { priceFor } from './garden.ts'
import type { Garden, Plant } from './garden.ts'
import type { Cursor } from './traces.ts'
import type { Pages } from './pages.ts'
import type { Island } from './lens.ts'

export type Overlay =
  '' | 'pause' | 'visitors' | 'gifts' | 'which' | 'nighthelp' | 'leave' | 'again' | 'photo'
export function resetCursor(): Cursor {
  return {
    selection: -1,
    pick: -1,
    hovering: -1,
    cast: false,
    point: undefined,
    moving: false,
    preview: false,
    help: false,
  }
}
export function dialog(title: string, inside: string, className = '', exit = true) {
  return `<div class="veil"><section role="dialog" aria-modal="true" class="paper dialog ${className}">
  ${exit ? round('dismiss', 'close', 'Close', 'close') : ''}
  <h2>${title}</h2>${inside}</section></div>`
}
export class Field {
  menu: Pages
  game: Garden
  cursor: Cursor = resetCursor()
  overlay: Overlay = ''
  dragBeat = -1
  newBadges: string[] = []
  lastTop = 0
  lastBottom = 0
  rest = 0
  previewBeat = -1
  constructor(menu: Pages, game: Garden) {
    this.menu = menu
    this.game = game
    this.reset()
    if (this.cursor.help) this.cursor.pick = this.hintKind
  }
  get intro() {
    const g = this.game
    return g.run.stage === 0 && g.run.mode === 'story' && !g.wave && !this.menu.m.intro
  }
  get hintKind() {
    return this.game.plants[0]?.kind === 0 ? 1 : 0
  }
  get hintSpot() {
    const g = this.game
    if (!g.plants.length) return 0
    const one = g.plants[0]
    if (one.spot === 0) return 1
    if (one.spot === 1) return 0
    return g.board.sockets.findIndex((_, i) => i !== one.spot && g.neighbors(i).length > 0)
  }
  get keeper() {
    return this.menu.m
  }
  get active() {
    return this.game.on(this.cursor.selection)
  }
  get working() {
    return this.game.phase === 'march' && !this.overlay
  }
  reset() {
    this.dragBeat = -1
    this.cursor = resetCursor()
    this.previewBeat = -1
    this.cursor.help = this.intro && this.game.plants.length < 2 && this.game.phase === 'plan'
    if (this.cursor.help) this.cursor.hint = this.hintSpot
  }
  private explanation() {
    const l = this.menu.say,
      g = this.game,
      k = this.keeper.lang,
      u = this.cursor
    if (u.moving)
      return l('点另一个树桩，空位可移动，有植株可交换。', 'Tap another stump to move or swap.')
    if (u.cast)
      return l(
        '点小径上的目标。再次点花灯可取消。',
        'Choose a spot on the path. Tap the lantern again to cancel.',
      )
    if (u.selection >= 0 && !this.active) return l('选择下方的一株乐器', 'Choose an instrument below')
    if (this.intro && g.phase === 'plan' && (u.pick === -1 || u.pick === this.hintKind)) {
      if (!g.plants.length)
        return l('第一步 · 在发亮的树桩种下铃芽', '1 · Tap the glowing stump to plant a Bellbud')
      if (g.plants.length === 1 && this.hintKind === 0)
        return l('第二步 · 在附近种下铃芽，完成接拍', '2 · Plant a Bellbud nearby to make a duet')
      if (g.plants.length === 1)
        return l(
          '第二步 · 在路对面种下冰芦笛，完成接拍',
          '2 · Plant a Rimepipe across the path to make a duet',
        )
      return l(
        '准备好就点「入夜」。点植株可以改谱。',
        'Tap Nightfall when ready. Select a plant to tune it.',
      )
    }
    const p = voices[u.pick]
    if (p) return p.name[k] + ' · ' + p.body[k]
    return ''
  }
  private band() {
    const g = this.game,
      l = this.menu.say,
      m = this.keeper,
      k = m.lang
    const info = groves[g.run.stage]
    const mode =
      g.run.mode === 'story'
        ? zero(g.run.stage + 1) + ' · ' + info.name[k]
        : g.run.mode === 'daily'
          ? l('每日', 'Daily') + ' · ' + g.run.seed
          : g.run.mode === 'mix'
            ? '#' + g.run.seed
            : g.run.mode === 'workshop'
              ? runTitle(g.run, k)
              : l('无尽', 'Endless') + ' · ' + info.name[k]
    const wave = Math.min(g.wave + 1, g.board.goal)
    return `<div class="field-top">
    <div class="purse">
      <button data-action="gifts" class="keeper" title="${l('夜礼', 'Gifts')}">${portrait(14 + m.cloak)}${g.perks.length ? `<i>${g.perks.length}</i>` : ''}</button>
      <div><strong>${mode}</strong>
      <div class="resources"><span>${mark('heart')}<b id="heart">${g.hp}</b><em>/12</em></span><span>${mark('dew')}<b id="dew">${g.dew}</b></span></div></div>
    </div>
    <div class="metronome">
     <div class="wavehead"><span>${g.phase === 'march' ? mark('moon') : mark('sun')}${g.phase === 'march' ? l('守夜', 'Night') : l('准备', 'Plan')}</span><b>${l('第 ', 'Wave ')}${wave} / ${Number.isFinite(g.board.goal) ? g.board.goal : '∞'}${l(' 波', '')}</b><span id="duetnow">${mark('duet')}<em>${g.chain}</em></span></div>
     <div id="tock">${Array.from({ length: 8 }, (_, i) => `<i data-step="${i}"></i>`).join('')}</div>
    </div>
    <div class="options">
     ${round('visitors', 'book', l('访客预告', 'Wave preview'))}
     ${b('speed', m.speed + '×', 'round speed', '', l('切换速度', 'Change speed'))}
     ${round('pause', 'pause', l('暂停', 'Pause'), 'pause')}
    </div>
   </div>`
  }
  private palette() {
    const g = this.game,
      l = this.menu.say,
      m = this.keeper,
      k = m.lang,
      u = this.cursor
    const controls = voices
      .map((v, i) => {
        const available = i < g.unlock,
          price = g.getCost(i)
        const name = available ? v.name[k] : l('第 ' + (i - 1) + ' 关', 'Grove ' + (i - 1))
        return `<div style="--tone:${v.tone}" class="pottile">${b(
          'pick:' + i,
          `
        ${portrait(i)}<span>${name}</span><b>${available ? mark('dew') + price : mark('lock')}</b>`,
          'potkey ' + (u.pick === i ? 'chosen' : '') + (g.dew < price ? ' expensive' : ''),
          '',
          v.name[k] + ' · ' + v.body[k],
          !available,
        )}</div>`
      })
      .join('')
    const can = g.plants.some((t) => t.kind !== 4)
    const start = b(
      'launch',
      `<strong>${l('入夜', 'Nightfall')}</strong>`,
      'golden launch',
      'moon',
      '',
      !can,
    )
    const audition = round(
      'preview',
      u.preview ? 'stop' : 'notes',
      l('试听乐谱', 'Audition layout'),
      'hear' + (u.preview ? ' live' : ''),
      !g.plants.length,
    )
    const upcoming = g.program()
    const forecast = b(
      'visitors',
      `<i>${portrait(6 + upcoming[Math.floor(upcoming.length * 0.55)].kind)}</i><strong>×${upcoming.length}</strong>`,
      'forecast',
      '',
      l('查看下一波', 'Next wave'),
    )
    return `<div class="arrange"><div class="dock-left">${audition}${forecast}</div><div class="bed-list">${controls}</div><div class="dock-right">${start}</div></div>`
  }
  private composer(t: Plant) {
    const g = this.game,
      l = this.menu.say,
      m = this.keeper,
      k = m.lang,
      item = voices[t.kind]
    const pay = priceFor(t)
    const up =
      t.level < 3
        ? b(
            'up',
            `${mark('upgrade')}<span>${t.level === 1 ? l('分支', 'Branch') : l('升级', 'Grow')}</span>${mark('dew')}${pay}`,
            'golden improve',
            '',
            '',
            pay > g.dew,
          )
        : `<strong class="max">MAX</strong>`
    const meter = Array.from({ length: 8 }, (_, i) =>
      b(
        'note:' + i,
        String(i + 1),
        (has(t.mask, i) ? 'on ' : '') + (this.dragBeat === i ? 'float' : ''),
        '',
        l('第 ' + (i + 1) + ' 拍', 'Step ' + (i + 1)),
      ),
    ).join('')
    return `<div class="composer" style="--tone:${item.tone}">
    <div class="species"><i>${portrait(t.kind)}</i><div><b>${item.name[k]} <small>Lv.${t.level + 1}</small></b>
    <small>${t.path ? item.paths[t.path - 1].name[k] + ' · ' : ''}${mark('duet')}${g.duetCount(t.spot, t.mask)}${l(' 次 / 小节', ' / bar')}</small></div></div>
    <div class="slider">
      <div class="eight">${meter}</div>
      <div class="understeps">${round('shift:-1', 'left', l('左移', 'Earlier'), 'mini')}
       ${b('auto', l('自动接拍', 'Auto tune'), 'textlink', 'duet')}
       ${round('shift:1', 'right', l('右移', 'Later'), 'mini')}
       ${round('preview', this.cursor.preview ? 'stop' : 'notes', l('试听', 'Listen'), 'mini')}
       ${t.kind === 4 ? '' : b('aim', aims[t.aim][k], 'textlink', 'focus')}
      </div>
    </div>
    <div class="farm">
     ${up}
     <div>${round('move', 'move', l('移动或交换', 'Move or swap'), 'mini ' + (this.cursor.moving ? 'live' : ''))}
     ${b('sell', `+${t.cost}`, 'textlink', 'undo', l('回收全部蜜露', 'Refund all dew'))}
     ${round('unpick', 'ok', l('完成', 'Done'), 'mini mint')}</div>
    </div>
   </div>`
  }
  private warning() {
    const g = this.game,
      k = this.keeper.lang,
      l = this.menu.say
    const v = verses[g.board.season]
    return `<div class="chant" id="chant" hidden>
     <div class="chantpic">${portrait(13)}</div>
     <div class="countline">
      <div><strong>${v.name[k]}</strong><i id="chordProgress"></i></div>
      <div class="countdown">${Array.from({ length: 8 }, () => '<i></i>').join('')}</div>
     </div>
     ${b('disrupt', l('花灯打断', 'Break') + ' · 1', 'break', 'lamp', l('用一格花灯打断咏唱', 'Spend a lantern charge to interrupt'))}
    </div>`
  }
  private panel() {
    const l = this.menu.say,
      u = this.cursor
    return `<div class="spells">
    ${b('cast', `<strong>${l('花灯', 'Lantern')} <em>Q</em></strong><small>${l('范围震慑', 'Stun area')} · 1</small>`, 'power ' + (u.cast ? 'aiming' : ''), 'lamp')}
    <div class="bottles"><span id="charge"></span><div><i></i><i></i></div><small id="remaining"></small></div>
    ${b('encore', `<strong>${l('返场', 'Encore')} <em>E</em></strong><small>${l('全体重奏', 'Play all')} · 1.5</small>`, 'power encore', 'notes')}
   </div>`
  }
  body() {
    const l = this.menu.say,
      g = this.game,
      u = this.cursor
    const note = this.explanation()
    const selection = this.active
    const instruction = u.moving
      ? note
      : selection
        ? this.dragBeat < 0
          ? l('点亮拍，再点空拍即可移音', 'Tap a lit step, then an empty one to move it')
          : l('点下目标节拍', 'Choose the destination step')
        : note
    const slots =
      g.phase === 'plan'
        ? g.board.sockets
            .map((_, i) => {
              const p = g.on(i)
              return b(
                'spot:' + i,
                '',
                'spot',
                '',
                p
                  ? voices[p.kind].name[this.keeper.lang] + ' ' + (i + 1)
                  : l('树桩 ', 'Stump ') + (i + 1),
              )
            })
            .join('')
        : ''
    return `<div class="field ${g.phase} ${this.overlay === 'photo' ? 'photo-mode' : ''} ${u.cast ? 'casting' : ''}">
     <div id="patch">${slots}</div>
     ${this.band()}
     <div class="lower">
      ${g.phase === 'march' ? this.warning() : ''}
      ${instruction ? `<div class="explain">${mark(u.cast ? 'lamp' : selection ? 'notes' : 'leaf')}<span>${instruction}</span></div>` : ''}
      <div class="table">${g.phase === 'march' ? this.panel() : selection ? this.composer(selection) : this.palette()}</div>
     </div>
     ${this.modal()}
    </div>`
  }
  private summary() {
    const l = this.menu.say,
      m = this.keeper,
      g = this.game,
      k = m.lang,
      w = g.phase === 'won'
    const stage = g.run.mode === 'story',
      next = stage && w && g.run.stage < 11
    const caption = w
      ? stage && g.run.stage === 11
        ? l('四季晨钟', 'Dawn at last')
        : l('钟声如约响起', 'The bell sings')
      : g.run.mode === 'endless'
        ? l('长夜终章', 'Night’s end')
        : l('灯火渐微', 'Embers fade')
    const badge = this.newBadges.length
      ? `<div class="medalline">${mark('crown')}${this.newBadges.join(' · ')}</div>`
      : ''
    const stat = (title: string, n: number) =>
      `<div><small>${title}</small><strong>${n.toLocaleString()}</strong></div>`
    return dialog(
      caption,
      `<div class="ending">
      ${w ? three(g.stars) : mark('moon')}
      <h3>${runTitle(g.run, k)} · ${l('守住 ', 'Held ')}${g.wave} ${l('波', 'waves')}</h3>
      <div class="stats">${stat(l('得分', 'Score'), g.score)}${stat(l('访客', 'Visitors'), g.stats.banished)}${stat(l('合奏命中', 'Duet hits'), g.stats.hits)}${stat(l('最长连拍', 'Streak'), g.stats.bestChain)}</div>
      ${g.stats.counters ? `<small class="defeated">${mark('crown')} ${l('打断咏唱', 'Chants broken')} ×${g.stats.counters} · +${g.stats.counters * 105}</small>` : ''}
      ${badge}
      ${w ? '' : `<p>${l('尝试让不同乐器隔路接拍。升级鼓点菇能应对成群的访客。', 'Try a duet across the trail. An upgraded Drumcap can help clear a crowd.')}</p>`}
      <div class="result-actions">${next ? b('advance', l('下一关', 'Next grove'), 'pine', 'next') : b('retry', l('再来一次', 'Try again'), 'pine', 'rotate')}
      ${b('song-result', l('带去乐房', 'Open in studio'), 'line', 'notes')}</div>
      <div>${next ? b('retry', l('重玩', 'Retry'), 'textbtn', 'rotate') : g.run.mode === 'workshop' ? b('return-editor', l('绘径工坊', 'Map maker'), 'textbtn', 'pen') : ''}${b('depart', l('回到首页', 'Home'), 'textbtn', 'home')}</div>
    </div>`,
      'summary',
      false,
    )
  }
  modal() {
    const g = this.game,
      o = this.overlay,
      l = this.menu.say,
      k = this.keeper.lang,
      t = this.active
    if (g.phase === 'won' || g.phase === 'lost') return this.summary()
    if (g.phase === 'choose')
      return dialog(
        l('夜风送来礼物', 'A gift on the wind'),
        `
      <p>${l('第 ' + g.wave + ' 波结束。选一件带进下一波。', 'Wave ' + g.wave + ' complete. Choose a gift for this run.')}</p>
      <div class="presents">${g.rewards
        .map((i) => {
          const c = charms[i]
          return `<div style="--tone:${c.tone}">${b('choose:' + i, `<i>${mark(c.key)}</i><strong>${c.name[k]}</strong><span>${c.body[k]}</span>`, 'gift')}</div>`
        })
        .join('')}</div>`,
        'pickgift',
        false,
      )
    if (!o) return ''
    if (o === 'which' && t) {
      const item = voices[t.kind]
      return dialog(
        l('选择一条分支', 'Choose a branch'),
        `<div class="branches">${item.paths.map((path, i) => b('branch:' + (i + 1), `<strong>${path.name[k]}</strong><span>${path.body[k]}</span><em>${mark('dew')} ${priceFor(t)}</em>`, 'gift', i ? 'crystal' : 'leaf')).join('')}</div>`,
      )
    }
    if (o === 'photo')
      return `<section class="capture">${b('picture', l('保存画面', 'Save still'), 'golden', 'photo')}${round('dismiss', 'close', l('退出拍照', 'Exit photo'))}</section>`
    if (o === 'pause')
      return dialog(
        l('歇会儿', 'Interlude'),
        `<div class="pausemenu">
     ${b('dismiss', l('继续守夜', 'Resume'), 'pine', 'play')}
     ${b('nighthelp', l('战斗提示', 'Quick tips'), 'line', 'help')}
     ${b('photo', l('无界面拍照', 'Photo mode'), 'line', 'photo')}
     ${b('mute', this.keeper.quiet ? l('打开声音', 'Enable audio') : l('关闭声音', 'Mute'), 'line', this.keeper.quiet ? 'mute' : 'sound')}
     ${b('again', l('从头挑战', 'Restart grove'), 'line', 'rotate')}
     ${b('leave', l('保存并离开', 'Save and exit'), 'textbtn', 'home')}
    </div>`,
      )
    if (o === 'leave' || o === 'again') {
      const again = o === 'again'
      return dialog(
        again ? l('从第一波开始？', 'Start over?') : l('回到林间小屋？', 'Go home?'),
        `
      <p>${again ? l('这一局的夜礼和当前布阵将重置。', 'Reset the current layout and all gifts for this run.') : l('保存到本波开始前，可从首页继续。', 'You can resume from the planning phase before this wave.')}</p>
      <div class="result-actions">${b('pause', l('取消', 'Cancel'), 'line')}${b(again ? 'retry' : 'depart', again ? l('重新开始', 'Restart') : l('保存并离开', 'Save and exit'), 'pine')}</div>`,
      )
    }
    if (o === 'gifts') {
      return dialog(
        l('已收集夜礼', 'Your gifts'),
        `<p>${g.perks.length ? l('仅在这场守夜生效', 'Active during this run') : l('每波结束后可挑选一份夜礼。', 'After a wave, choose a gift to carry forward.')}</p>
     <div class="giftlist">${[...new Set(g.perks)].map((i) => `<div>${mark(charms[i].key)}<div><strong>${charms[i].name[k]} ×${g.perk(i)}</strong><small>${charms[i].body[k]}</small></div></div>`).join('')}</div>`,
        'booklet',
      )
    }
    if (o === 'visitors') {
      const order = g.phase === 'march' ? g.arrival : g.program()
      const list = Array.from(new Set(order.map((e) => e.kind)))
      return dialog(
        l('访客预告', 'Wave preview'),
        `
     <strong class="sky">${mark('wind')} ${weather[g.board.sky][k]}</strong><p>${climate[g.board.sky][k]}</p>
     <div class="giftlist">${list.map((i) => `<div><i>${portrait(6 + i)}</i><div><strong>${species[i].name[k]} ×${order.filter((o) => o.kind === i).length}</strong><small>${species[i].body[k]}${i === 7 ? `<br>${verses[g.board.season].name[k]} · ${verses[g.board.season].body[k]}` : ''}</small></div></div>`).join('')}</div>
     ${b('dismiss', l('知道了', 'Got it'), 'pine')}`,
        'booklet',
      )
    }
    return dialog(
      l('守夜提示', 'Quick tips'),
      `<p>${l('白天选乐器和树桩，每圈八拍。相邻两株在前后拍发声，连接线就会攻击访客。混搭乐器的合奏更强。', 'Pick a plant and stump by day. When neighbours answer on consecutive beats, the link attacks. Different instruments make a stronger duet.')}</p>
    <p>${l('按 Q 或点花灯，再点一下地面，用一格能量打击一片访客。返场消耗一格半，立刻让所有植物加强演奏一次。', 'Press Q or tap the lantern, then target the ground. Spend one charge to stun a group. Encore costs 1½ charges and makes every plant play an extra, stronger note.')}</p>${b('pause', l('返回', 'Back'), 'pine')}`,
    )
  }
  layout() {
    const top = document.querySelector<HTMLElement>('.field-top'),
      bot = document.querySelector<HTMLElement>('.lower .table')
    if (!top || !bot) return
    this.lastTop = top.getBoundingClientRect().bottom
    this.lastBottom = innerHeight - bot.getBoundingClientRect().top
  }
  place(world: Island) {
    const pp = world.pp
    document.querySelectorAll<HTMLElement>('.spot').forEach((el, i) => {
      const taken = !!this.game.on(i)
      const [x, y] = world.screen(this.game.board.sockets[i], taken ? 0.84 : 0.174)
      el.style.left = x + 'px'
      el.style.top = y + 'px'
      el.style.width = clamp(pp * 1.751, 34, 138) + 'px'
      el.style.height = clamp(pp * (taken ? 2.23 : 1.58), 34, 148) + 'px'
    })
  }
  refresh() {
    const g = this.game
    const val = (id: string, v: number | string) => {
      const el = document.querySelector(id)
      if (el && el.textContent !== String(v)) el.textContent = String(v)
    }
    const beat = g.phase === 'march' ? g.meter : this.previewBeat
    document.querySelectorAll<HTMLElement>('[data-step]').forEach((s, i) => {
      s.classList.toggle('now', i === beat)
      s.classList.toggle('echo', g.chain > 0 && i === beat)
    })
    document
      .querySelectorAll<HTMLElement>('.eight button')
      .forEach((s, i) => s.classList.toggle('now', i === beat))
    val('#dew', g.dew)
    val('#heart', g.hp)
    val('#duetnow em', g.chain)
    const fill = document.getElementById('charge')
    if (!fill) return
    const chant = document.getElementById('chant'),
      hunter = g.chanter
    if (chant) {
      chant.hidden = !hunter
      if (hunter) {
        val('#chordProgress', this.menu.say('合奏 ', 'Duets ') + hunter.answers + '/3')
        const steps = Math.ceil(hunter.chant / g.board.tempo)
        chant
          .querySelectorAll<HTMLElement>('.countdown i')
          .forEach((el, i) => el.classList.toggle('lit', i < steps))
        chant.querySelector('button')!.disabled = g.fuel < 1 || g.countDown > 0
      }
    }
    fill.style.width = g.fuel * 50 + '%'
    val(
      '#remaining',
      g.countDown > 0
        ? (g.countDown / 40).toFixed(1) + ' s'
        : this.menu.say('剩余 ', 'Left ') + (g.guests.length + g.arrival.length - g.head),
    )
    document.querySelectorAll<HTMLButtonElement>('button.power').forEach((e, i) => {
      e.disabled = g.countDown > 0 || g.fuel < (i ? 1.5 : 1)
    })
  }
}
