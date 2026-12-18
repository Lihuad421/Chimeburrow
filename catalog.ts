export type Word = [string, string]
export type Language = 0 | 1
export type P = [number, number]
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
export const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1])
export function hash(seed: number) {
  let x = seed | 0
  return () => {
    x = (x + 0x6d2b79f5) | 0
    let t = Math.imul(x ^ (x >>> 15), 1 | x)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export function countBits(v: number) {
  let n = 0
  for (v &= 255; v; v &= v - 1) n++
  return n
}
export function shift(mask: number, n = 1) {
  const step = (n + 8) % 8
  return ((mask << step) | (mask >>> (8 - step))) & 255
}
export const has = (mask: number, i: number) => (mask & (1 << (i & 7))) !== 0
export const bar = (...beats: number[]) => beats.reduce((x, i) => x | (1 << (i - 1)), 0)
export const STEP = 40
export const barsPerSong = 8
export const LINK = 5.35
export const START_HP = 12
export const seasons: Word[] = [
  ['苔芽春林', 'Mosslight'],
  ['荷风泽国', 'Lilywater'],
  ['焰枫峡谷', 'Emberfall'],
  ['冬晓钟岭', 'Dawnbell'],
]
export const rules: Word[] = [
  ['慢慢来', 'Cozy'],
  ['守夜人', 'Keeper'],
  ['不熄之夜', 'Vigil'],
]
export const aims: Word[] = [
  ['最接近家门', 'First'],
  ['生命最高', 'Strong'],
  ['最靠近植株', 'Near'],
]
export const chapter: Word[] = [
  [
    '山雨把春钟的声音洗走了。棠团提起花灯，跟着第一簇铃芽学会了接拍。',
    'Rain washed the spring bell silent. Tumi lifts a lantern and listens for the next beat.',
  ],
  [
    '荷塘的风从两条水道钻进来。让不同的乐句在木桥两侧相遇。',
    'Two winds slip between the lilies. Let the two parts of your song meet on the bridge.',
  ],
  [
    '正午的茶壶冒起热气。甲壳军挤过枫桥，鼓和夜弦正合用。',
    'The kettle boils at noon. Armoured shells crowd the maple bridge. Tune the drum and lyre.',
  ],
  [
    '雪盖住了所有脚印。把四季的旋律带回山巅，让晨钟再响一次。',
    'The snow remembers no footsteps. Carry the four songs uphill to ring the bell at daybreak.',
  ],
]
export interface Voice {
  name: Word
  body: Word
  tone: string
  key: string
  cost: number
  range: number
  hit: number
  score: number
  mid: number
  paths: [{ name: Word; body: Word }, { name: Word; body: Word }]
}
export const voices: Voice[] = [
  {
    name: ['铃芽', 'Bellbud'],
    tone: '#ffcc5e',
    key: 'bud',
    cost: 52,
    range: 3.58,
    hit: 10,
    score: bar(1, 3, 5, 7),
    mid: 9,
    body: [
      '铜铃拨出清亮的短音，向一名访客发射种子。',
      'A bright plucked note sends a brass seed at one visitor.',
    ],
    paths: [
      {
        name: ['双生铃', 'Twin bells'],
        body: ['多打一名访客，第二发造成 80% 伤害。', 'A second seed hits another visitor for 80%.'],
      },
      {
        name: ['敲金', 'Hammered'],
        body: [
          '对一个目标的伤害提高 75%，穿透护甲。',
          'Deal 75% extra damage to one target. Ignore armour.',
        ],
      },
    ],
  },
  {
    name: ['冰芦笛', 'Rimepipe'],
    tone: '#6ee8fc',
    key: 'flute',
    cost: 68,
    range: 3.93,
    hit: 12,
    score: bar(2, 5, 8),
    mid: 75,
    body: ['吐出凉雾，令目标及身边的访客减速 38%。', 'A puff of cool air slows a small group by 38%.'],
    paths: [
      {
        name: ['长冬', 'Deep chill'],
        body: ['减速提高至 60%，持续更久。', 'Slow by 60% and hold the chill longer.'],
      },
      {
        name: ['碎冰', 'Brittle'],
        body: ['寒雾内的访客额外承受 35% 伤害。', 'Chilled visitors take 35% extra damage.'],
      },
    ],
  },
  {
    name: ['鼓点菇', 'Drumcap'],
    tone: '#ff8a69',
    key: 'drum',
    cost: 84,
    range: 3.4,
    hit: 30,
    score: bar(1, 5),
    mid: 116,
    body: [
      '低沉的鼓点震动地面，在落点周围造成范围伤害。',
      'A soft bass drum lands a heavy hit in a circle.',
    ],
    paths: [
      {
        name: ['余烬', 'Embers'],
        body: ['灼烧目标，在 2 秒内再造成 32 点伤害。', 'Leave embers for 32 damage over two seconds.'],
      },
      {
        name: ['重拍', 'Thunder'],
        body: ['扩大爆炸半径，命中时短暂定身。', 'Wider impact. Briefly stun each target.'],
      },
    ],
  },
  {
    name: ['月牙琴', 'Moonharp'],
    tone: '#ffa3d2',
    key: 'harp',
    cost: 98,
    range: 5.14,
    hit: 26,
    score: bar(2, 4, 7),
    mid: 46,
    body: [
      '琴声能跃至附近两名访客。每次跳跃减弱 30%。',
      'A long-range arpeggio hops twice, losing 30% per hop.',
    ],
    paths: [
      {
        name: ['回环', 'Cascades'],
        body: ['多跳两次，跳跃衰减降至 15%。', 'Gain two hops and lose only 15% per hop.'],
      },
      {
        name: ['拨云', 'Open sky'],
        body: ['对飞行访客与首领额外造成 130% 伤害。', 'Deal 130% extra damage to fliers and bosses.'],
      },
    ],
  },
  {
    name: ['蜜葫笙', 'Honeybass'],
    tone: '#a1e566',
    key: 'pear',
    cost: 80,
    range: 4.12,
    hit: 0,
    score: bar(3, 7),
    mid: 70,
    body: [
      '每音产 1 蜜露，初始上限每波 16。为身边的乐器提供至少 20% 的增伤。',
      'One dew per note with a starting cap of 16 per wave. Nearby hitters gain at least 20%.',
    ],
    paths: [
      { name: ['丰收', 'Harvest'], body: ['每拍产量与每波上限翻倍。', 'Double production and its cap.'] },
      {
        name: ['齐奏', 'Tutti'],
        body: ['基础伤害增益提升至 42%，范围扩大。', 'Raise the base bonus to 42% and extend the aura.'],
      },
    ],
  },
  {
    name: ['夜弦花', 'Duskwire'],
    tone: '#c6a0ff',
    key: 'lute',
    cost: 110,
    range: 4.8,
    hit: 58,
    score: bar(1, 6),
    mid: 14,
    body: [
      '穿甲长音。被击中的访客在 3 秒内受到 20% 额外伤害。',
      'Pierce armour and mark a visitor for 20% extra damage for 3 seconds.',
    ],
    paths: [
      {
        name: ['长夜', 'Nocturne'],
        body: ['对生命低于一半的目标造成 160% 额外伤害。', 'Deal 160% extra damage below half health.'],
      },
      {
        name: ['花信', 'Petal ink'],
        body: [
          '给目标附近的访客也施加印记。印记增幅提高至 40%。',
          'Spread ink to nearby visitors. Marks now amplify by 40%.',
        ],
      },
    ],
  },
]
export interface Species {
  name: Word
  body: Word
  hp: number
  speed: number
  debt: number
  dew: number
  tone: string
  fly?: boolean
  armor?: number
}
export const species: Species[] = [
  {
    name: ['绒绒怪', 'Fuzzling'],
    body: ['爱追逐低音的小家伙，成群靠近。', 'A fluffy creature drawn to bass notes. Travels in crowds.'],
    hp: 51,
    speed: 1.32,
    debt: 1,
    dew: 4,
    tone: '#b38de5',
  },
  {
    name: ['火尾快步', 'Cinderkit'],
    body: ['一跃而过。把冰芦笛放在长直道。', 'Sprints through the garden. Slow it down on the straight.'],
    hp: 41,
    speed: 2.26,
    debt: 1,
    dew: 4,
    tone: '#ff8b68',
  },
  {
    name: ['铜帽蜗', 'Bellback'],
    body: [
      '背着一面铜盾，削减每次普通命中的 6 点伤害。',
      'A heavy bronze shell blocks six damage per normal hit.',
    ],
    hp: 117,
    speed: 0.87,
    debt: 2,
    dew: 8,
    armor: 6,
    tone: '#66dbb7',
  },
  {
    name: ['流光蛾', 'Glimmer'],
    body: [
      '飞行，所受减速减半。合奏与月牙琴能克制它。',
      'Airborne, with half the usual slow. Try duets or a harp.',
    ],
    hp: 76,
    speed: 1.75,
    debt: 1,
    dew: 5,
    fly: true,
    tone: '#f2a9fb',
  },
  {
    name: ['苔医', 'Moss mender'],
    body: [
      '每 3 秒恢复附近同伴 11% 的生命。',
      'Restores 11% of nearby friends’ health every three seconds.',
    ],
    hp: 93,
    speed: 1.07,
    debt: 2,
    dew: 7,
    tone: '#a5ed78',
  },
  {
    name: ['灯笼果', 'Lantern pod'],
    body: ['落地破裂后，会放出两只迷你绒绒怪。', 'Drops two tiny fuzzlings when the pod bursts.'],
    hp: 130,
    speed: 1.14,
    debt: 2,
    dew: 7,
    tone: '#ef81aa',
  },
  {
    name: ['钳鼓甲', 'Clampdrum'],
    body: [
      '甲壳挡 9 点伤害。每隔几秒疾冲一次。',
      'Charges in short bursts. Heavy plates block nine damage.',
    ],
    hp: 187,
    speed: 0.96,
    debt: 3,
    dew: 9,
    armor: 9,
    tone: '#819edb',
  },
  {
    name: ['暮冠大蛾', 'Dusk Regent'],
    body: [
      '每两小节召来一只流光蛾。用花灯或三次合奏线命中打断它的咏唱。',
      'Summons a glimmer every two bars. Break a chant with one lantern strike or three duet hits.',
    ],
    hp: 680,
    speed: 0.82,
    debt: 5,
    dew: 30,
    armor: 4,
    fly: true,
    tone: '#ffc562',
  },
]
export interface Charm {
  name: Word
  body: Word
  key: string
  tone: string
}
export const charms: Charm[] = [
  {
    name: ['余音珠', 'Aftertone'],
    body: ['合奏线伤害提高 42%。', 'Duets deal 42% more damage.'],
    key: 'duet',
    tone: '#ffcc62',
  },
  {
    name: ['长藤环', 'Longvine'],
    body: ['连接距离增加 1.3，打击范围增加 8%。', 'Link 1.3 farther. Gain 8% range.'],
    key: 'vine',
    tone: '#7de6a3',
  },
  {
    name: ['松脂', 'Rosin'],
    body: ['所有直接演奏伤害提高 20%。', 'Direct notes hit 20% harder.'],
    key: 'bud',
    tone: '#ffc17a',
  },
  {
    name: ['昼露瓶', 'Sun flask'],
    body: ['立即获得 65 蜜露。', 'Collect 65 dew now.'],
    key: 'dew',
    tone: '#92eef2',
  },
  {
    name: ['橡子糖', 'Acorn drop'],
    body: ['家园回复 4 点，获得 16 蜜露。', 'Mend four hearts. Take 16 dew.'],
    key: 'heart',
    tone: '#ff9897',
  },
  {
    name: ['雾纱', 'Mist silk'],
    body: ['访客移动速度降低 10%。', 'Visitors move 10% slower.'],
    key: 'wind',
    tone: '#b6eaff',
  },
  {
    name: ['杖尖星', 'Starlight'],
    body: ['花灯蓄能加快 45%，伤害提高 25%。', 'Lantern charges 45% faster and hits 25% harder.'],
    key: 'star',
    tone: '#f8c976',
  },
  {
    name: ['雪晶', 'Snow prism'],
    body: ['第 1 拍的直接演奏伤害提高 90%。', 'Opening notes on beat one hit 90% harder.'],
    key: 'crystal',
    tone: '#bcafff',
  },
  {
    name: ['二重奏', 'Overdub'],
    body: [
      '如上一拍有邻居发声，本拍攻击额外提高 33%。',
      'Notes answering a neighbour deal 33% extra damage.',
    ],
    key: 'notes',
    tone: '#ffadd0',
  },
  {
    name: ['破甲针', 'Thorn'],
    body: ['所有命中无视访客护甲。', 'All hits pierce armour.'],
    key: 'needle',
    tone: '#dcccff',
  },
  {
    name: ['笋灯芯', 'New shoots'],
    body: ['新种植的费用降低 16%。', 'Plant new instruments for 16% less.'],
    key: 'leaf',
    tone: '#a7e477',
  },
  {
    name: ['绕梁', 'Refrain'],
    body: [
      '每波第 4 小节起直接演奏伤害提高 35%。',
      'From the fourth bar of each wave, gain 35% direct power.',
    ],
    key: 'loop',
    tone: '#ffca84',
  },
]

/** Each season has a different crown and an eight-step threat. */
export const verses: { name: Word; body: Word; tag: Word; ink: number; glint: number }[] = [
  {
    name: ['回春谣', 'Budsong'],
    tag: ['春', 'Spring'],
    body: ['大蛾恢复 12% 生命，其他访客回复 24%。', 'Regent heals 12%. Other visitors heal 24%.'],
    ink: 0xffb63d,
    glint: 0xe4496f,
  },
  {
    name: ['急流曲', 'Undertow'],
    tag: ['夏', 'Summer'],
    body: ['两只火尾快步在大蛾身后加入。', 'Two cinderkits join behind the regent.'],
    ink: 0x2de7c7,
    glint: 0x1774b9,
  },
  {
    name: ['焰风颂', 'Ember rush'],
    tag: ['秋', 'Autumn'],
    body: ['所有访客加速 65%，持续两小节。', 'All visitors rush 65% faster for two bars.'],
    ink: 0xf2653b,
    glint: 0x983951,
  },
  {
    name: ['冰寂调', 'Snow hush'],
    tag: ['冬', 'Winter'],
    body: ['冰封最近的两株乐器一小节。', 'Silence the nearest two instruments for a bar.'],
    ink: 0xa0e9ff,
    glint: 0x5861dc,
  },
]
