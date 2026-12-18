import { voices } from './catalog.ts'
const pen: Record<string, string> = {
  pen: 'm4 15 11-11a2.8 2.8 0 0 1 4 4L8 19l-6 2ZM13 6l4 4M4 15l4 4M13 21h9',
  bud: 'M4 17c4-4 0-12 8-12 8 0 4 8 8 12ZM9.5 20q2.5 3 5 0M12 5C7 5 5 3 5 1q5 0 7 4Zm0 0q2-5 7-4 0 4-7 4Z',
  flute: 'M3 7h5v12H3zM9.5 3h5v16h-5zM16 9h5v10h-5zM3 13h18M3 16h18',
  drum: 'M3 10q9 5 18 0v8q-9 5-18 0zM3 10q4-3 9-2 5-1 9 2M7 12l3 7 4-7 3 7M5 2l8 7M20 2l-8 7',
  harp: 'M4 5c7-6 9 7 16 1 1 17-16 22-16 4ZM8 6v10M12 8v11M16 9v6',
  pear: 'M14 5c3 3 2 5 1 6 11 12-17 14-8 1 3-3 0-5 3-7M12 7q-1-5 5-5M10 15v2m4-1v2',
  lute: 'M5 5v7q0 5 7 7 7-2 7-7V5M12 3l3 7-3 5-3-5zM12 19v3',
  play: 'M6 3.5v17L20 12z',
  pause: 'M7.5 4v16M16.5 4v16',
  fast: 'M3 5l8 7-8 7V5Zm10 0 8 7-8 7V5Z',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  cog: 'M9 5 10 2h4l1 3 2 1 3-.4 2 3.2-2 2v2.4l2 2-2 3.2-3-.4-2 1-1 3h-4l-1-3-2-1-3 .4-2-3.2 2-2v-2.4l-2-2L4 5.6 7 6zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  back: 'M20 12H4l7-7M4 12l7 7',
  right: 'm9 5 7 7-7 7',
  left: 'm15 5-7 7 7 7',
  close: 'M5 5l14 14M19 5 5 19',
  map: 'm2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15m8-12v15',
  notes:
    'M9 17V6l11-3v12M9 9l11-3M9 17a3 2.5-20 1 1-6 1 3 2.5-20 1 1 6-1M20 15a3 2.5-20 1 1-6 1 3 2.5-20 1 1 6-1',
  book: 'M2 5q6-2 10 1 4-3 10-1v15q-6-2-10 0-4-2-10 0zM12 6v14M6 9l2 .4M16 10l3-.5',
  lamp: 'M5 8h14l-2 11H7zM4 8l8-5 8 5M12 3V1m0 21v-3m0-7-1 2 1 1 1-1z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.3 1.3M18 18l1.3 1.3M5 19l1.3-1.3M18 6l1.3-1.3',
  moon: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12ZM17 2q0 4 4 4-4 0-4 4 0-4-4-4 4 0 4-4Z',
  star: 'm12 2 3 6.6 7 .9-5.2 5 1.3 7L12 18l-6.1 3.5 1.3-7L2 9.5l7-.9Z',
  crown: 'm3 7 5 4 4-8 4 8 5-4-2 11H5ZM6 21h12',
  wind: 'M2 11h14q6 0 5-5-2-4-5 0M2 15h13q5 0 4 4-1 3-4 0M3 7h6q4 0 2-3-1-2-3 0',
  loop: 'M12 12C6 3 1 7 2 13s6 5 10-1c6-9 11-5 10 1s-6 5-10-1Z',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9q0-4 4-3c5 2-1 6-1 7v1m0 3v.1',
  home: 'M2 11 12 3l10 8M5 10v11h5v-7h4v7h5V9',
  leaf: 'M4 20q-6-15 16-17 2 19-16 17Zm0 0 11-12m-5 6v-4m2 2h4',
  crystal: 'm3 9 4-6h10l4 6-9 12zM3 9h18M12 21 8 9l4-6 4 6z',
  needle: 'M4 21 15 4q7-5 5 2zM15 4l5 2M8 15l3 2',
  vine: 'M12 22V10Q12 2 22 3 21 13 12 12M12 17Q2 18 2 8 12 6 12 17Z',
  dew: 'M12 2C10 7 4 11 5 16c2 8 14 7 14-1 0-3-4-8-7-13ZM9 14q-1 3 2 4',
  heart: 'M12 21C-4 10 3 0 10 5l2 2 2-2c7-5 14 5-2 16Z',
  duet: 'M10 14q4 4 8 0l3-3a6 6 0 0 0-8-8l-2 2M14 10q-4-4-8 0l-3 3a6 6 0 0 0 8 8l2-2',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  skill: 'm4 20 13-13 2 2L6 22ZM5 3v5M2.5 5.5h5M17 15v6m-3-3h6M15 2v2m-1-1h2',
  plus: 'M12 4v16M4 12h16',
  minus: 'M4 12h16',
  ok: 'm4 12 5 6L21 5',
  next: 'M3 12h17l-7-7m7 7-7 7',
  undo: 'M4 10h10c8 0 8 10 0 10h-3M4 10l6-6m-6 6 6 6',
  redo: 'M20 10H10c-8 0-8 10 0 10h3M20 10l-6-6m6 6-6 6',
  download: 'M4 15v6h16v-6M12 3v13m-5-5 5 5 5-5',
  upload: 'M4 15v6h16v-6M12 16V3m-5 5 5-5 5 5',
  stop: 'M5 5h14v14H5z',
  screen: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  photo: 'M3 7h5l2-3h5l2 3h4v13H3zm13 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  move: 'M2 12h20M12 2v20M6 8l-4 4 4 4m12-8 4 4-4 4M8 6l4-4 4 4M8 18l4 4 4-4',
  focus:
    'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 2v4m0 12v4M2 12h4m12 0h4m-6 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  upgrade: 'm3 17 9-8 9 8m-18-6 9-8 9 8M12 10v11',
  rotate: 'M4 10a8.5 8.5 0 1 1 1 8M4 10V4m0 6h6',
  copy: 'M4 4h11v4M4 4v11h4M8 8h12v13H8Z',
  trash: 'M4 7h16M10 4h4M6 7l1 14h10l1-14m-8 4v6m4-6v6',
  die: 'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4ZM8 8v.1m8 0V8m-4 4v.2M8 16v.2m8 0V16',
}
export function mark(name: string) {
  return `<svg class="mark ${name}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.84" stroke-linecap="round" stroke-linejoin="round"><path d="${pen[name] || pen.bud}"/></svg>`
}
export function portrait(n: number) {
  return `<span class="face" aria-hidden="true" style="background-position:${20 * (n % 6)}% ${50 * Math.floor(n / 6)}%"></span>`
}
export const button = (a: string, text: string, css = '', icon = '', desc = '', inactive = false) =>
  `<button type="button" data-action="${a}" class="${css}" ${desc ? `title="${desc}" aria-label="${desc}"` : ''} ${inactive ? 'disabled' : ''}>${icon ? mark(icon) : ''}${text}</button>`
export const round = (a: string, icon: string, title: string, other = '', inactive = false) =>
  button(a, '', 'round ' + other, icon, title, inactive)
export const three = (n: number) =>
  `<span class="starline">${[0, 1, 2].map((j) => `<i class="${n > j ? 'lit' : ''}">${mark('star')}</i>`).join('')}</span>`
export const zero = (n: number) => String(n).padStart(2, '0')
export function motes() {
  return `<div aria-hidden="true" class="motes">${Array.from({ length: 24 }, (_, i) => `<i style="--x:${(9 + i * 41.13) % 100}%;--y:${(31 + i * 23.6) % 100}%;--t:${5 + (i % 7)}s;--d:-${(i * 0.9) % 9}s"></i>`).join('')}</div>`
}
export const twig = `<svg viewBox="0 0 90 32" class="twig" aria-hidden="true"><path d="M2 30Q29 6 83 11M23 17Q27-4 52 3Q33 5 23 17M41 13Q56 8 69 24Q51 21 41 13M68 10Q73-1 89 2Q80 10 68 10M14 21Q4 13 19 4Q15 11 14 21M28 19Q41 15 47 29Q35 28 28 19" fill="currentColor"/></svg>`
export const quietBand = () =>
  `<span class="adorn" aria-hidden="true">${twig}${mark('bud')}${twig}</span>`
export function swatch(index: number) {
  return `style="--hue:${voices[index].tone}"`
}
