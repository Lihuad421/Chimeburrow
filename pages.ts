import { button as b, mark, round, quietBand, twig, portrait, three, zero, motes } from './marks.ts'
import { chapter, clamp, countBits, hash, rules, seasons, species, voices, verses } from './catalog.ts'
import { groves, weather, climate, specialRun, utcDay, runTitle } from './trails.ts'
import type { Run } from './trails.ts'
import { cloths, medals, stars, unlockCost } from './diary.ts'
import type { Memory } from './diary.ts'

export type Page =
  | 'foyer'
  | 'atlas'
  | 'modes'
  | 'library'
  | 'medals'
  | 'studio'
  | 'settings'
  | 'howto'
  | 'field'
  | 'loading'
  | 'workshop'
export type Say = (zh: string, en: string) => string
export class Pages {
  m: Memory
  say: Say
  level = 0
  index = 0
  branch = 0
  extra = 0
  seed = 0
  chapter = 0
  constructor(m: Memory) {
    this.m = m
    this.say = (zh, en) => (this.m.lang ? en : zh)
    this.level = clamp(
      m.stars.findIndex((n) => !n),
      0,
      11,
    )
    if (m.stars.every(Boolean)) this.level = 11
    this.seed = Math.floor(hash(utcDay())() * 900000) + 100000
  }
  link(a: string, icon: string, title: string) {
    return round(a, icon, title)
  }
  sound() {
    const m = this.m,
      l = this.say
    return this.link(
      'mute',
      m.quiet ? 'mute' : 'sound',
      m.quiet ? l('打开声音', 'Enable audio') : l('关闭声音', 'Mute audio'),
    )
  }
  header(title: string, sub: string, actions = '') {
    const m = this.m,
      l = this.say
    return `<header class="bar">
   ${this.link('back', 'back', l('返回', 'Back'))}
   <div class="location"><small>${sub}</small><h2>${title}</h2></div>
   <div class="rightside">${actions || `<span class="points">${mark('star')}${stars(m)} <em>/ 36</em></span>`}${this.sound()}</div>
  </header>`
  }
  difficulty() {
    const l = this.say,
      m = this.m
    return `<div class="difficult"><span>${l('难度', 'Difficulty')}</span><div class="segment">${rules.map((r, i) => b('difficulty:' + i, r[m.lang], i === m.difficulty ? 'on' : '')).join('')}</div></div>`
  }
  home() {
    const l = this.say,
      m = this.m,
      lang = m.lang
    const active = m.latest ? m.saved[m.latest] : undefined
    const main = active ? 'resume-saved' : m.stars[0] ? 'atlas' : 'go'
    const title = active
      ? l('继续守夜', 'Continue')
      : m.stars[0]
        ? l('四季旅程', 'The journey')
        : l('开始守夜', 'Start journey')
    const action = (go: string, key: string, word: string) =>
      b(go, `<span>${word}</span>`, 'side-link', key)
    return `<div class="foyer">
   ${motes()}
   <nav class="topfast">
     ${b('lang', l('EN', '中文'), 'lang')}
     ${this.sound()}${this.link('settings', 'cog', l('设置', 'Options'))}
     ${this.link('fullscreen', 'screen', l('全屏', 'Fullscreen'))}
   </nav>
   <section class="title-block">
     <div class="logo">${quietBand()}
       <h1>${l('苔铃守夜', 'Chimeburrow')}</h1>
       <div class="wordmark">${l('CHIMEBURROW', '苔 铃 守 夜')}</div>
       <p>${l('种下乐器，让整座森林一起演奏。', 'Plant the instruments. Let the forest play.')}</p>
     </div>
     <div class="welcome">
       ${b(main, `<span>${mark('play')} ${title}</span>${twig}`, 'golden enter')}
       <div class="subactions">
       ${action('atlas', 'map', l('四季地图', 'Story map'))}
       ${action('modes', 'moon', l('特别夜曲', 'Night runs'))}
       ${action('studio', 'notes', l('林间乐房', 'Song studio'))}
       ${action('library', 'book', l('森灵图鉴', 'Field guide'))}
       </div>
       ${active ? `<div class="under"><i></i>${runTitle(active.run, lang)} · ${l('第 ', 'Wave ')}${active.wave + 1}${l(' 波', '')}</div>` : ''}
     </div>
   </section>
   <div class="bottomfast">${b('medals', `${l('守夜徽章', 'Badges')} <strong>${medals.filter((a) => a.check(m)).length}/12</strong>`, 'minor', 'crown')}${b('workshop', `<span>${l('绘径工坊', 'Map maker')}</span>`, 'minor blueprint', 'pen', l('绘径工坊', 'Map maker'))}${b('howto', l('玩法手册', 'How to play'), 'minor', 'help')}</div>
   <small class="version">v1.0</small>
  </div>`
  }
  unlocked(i: number) {
    return i === 0 || !!this.m.stars[i - 1]
  }
  atlas() {
    const m = this.m,
      l = this.say,
      k = m.lang,
      i = this.level,
      g = groves[i],
      lock = !this.unlocked(i)
    const layer = (i / 3) | 0
    const dots = groves.map((q) => q.point.join(',')).join(' ')
    const nodes = groves
      .map((q, j) => {
        const bad = !this.unlocked(j),
          won = m.stars[j]
        return `<div style="left:${q.point[0]}%;top:${q.point[1]}%" class="node ${i === j ? 'here' : ''} ${bad ? 'sealed' : ''} ${won ? 'lit' : ''}">${b('level:' + j, bad ? mark('lock') : String(j + 1), 'pin', '', q.name[k])}${won ? three(won) : ''}</div>`
      })
      .join('')
    const saved = m.saved.story
    return `<div class="page travel">
     ${this.header(l('四季地图', 'Story map'), l('钟楼之路', 'Bell tower trail'))}
     <div class="journey">
      <div class="mapzone">
        <div class="landscape">
         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none" class="route" aria-hidden="true">
          <polyline points="${dots}" pathLength="100" stroke="#493424" opacity=".76" stroke-width="1.1"/>
          <polyline points="${dots}" pathLength="100" stroke="#fff2b3" stroke-width=".42" stroke-dasharray="1.1 1.44"/>
         </svg>
         ${nodes}
        </div>
      </div>
      <aside class="paper headingcard">
        <div class="ribbon">${l('第', 'No. ')} ${zero(i + 1)} ${l('关', '')} · ${seasons[layer][k]}</div>
        <div class="select-title">${round('travel:-1', 'left', l('上一关', 'Previous grove'))}<h2>${g.name[k]}</h2>${round('travel:1', 'right', l('下一关', 'Next grove'))}</div>
        ${three(m.stars[i])}
        <p class="tale">${chapter[layer][k]}</p>
        <div class="brief"><strong>${mark('moon')}${g.goal} ${l('波', 'waves')}</strong><strong>${mark('wind')}${weather[g.weather][k]}</strong><strong>${mark('notes')}${Math.round(1200 / g.beat)} BPM</strong></div>
        <p class="climate">${climate[g.weather][k]}</p>
        ${this.difficulty()}
        ${b('go', lock ? l('请先通过前一关', 'Clear the previous grove') : l('前往钟楼', 'Enter grove'), 'pine', lock ? 'lock' : 'play', '', lock)}
        ${saved ? b('continue:story', l('继续第 ' + (saved.run.stage + 1) + ' 关 · 第 ' + (saved.wave + 1) + ' 波', 'Resume grove ' + (saved.run.stage + 1) + ' · wave ' + (saved.wave + 1)), 'textbtn', 'rotate') : ''}
        ${m.scores[i] ? `<small class="best">${l('最高分', 'Best')} ${m.scores[i].toLocaleString()} · ${rules[m.challenge[i] - 1]?.[k] || ''}</small>` : ''}
      </aside>
     </div>
   </div>`
  }
  run(): Run {
    if (this.extra === 0) return specialRun(utcDay(), true)
    if (this.extra === 1)
      return { stage: this.level, difficulty: this.m.difficulty, seed: 0, mode: 'endless' }
    return specialRun(this.seed, false)
  }
  extraPage() {
    const l = this.say,
      m = this.m,
      k = m.lang,
      j = this.extra,
      run = this.run()
    const rows = [
      [l('每日乐谱', 'Daily score'), 'sun', l('每天一首新旋律', 'A new song every day')],
      [l('无尽长夜', 'Endless'), 'loop', l('每四波出现一位暮冠大蛾', 'A Dusk Regent every fourth wave')],
      [l('合奏暗号', 'Seeded night'), 'die', l('分享同一张变奏地图', 'Share the same variation')],
    ]
    const score = [m.day === run.seed ? m.daily : 0, m.endless, m.mix][j]
    const d = new Date()
    const slot = m.saved[run.mode]
    return `<div class="page plays">
    ${this.header(l('特别夜曲', 'Night runs'), l('旅途之外', 'After dark'))}
    <section class="tabletop">
     <nav class="choices">${rows.map(([title, key, sub], i) => b('extra:' + i, `<div><strong>${title}</strong><small>${sub}</small></div>${mark('right')}`, i === j ? 'active' : '', key)).join('')}</nav>
     <article class="paper run-card">
      ${mark(rows[j][1])}<h2>${rows[j][0]}</h2>
      <div class="select-title">${j === 1 ? round('travel:-1', 'left', l('上一关', 'Previous grove')) : ''}
       <h3>${groves[run.stage].name[k]}</h3>
       ${j === 1 ? round('travel:1', 'right', l('下一关', 'Next grove')) : ''}</div>
      ${j === 0 ? `<div class="seedread">${d.toISOString().slice(0, 10)} · UTC</div><p>${l('固定为守夜人难度，七波过关。每天世界时零点换谱，同一日可反复挑战。', 'Seven waves at Keeper difficulty. The route changes at midnight UTC. Retry as often as you like.')}</p>` : j === 1 ? `<p>${l('任选关卡。访客一波比一波强，试试看能坚持多久。', 'Choose any grove. Each wave brings stronger visitors. How long can you last?')}</p>${this.difficulty()}` : `<div class="seed-row"><input id="seed" aria-label="${l('合奏暗号', 'Route code')}" inputmode="numeric" maxlength="8" value="${this.seed}">${round('random', 'die', l('随机', 'Randomise'))}</div><p>${l('输入 1 到 8 位数字。朋友输同一个数字，就能挑战相同的七波访客与天气。', 'Enter one to eight digits. Share the number to replay the same seven waves, weather and rewards.')}</p>`}
      <div class="best">${mark('crown')}${j === 1 ? l('最佳波数', 'Best wave') : l('本地最高分', 'Local best')}　${score.toLocaleString()}</div>
      ${b('begin-extra', l('挑战夜曲', 'Play night'), 'pine', 'play')}
      ${slot ? b('continue:' + run.mode, l('读取上次进度', 'Resume previous run'), 'textbtn', 'rotate') : ''}
     </article>
    </section>
   </div>`
  }
  library() {
    const k = this.m.lang,
      m = this.m,
      l = this.say,
      i = this.index,
      plant = i > 0 && i < 7,
      mob = i >= 7
    const item = voices[i - 1],
      guest = species[i - 7]
    const headline = plant ? item.name[k] : mob ? guest.name[k] : l('棠团', 'Tumi')
    const word = plant
      ? item.body[k]
      : mob
        ? guest.body[k]
        : l(
            '守钟的小熊猫。每当乐器互相应答，花灯就会更快蓄满。',
            'Keeper of the bells. Every answer in a duet charges Tumi’s lantern a little faster.',
          )
    const text = plant
      ? l('乐器植物', 'Instrument')
      : mob
        ? l('山林访客', 'Visitor')
        : l('守夜人', 'The keeper')
    const info = (a: string, n: string | number) => `<div><small>${a}</small><strong>${n}</strong></div>`
    const cost = plant
      ? info(l('蜜露', 'Dew'), item.cost) +
        info(l('范围', 'Range'), item.range) +
        info(l('伤害', 'Hit'), item.hit) +
        info(l('音符', 'Notes'), countBits(item.score))
      : mob
        ? info(l('基础生命', 'Base HP'), guest.hp) +
          info(l('移速', 'Speed'), guest.speed) +
          info(l('护甲', 'Armour'), guest.armor || 0) +
          info(l('破坏', 'Damage'), guest.debt)
        : ''
    const tags = [l('棠团', 'Tumi'), l('乐器', 'Plants'), l('访客', 'Visitors')]
    const carousel = plant ? [1, 2, 3, 4, 5, 6] : mob ? [7, 8, 9, 10, 11, 12, 13, 14] : [0]
    const style = plant ? item.tone : mob ? guest.tone : '#ffb757'
    const verse = verses[this.branch]
    const crowns =
      i === 14
        ? `<div class="crowns">
     <div class="segment">${verses.map((v, j) => b('crown:' + j, v.tag[k], this.branch === j ? 'on' : '')).join('')}</div>
     <p><strong>${verse.name[k]}</strong> · ${verse.body[k]}</p></div>`
        : ''
    const lore = plant
      ? `<div class="evolutions">${item.paths.map((p, j) => b('spec:' + (j + 1), `<strong>${p.name[k]}</strong><small>${p.body[k]}</small>`, this.branch === j + 1 ? 'check' : '', 'leaf')).join('')}</div>`
      : mob
        ? `<div class="met">${mark(m.heard & (1 << (i - 7)) ? 'ok' : 'moon')} ${m.heard & (1 << (i - 7)) ? l('已经在夜里遇见', 'Encountered on the trail') : l('等待第一次相遇', 'Yet to meet')} · ${guest.dew} ${l('蜜露', 'dew')}</div>`
        : `<div class="tailor">${cloths.map((v, j) => b('coat:' + j, `<i>${portrait(14 + j)}</i><span>${v[k]}</span>${stars(m) < unlockCost[j] ? `<small>${mark('star')}${unlockCost[j]}</small>` : ''}`, m.cloak === j ? 'check' : '', '', '', stars(m) < unlockCost[j])).join('')}</div>`
    return `<div class="page archive" style="--hue:${style}">${this.header(l('森灵图鉴', 'Field guide'), l('棠团的观察簿', 'Tumi’s notebook'))}
    <div class="library">
     <div class="stage" id="showpiece">
       <div class="swipe">${mark('rotate')} ${l('拖动旋转 · 轻点演示', 'Drag to rotate · Tap to animate')}</div>
       ${round('browse:-1', 'left', l('上一个', 'Previous'), 'prev')}${round('browse:1', 'right', l('下一个', 'Next'), 'next')}
     </div>
     <aside class="paper folio">
      <div class="segment">${tags.map((s, j) => b('show:' + [0, 1, 7][j], s, (mob ? 2 : plant ? 1 : 0) === j ? 'on' : '')).join('')}</div>
      <small class="type">${zero(i + 1)} / 15 · ${text}</small>
      <h2>${headline}</h2><p>${word}</p>
      ${cost ? `<div class="stats">${cost}</div>` : ''}
      ${crowns}
      ${lore}
      ${carousel.length > 1 ? `<div class="carousel">${carousel.map((j) => b('show:' + j, portrait(j - 1), i === j ? 'check' : '', '', j < 7 ? voices[j - 1].name[k] : species[j - 7].name[k])).join('')}</div>` : ''}
     </aside>
    </div>
   </div>`
  }
  achievements() {
    const m = this.m,
      l = this.say,
      k = m.lang
    return `<div class="page">${this.header(l('守夜徽章', 'Badges'), l('收集旅程的回声', 'Echoes of the journey'))}
   <div class="scrollpage"><section class="scores">
    <div class="ribbon">${l('守住', 'Clears')} ${m.clears} · ${l('累计波数', 'Waves')} ${m.nights} · ${l('最长连拍', 'Best streak')} ${m.chain}</div>
    <div class="medallions">${medals.map((medal) => `<div class="${medal.check(m) ? 'earn' : ''}"><i>${mark(medal.icon)}</i><span><strong>${medal.name[k]}</strong><small>${medal.body[k]}</small></span>${mark(medal.check(m) ? 'ok' : 'lock')}</div>`).join('')}</div>
   </section></div></div>`
  }
  options() {
    const m = this.m,
      l = this.say,
      k = m.lang
    const seg = (varName: string, title: string, opts: string[], selected: number) =>
      `<div class="opt"><strong>${title}</strong><div class="segment">${opts.map((o, j) => b(varName + ':' + j, o, selected === j ? 'on' : '')).join('')}</div></div>`
    const slider = (key: string, title: string, value: number) =>
      `<label class="opt"><strong>${title}</strong><span class="range"><input type="range" min="0" max="100" value="${Math.round(value * 100)}" data-slider="${key}"><span>${Math.round(value * 100)}</span></span></label>`
    return `<div class="page">${this.header(l('设置', 'Options'), l('林间调音台', 'The mixing desk'))}
   <div class="scrollpage"><article class="paper optioncard">
    ${seg('language', '语言 / Language', ['简体中文', 'English'], k)}
    ${seg('quality', l('画质', 'Quality'), [l('轻量', 'Light'), l('自适应', 'Auto'), l('精细', 'High')], m.quality)}
    ${seg('reduce', l('减少动态效果', 'Reduced motion'), [l('关', 'Off'), l('开', 'On')], Number(m.reduce))}
    ${seg('audio', l('声音', 'Audio'), [l('开', 'On'), l('关', 'Off')], Number(m.quiet))}
    ${slider('music', l('乐曲', 'Music'), m.music)}
    ${slider('effects', l('音效', 'Effects'), m.effects)}
    <div class="opt"><strong>${l('全屏显示', 'Display')}</strong>${b('fullscreen', l('切换全屏', 'Full screen'), 'line', 'screen')}</div>
    <p>${l('进度保存在当前浏览器。电脑可用空格开始或暂停，Q 释放花灯，E 返场，数字键 1 至 6 选乐器。', 'Progress is saved in this browser. Space starts or pauses. Q aims the lantern, E plays an encore, and 1–6 pick instruments.')}</p>
   </article></div></div>`
  }
  help() {
    const l = this.say
    const tips = [
      [
        'leaf',
        l('选择一块树桩', 'Choose a stump'),
        l(
          '先选乐器再点树桩，或先点树桩再选乐器。第一关推荐在发亮的两处种下铃芽和冰芦笛。白天移动和回收都会保留投入。',
          'Choose an instrument and a stump, in either order. In the first grove try a Bellbud and a Rimepipe on the two glinting stumps. Moving is free and selling refunds all dew.',
        ),
      ],
      [
        'notes',
        l('八拍是一圈', 'Eight steps make a bar'),
        l(
          '每株植物按自己的谱子发声。点已种下的植物，再点一个亮拍和一个空拍，即可移动音符。也可以整体移位或使用自动接拍。',
          'Each instrument plays its own pattern. Select a plant and tap a lit step followed by a blank one to move a note. Shift the pattern or let Auto find a duet.',
        ),
      ],
      [
        'duet',
        l('让音符越过小径', 'Send music across the trail'),
        l(
          '两株植物够近，且相邻两拍各有一株发声，就会沿连接线打击访客。不同乐器的合奏更强。选中时连线上的数字是每小节合奏次数。',
          'If two linked plants play on consecutive steps, a damaging duet cuts between them. Mix instruments for stronger links. The number on a selected link counts duets per bar.',
        ),
      ],
      [
        'moon',
        l('在天黑前准备好', 'Prepare before nightfall'),
        l(
          '每晚都有新访客。花灯满一格后，按 Q 或点花灯，再点地面，击晕并打击一片访客。返场消耗一格半，让所有乐器加强演奏一次。',
          'When a full lantern charge glows, press Q or tap the lantern and choose a patch of ground to stun a group. Encore spends 1½ charges to play every plant at extra power.',
        ),
      ],
      [
        'upgrade',
        l('升级与夜礼', 'Grow and branch'),
        l(
          '植物升至第三级时选择一条分支。每波结束可挑一件夜礼，只在这一局生效。钟楼剩余 8 点生命可得两星，满生命可得三星。',
          'At level three choose one of two branches. After each wave pick a gift for this run. Eight hearts at victory earn two stars, all twelve earn three.',
        ),
      ],
      [
        'crown',
        l('打断大蛾的咏唱', 'Interrupt the regent'),
        l(
          '暮冠大蛾有四套季节招式。看见八拍倒计时，可点「花灯打断」消耗一格。若合奏线在这八拍里命中它三次，也能打断。成功后击晕大蛾并获得 105 分。',
          'Watch for the regent’s eight-step chant. Tap Break to spend one lantern charge or land three duet hits before it finishes. A successful interrupt stuns the regent and earns 105 points.',
        ),
      ],
      [
        'pen',
        l('动手画一座岛', 'Draw a trail'),
        l(
          '在首页进入绘径工坊。拖动路标重画小路，点加号插入新路标。季节、天气和速度都会影响关卡。把 .grove 文件分享给朋友，就能玩同一场六波挑战。',
          'Open Map maker on the title screen. Drag a marker or add one with the plus. Change season, weather and tempo. Share a .grove file to challenge a friend on your six-wave trail.',
        ),
      ],
      [
        'book',
        l('把旋律带回家', 'Take home your song'),
        l(
          '林间乐房可载入最近的布阵，也能自编八小节，导出 MIDI、WAV 或可交换的谱子。关卡自动保存到最近的准备阶段。',
          'In the studio, load your last layout or write eight bars of your own. Save MIDI, WAV or an editable score. Journeys resume at the last safe intermission.',
        ),
      ],
    ]
    return `<div class="page">${this.header(l('玩法手册', 'How to play'), l('初次守夜', 'First night'))}
    <div class="scrollpage"><article class="paper helpcard">${tips.map(([icon, title, body]) => `<section>${mark(icon)}<div><h3>${title}</h3><p>${body}</p></div></section>`).join('')}</article></div>
   </div>`
  }
}
