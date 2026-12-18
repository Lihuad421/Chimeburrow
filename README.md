# Chimeburrow · 苔铃守夜

**[Play in your browser · 在线守夜](https://lihuad421.github.io/Chimeburrow/)**　 /　[Download the offline game](https://github.com/Lihuad421/Chimeburrow/raw/refs/heads/main/index.html)　 /　[中文指南](#守夜指南)

Plant a bell on one side of the path and a reed pipe on the other. Let them play one step apart. Every time they answer each other, a thread of sound cuts across the trail. Move a note and you change both the music and the defense.

![In-game footage of the spring and winter regents](nocturne.svg)

*Two encounters captured in the 3D game with a scripted player. Single player, playable with a mouse or touch. The game and its editors run locally.*

## First night

1. Choose **Start journey**. Tap the two glinting stumps to plant a Bellbud and a Rimepipe. The music button auditions the pair.
2. Select a plant. Tap a lit step, then an empty one, to move a note. The number above each thread counts the possible duets per bar. Try **Auto tune** if the line disappears.
3. Choose **Nightfall**. Keep one charge for the lantern. Aim at a group to stun it, or wait until the Dusk Regent begins an eight-step chant. Break the chant with one lantern strike or three hits from a duet.
4. Pick a gift after the wave. Grow a plant to level three to choose a branch. Moving and swapping cost nothing. A refund returns the dew actually spent on the plant.

| Input | Action |
|---|---|
| 1–6 · R | Pick an instrument · audition the arrangement |
| Space · Esc | Launch or pause · cancel the current action or open the pause menu |
| Q then click | Aim and cast the lantern for one charge |
| E | Replay every available instrument at extra strength for 1½ charges |
| F · M | Change simulation speed · toggle audio |
| Drag in the field guide | Turn a model. Tap it to animate it |
| Arrows · Z · Shift+Z | Nudge the selected map marker · undo · redo |

| Tumi in the field guide | Tuning a duet at Twinstream |
|---|---|
| ![The keeper on the rotating model stand](tumi.svg) | ![Arranging the garden on a two-entry summer island](duet.svg) |
| **Map maker** | **Emberfall** |
| ![Live route editor and movable markers](workshop.svg) | ![The autumn regent in combat](maple.svg) |

## Keep playing

- **Story map** has twelve groves across four seasons. Six have a second entrance. Choose one of three difficulty settings. Keep eight hearts for two stars or all twelve for three. Stars unlock new cloaks in the guide.
- **Night runs** offers a daily seven-wave score starting at midnight UTC, an endless mode with a regent every fourth wave, and a shared numeric seed for the same trail, weather and waves.
- **Map maker** lets you move 5–16 markers on a 3D island. Adjust season, weather and tempo. Play six waves, undo edits, or share a `.grove` file. The number shown in the editor is a fingerprint. Send the file to reproduce a hand-drawn path.
- **Song studio** merges matching plants from your last arrangement into six instrument rows. Compose eight bars, transpose or change tempo, and export stereo WAV, type 1 MIDI or an editable `.dew` score.

Try [Snowknot · example map](snowknot.grove) and [Dawn · example song](dawn.dew). Use **Download raw file** on GitHub, then **Open** in the corresponding editor.

Progress stays in the current browser and origin. Story, daily, endless, seeded and user-made runs each have a separate checkpoint. Exiting during battle restores the planning phase before that wave. A pending gift also survives a reload. Map and song files travel between players manually. There is no hosted account, live multiplayer or cloud save.

## 守夜指南

在小路两侧种下乐器。相邻两株在前后两拍发声，连接线就会打击经过的访客。混搭乐器能提高合奏伤害。点亮拍再点空拍可以移音，点「自动接拍」能为当前乐器寻找合适的节奏。

- **第一晚**　从「开始守夜」进入，点两处发光树桩，种下铃芽和冰芦笛，试听后选择「入夜」。每波结束挑选夜礼。白天可以免费移动、交换和全额回收植株。
- **打断咏唱**　春季首领会治疗，夏季会召来援兵，秋季会加速，冬季会冰封乐器。八拍倒计时内，用一格花灯直接命中，或让合奏线命中三次。
- **快捷键**　数字键 1–6 选乐器，R 试听，空格开战或暂停，Q 瞄准花灯后点击地面，E 返场，F 调整速度，M 静音。触屏可直接点选。暂停菜单可保存隐藏界面的照片。
- **绘径工坊**　拖动路标重画路线，松手后树桩会重新生长。可调整季节、天气和节拍。用「打开」读入 [雪结地图](snowknot.grove)，也可以把自己设计的六波挑战导出为 `.grove` 发给朋友。
- **林间乐房**　载入最近布阵，或打开 [晨光示例乐谱](dawn.dew)。同类乐器合并为一行。可在八小节里编曲，导出 MIDI、WAV 或可再次编辑的 `.dew`。
- **本地进度**　五类挑战各自保存。战斗中离开会回到本波准备阶段。更换浏览器或从网页版切到离线版时，存档不会自动迁移。

## Build and test

Double-click `index.html` in a modern browser with WebGL 2. The document contains the renderer, original geometry, synth, illustrations, fonts and licenses. No network connection is needed to play. If your browser restricts storage for local files, use the local server.

With Node.js 22.18+ or 24 installed, run

```sh
npm ci
npm run verify
npm start
```

Open [the local game](http://127.0.0.1:4472/). The development server listens on loopback. The build regenerates `index.html` and `THIRD-PARTY.txt`.

- `npm run verify` runs strict TypeScript checks, the simulation and file format tests, and the build. Tests exercise all 65,536 rhythm pairs, twelve campaign victories, four boss effects, both counters, save recovery, portable maps and audio exports.
- `npm run test:browser` plays an entire grove in installed Chrome. It also checks touch input, model viewing, map editing, checkpoints, photo capture, score round trips and unexpected network requests. Set `BROWSER=msedge` to use Edge.
- `npm run portraits` regenerates the eighteen interface portraits from the 3D models in Chrome. Run `npm run build` afterwards to include them. Rasterisation can differ between GPUs.

| Source | Responsibility |
|---|---|
| [garden.ts](garden.ts) · [catalog.ts](catalog.ts) | Fixed 40 Hz simulation, rhythm masks, link collisions, growth, enemies, gifts and seasonal chants |
| [trails.ts](trails.ts) · [workshop.ts](workshop.ts) | Arc-length splines, route editor, marker constraints and numeric map format |
| [clay.ts](clay.ts) · [keeper.ts](keeper.ts) · [botany.ts](botany.ts) · [visitors.ts](visitors.ts) | Indexed geometry, vertex colours, articulated models and animation |
| [meadow.ts](meadow.ts) · [village.ts](village.ts) · [lens.ts](lens.ts) · [traces.ts](traces.ts) | Island generation, shaders, camera, visitor pooling and combat effects |
| [score.ts](score.ts) · [jukebox.ts](jukebox.ts) · [studio.ts](studio.ts) | Per-voice synthesis, Web Audio scheduling, step sequencer and file writers |
| [main.ts](main.ts) · [pages.ts](pages.ts) · [field.ts](field.ts) · [diary.ts](diary.ts) | Input, bilingual menus, HUD, saves, rewards and collection |

## Credits and license

Project code, models, designs, music and artwork are released under [MIT](LICENSE). The title illustration and seasonal map were generated for this project with OpenAI's built-in image tool. [Art notes and prompts](art-notes.md) describe both. All gameplay scenes, the keeper, instruments and visitors are built in code. The preview images come from the running game.

The offline game includes Three.js, Fraunces and Nunito. Their licenses are in [THIRD-PARTY.txt](THIRD-PARTY.txt) and the built document.
