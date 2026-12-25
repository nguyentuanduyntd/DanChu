// Chiếu một truyện như phim hoạt hình: bối cảnh vẽ bằng SVG, nhân vật là hình emoji gắn thêm thân, phụ đề chạy theo giọng đọc.
import { CAST, look } from './stories.js';
import { joined } from './pinyin.js';
import { img } from './words.js';

const GAP = 550; // nghỉ giữa hai câu, mili giây

/* ---------- Bối cảnh, khung 100 x 125, chân nhân vật ở y = 83 ---------- */
const rect = (x, y, w, h, fill, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const oval = (cx, cy, rx, ry, fill) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${rect(-1.5, -9, 3, 10, '#a5744a', 1)}${oval(0, -15, 8, 9, '#5cb86b')}${oval(-3, -18, 3, 3, '#7acb84')}</g>`;
const pine = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${rect(-1.2, -4, 2.4, 5, '#8c6b52')}<path d="M0-26 8-13H-8zM0-19 10-3H-10z" fill="#4f9a86"/><path d="M0-26 3.5-20.500H-3.500z" fill="#fff"/></g>`;
const cloud = (x, y, s = 1, fill = '#fff') => `<g class="drift" transform="translate(${x} ${y}) scale(${s})">${oval(0, 0, 9, 4, fill)}${oval(-3, -3, 4.500, 4, fill)}${oval(3, -4, 5, 5, fill)}</g>`;
const window_ = (x, y) => rect(x, y, 24, 24, '#fff', 2) + rect(x + 2, y + 2, 9.2, 20, '#bfe6fa', 1) + rect(x + 12.800, y + 2, 9.2, 20, '#bfe6fa', 1);
const room = (wall, floor, skirt) => rect(0, 0, 100, 74, wall) + rect(0, 71.500, 100, 3, skirt) + rect(0, 74, 100, 51, floor);
const outdoors = rect(0, 0, 100, 125, '#c9ecfb') + oval(82, 14, 7, 7, '#ffd75e') + cloud(22, 18) + cloud(62, 28, 0.7);
const SCENES = {
  sân: outdoors + oval(20, 78, 45, 18, '#a8dda0') + oval(85, 80, 45, 16, '#bce5a8') + tree(8, 72, 1.1) + tree(93, 73, 0.9) + rect(0, 73, 100, 52, '#8fd080') + oval(50, 96, 46, 9, '#a3da93'),
  phòng: room('#fdeacb', '#dba970', '#fff') + window_(66, 14) + rect(12, 16, 18, 15, '#c98f52', 1) + rect(14, 18, 14, 11, '#8fd0c0') + oval(50, 92, 44, 9, '#79bfae') + oval(50, 92, 37, 6.500, '#93d1c1'),
  tối: room('#51618f', '#3e4a73', '#6a7aa8') + rect(66, 14, 24, 24, '#8d9bc4', 2) + rect(68, 16, 20, 20, '#1f2a55', 1) + oval(80, 24, 4.500, 4.500, '#ffe48a') + oval(82, 22.500, 4, 4, '#1f2a55') + oval(50, 92, 44, 9, '#5a6a9c'),
  quán: room('#fbdfb9', '#c88d5c', '#f7ecd9') + rect(49.500, 0, 1, 12, '#8a5a36') + `<path d="M42 18a8 7 0 0 1 16 0z" fill="#e0752f"/>` + rect(8, 20, 20, 3, '#c98f52', 1) + rect(72, 20, 20, 3, '#c98f52', 1) + rect(12, 12, 4, 8, '#8fd0c0', 1) + rect(19, 14, 5, 6, '#ffd75e', 1) + rect(77, 13, 5, 7, '#7fb7e0', 1) + rect(85, 11, 4, 9, '#8fd0c0', 1) + rect(47.500, 64, 5, 26, '#a56a3e') + oval(50, 91, 12, 2.500, '#a56a3e') + oval(50, 65, 25, 6, '#a56a3e') + oval(50, 63, 25, 6, '#efc48e'),
  tiệm: room('#fff0c9', '#cf9a68', '#f0d9a4') + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 12.5} 0h12.500v11a6.250 5 0 0 1-12.500 0z" fill="${i % 2 ? '#fff' : '#3aa679'}"/>`).join('') + rect(10, 38, 80, 3, '#b97f4d', 1) + rect(16, 27, 9, 11, '#7fb7e0', 1) + rect(29, 30, 12, 8, '#ffd75e', 1) + rect(46, 26, 7, 12, '#e98b4a', 1) + rect(58, 30, 9, 8, '#8fd0c0', 1) + rect(72, 27, 11, 11, '#b99be0', 1),
  khám: room('#dcf4ee', '#b4ddd2', '#fff') + window_(68, 14) + rect(12, 14, 24, 24, '#fff', 3) + `<path d="M24 34c-9-6-9-14-4.500-14 2.500 0 4 1.500 4.500 3 .5-1.500 2-3 4.500-3 4.500 0 4.500 8-4.500 14z" fill="#3aa679"/>` + rect(0, 80, 100, 45, '#c3e6dc'),
  lớp: room('#fdf1d3', '#dba970', '#f3ddb0') + rect(16, 10, 68, 36, '#b97f4d', 2) + rect(18.500, 12.500, 63, 31, '#2f7159', 1) + rect(26, 41.500, 9, 2, '#fff', 0.5) + rect(0, 82, 100, 43, '#d29f66'),
  vẽ: room('#fdeacb', '#dba970', '#fff') + `<path d="M50 14 30 86M50 14 70 86" stroke="#a56a3e" stroke-width="2.600" stroke-linecap="round"/>` + rect(27, 24, 46, 38, '#c98f52', 1.500) + rect(29, 26, 42, 34, '#fffdf6', 1) + rect(25, 61, 50, 3, '#a56a3e', 1),
  tuyết: rect(0, 0, 100, 125, '#cfe3f3') + oval(18, 78, 42, 20, '#e6f1fa') + oval(84, 80, 40, 18, '#edf5fc') + pine(10, 74, 1.1) + pine(90, 75, 1.2) + pine(76, 72, 0.7) + rect(0, 74, 100, 51, '#f8fbff'),
  đêm: rect(0, 0, 100, 125, '#25346b') + oval(20, 80, 46, 18, '#2c4379') + oval(86, 82, 42, 16, '#30497f') + [[12, 12], [30, 24], [90, 34], [66, 9], [44, 14], [8, 40]].map(([x, y]) => oval(x, y, 0.7, 0.7, '#ffe9a8')).join('') + rect(0, 74, 100, 51, '#3a5a80'),
  phố: outdoors + rect(2, 30, 20, 46, '#f3c98b', 1) + rect(24, 40, 18, 36, '#9fd0c4', 1) + rect(60, 36, 17, 40, '#f0b487', 1) + rect(79, 26, 19, 50, '#a9bfe4', 1) + [6, 14].flatMap(x => [36, 46, 56].map(y => rect(x, y, 4, 5, '#fff7e0', 0.5))).join('') + [83, 91].flatMap(x => [32, 42, 52].map(y => rect(x, y, 4, 5, '#fff7e0', 0.5))).join('') + tree(51, 75, 1) + rect(0, 74, 100, 6, '#e3e2dc') + rect(0, 80, 100, 45, '#7d8790') + [4, 30, 56, 82].map(x => rect(x, 94, 14, 1.600, '#f4f1e4', 0.5)).join(''),
};
const snow = Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${-(i * 0.73) % 6}s;scale:${0.6 + (i % 3) * 0.3}"></i>`).join('');

/* ---------- Nhân vật ---------- */
const arm = (side, shirt, skin) => `<g class="arm ${side}"><path d="M${side === 'left' ? '34 20 L16 44' : '66 20 L84 44'}" stroke="${shirt}" stroke-width="15" stroke-linecap="round"/><circle cx="${side === 'left' ? 14 : 86}" cy="47" r="7.500" fill="${skin}"/></g>`;
// Thân thú: màu lông, màu tay chân, màu bụng, rồi đuôi và vằn vẽ thêm.
const tail = (color, wide = 9) => `<path d="M76 62C92 64 97 52 93 38" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="round"/>`;
const stripes = `<path d="M18 38l11 3M17 49l11 1M20 60l10-2M82 38l-11 3M83 49l-11 1M80 60l-10-2" stroke="#2f2f2f" stroke-width="4" stroke-linecap="round"/>`;
const PETS = {
  '🐯': ['#ff8e01', '#f08200', '#ffe6cf', tail('#ff8e01') + '<path d="M87 57l4 6M90.500 49l9 1" stroke="#2f2f2f" stroke-width="3.500"/>', stripes],
  '🐰': ['#b5c2c8', '#a2b1b8', '#ffffff'],
  '🐵': ['#b6885a', '#a4784c', '#ffcd88', tail('#a4784c', 7)],
  '🐶': ['#ffe3b8', '#f0cd98', '#fff6e4', tail('#865b51')],
  '🐱': ['#ffc022', '#f2b20f', '#fff1c9', tail('#ffc022')],
  '🦊': ['#ff6011', '#4a4a4c', '#ffffff', tail('#ff6011', 17) + '<path d="M93.500 41 93 37" stroke="#fff" stroke-width="16" stroke-linecap="round"/>'],
  '🐨': ['#a8a8aa', '#97989b', '#e9e9ea'],
  '🐸': ['#b7d019', '#a4bc12', '#f0f6c0'],
  '🦁': ['#fec000', '#efb200', '#ffe9ac', tail('#fec000', 7) + oval(92, 36, 7, 8, '#865c50')],
  '🐲': ['#12ad53', '#0f9547', '#ffd97a', tail('#12ad53', 12) + '<path d="M89 65l9 2-3-9zM98 53l7-2-6-6z" fill="#fdb20d"/>', '<path d="M34 42h32M31 51h38M34 60h32" stroke="#f0b43c" stroke-width="2.500" stroke-linecap="round"/>'],
};
const svg = inside => `<svg class="body" viewBox="0 0 100 82" aria-hidden="true">${inside}</svg>`;
const BODY = 'M50 6C28 6 16 27 16 46C16 64 31 72 50 72S84 64 84 46C84 27 72 6 50 6z';
const FUR = '#4d4d4d'; // cùng màu tai và viền của hình đầu gấu trúc
const panda = svg(`
  ${rect(21, 52, 25, 29, FUR, 12)}${rect(54, 52, 25, 29, FUR, 12)}
  <path d="${BODY}" fill="#fff" stroke="${FUR}" stroke-width="3.6"/>
  <path d="M50 6C34 6 24 16 19 30Q50 41 81 30C76 16 66 6 50 6z" fill="${FUR}"/>
  ${arm('left', FUR, FUR)}${arm('right', FUR, FUR)}`);
const animal = ([fur, limb, belly, behind = '', marks = '']) => svg(`
  ${behind}${rect(21, 52, 25, 29, limb, 12)}${rect(54, 52, 25, 29, limb, 12)}
  <path d="${BODY}" fill="${fur}"/>${oval(50, 50, 21, 19, belly)}${marks}
  ${arm('left', limb, limb)}${arm('right', limb, limb)}`);
const person = (shirt, skin) => svg(`
  <g fill="#4a5568">${rect(32, 54, 14, 25, '#4a5568', 6)}${rect(54, 54, 14, 25, '#4a5568', 6)}</g>
  ${arm('left', shirt, skin)}${arm('right', shirt, skin)}
  <path d="M30 24Q30 8 50 8T70 24L74 58Q74 66 66 66H34Q26 66 26 58z" fill="${shirt}"/>`);
const doll = (body, face, cls = '') => `<div class="move">${body}<img class="${cls}" src="${face}" alt="" width="128" height="128" loading="lazy" draggable="false"></div>`;
// Diễn viên trong phim, theo tên trong CAST.
export const figure = name => {
  const [, shirt, skin] = CAST[name] ?? [];
  return doll(!CAST[name] ? '' : shirt ? person(shirt, skin) : panda, look(name));
};
// Con vật người học chọn làm nhân vật. Hình chim cánh cụt đã có sẵn cả thân; hình đầu khỉ chừa trống phía dưới nên phải hạ xuống.
export const pet = emoji => (emoji === '🐧' ? doll(svg(''), img(emoji), 'whole')
  : doll(PETS[emoji] ? animal(PETS[emoji]) : panda, img(emoji), emoji === '🐵' ? 'low' : ''));
// Câu có pinyin trên đầu từng từ.
export const ruby = words => words.map(w => `${w.before}<ruby lang="zh-CN">${w.zi}<rt lang="zh-Latn-pinyin">${joined(w.py)}</rt></ruby>${w.after}`).join('<wbr>');
// Hai người đứng nói chuyện trong một bối cảnh.
export const stage = (scene, left, right) => `<div class="stage" aria-hidden="true"><svg class="bg" viewBox="0 32 100 62" preserveAspectRatio="xMidYMax slice">${SCENES[scene]}</svg><div class="figure puppet">${left}</div><div class="figure puppet">${right}</div></div>`;
function actor(name) {
  const el = document.createElement('div');
  el.innerHTML = figure(name);
  return el;
}

/* ---------- Máy chiếu ---------- */
const ICON = {
  play: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>',
  pause: '<path d="M8.500 6v12M15.500 6v12" stroke-width="4"/>',
  again: '<path d="M5 12a7 7 0 1 0 2.300-5.200M5 4v4h4"/>',
  back: '<path d="M18 6v12l-9-6z" fill="currentColor"/><path d="M6 6v12"/>',
  skip: '<path d="M6 6v12l9-6z" fill="currentColor"/><path d="M18 6v12"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none">${ICON[name]}</svg>`;

export const filmHtml = (story, sub, turtle) => `
  <div class="film-box ${sub.zh ? 'zh-on' : ''} ${sub.vi ? 'vi-on' : ''}">
    <div class="screen">
      <div class="world" aria-hidden="true"></div>
      <div class="sub"><p class="zh"></p><p class="vi"></p></div>
      <div class="poster"><h1 tabindex="-1">${story.name}</h1><span class="big">${icon('play')}</span></div>
    </div>
    <div class="bars" aria-hidden="true">${story.lines.map(() => '<i></i>').join('')}</div>
    <div class="knobs">
      <button type="button" data-knob="back" aria-label="Câu trước">${icon('back')}</button>
      <button type="button" data-knob="play" data-focus aria-label="Phát">${icon('play')}</button>
      <button type="button" data-knob="skip" aria-label="Câu sau">${icon('skip')}</button>
      <button type="button" data-knob="slow" aria-label="Đọc chậm" aria-pressed="false"><img src="${turtle}" alt="" width="128" height="128"></button>
      <button type="button" data-knob="zh" aria-label="Phụ đề chữ Hán" aria-pressed="${!!sub.zh}" lang="zh-CN">中</button>
      <button type="button" data-knob="vi" aria-label="Phụ đề tiếng Việt" aria-pressed="${!!sub.vi}">Việt</button>
    </div>
  </div>`;

// speak(câu, tốc độ, báo khi trình duyệt chặn phát) dùng chung trình phát của trang. onEnd chạy khi chiếu hết phim.
export function wireFilm(root, { lines }, { player, speak, sub, saveSub, onEnd }) {
  const $ = sel => root.querySelector(sel);
  const film = $('.film-box'), world = $('.world'), poster = $('.poster');
  const bars = root.querySelectorAll('.bars i');
  let at = -1, playing = false, slow = false, scene = '', words = [], timer;
  let cast = new Map();

  function set(line) {
    if (line.scene !== scene) { // đổi cảnh thì cắt hẳn, không cho nhân vật cũ trôi sang
      scene = line.scene;
      cast = new Map();
      world.innerHTML = `<svg class="bg" viewBox="0 0 100 125" preserveAspectRatio="none">${SCENES[scene]}</svg>${scene === 'tuyết' ? `<div class="snow">${snow}</div>` : ''}`;
    }
    const seen = {}, keep = new Set();
    for (const { name, x, y, size, act, talk } of line.stage) {
      seen[name] = (seen[name] ?? 0) + 1;
      const id = name + seen[name];
      keep.add(id);
      if (!cast.has(id)) {
        cast.set(id, actor(name));
        world.append(cast.get(id));
      }
      const el = cast.get(id);
      el.className = `actor ${CAST[name] ? 'puppet' : 'prop'} ${act} ${talk ? 'talk' : ''}`;
      el.style.cssText = `--x:${x};--y:${y};--s:${size};z-index:${CAST[name] ? 2 : 3}`;
    }
    for (const [id, el] of cast) if (!keep.has(id)) {
      cast.delete(id);
      el.classList.add('gone');
      setTimeout(() => el.remove(), 350);
    }
    $('.zh').innerHTML = ruby(line.words);
    $('.vi').textContent = line.vi;
    words = $('.zh').querySelectorAll('ruby');
  }
  function paint() {
    if (!film.isConnected) return;
    const line = lines[at], t = player.currentTime;
    const now = Math.max(0, line.times.findLastIndex(s => s <= t));
    words.forEach((w, i) => w.classList.toggle('now', i === now && !player.ended));
    bars[at].style.setProperty('--p', player.ended ? 1 : t / player.duration || 0);
    if (playing) requestAnimationFrame(paint);
  }
  function state(on, over = false) {
    playing = on;
    film.classList.toggle('playing', on);
    poster.classList.toggle('over', over);
    $('.big').innerHTML = icon(over ? 'again' : 'play');
    const knob = $('[data-knob="play"]');
    knob.innerHTML = icon(over ? 'again' : on ? 'pause' : 'play');
    knob.setAttribute('aria-label', over ? 'Xem lại' : on ? 'Dừng' : 'Phát');
  }
  function run(i) {
    clearTimeout(timer);
    at = i;
    film.classList.add('begun');
    set(lines[i]);
    bars.forEach((b, j) => b.style.setProperty('--p', j < i ? 1 : 0));
    state(true);
    speak(lines[i], slow ? 0.65 : 1, () => state(false));
    player.onended = () => {
      paint();
      timer = setTimeout(() => {
        if (!film.isConnected || !playing) return;
        if (lines[at + 1]) return run(at + 1);
        state(false, true);
        onEnd();
      }, GAP);
    };
    requestAnimationFrame(paint);
  }
  function toggle() {
    if (at < 0 || poster.classList.contains('over')) return run(0);
    if (playing) { state(false); clearTimeout(timer); player.pause(); return; }
    if (player.ended) return run(Math.min(at + 1, lines.length - 1)); // dừng đúng lúc nghỉ giữa hai câu
    state(true);
    player.play().catch(() => state(false));
    requestAnimationFrame(paint);
  }
  const knobs = {
    play: toggle,
    back: () => run(Math.max(0, at - 1)),
    skip: () => run(Math.min(at + 1, lines.length - 1)),
    slow: b => { slow = !slow; b.setAttribute('aria-pressed', slow); player.playbackRate = slow ? 0.65 : 1; },
  };
  for (const kind of ['zh', 'vi']) knobs[kind] = b => {
    sub[kind] = sub[kind] ? 0 : 1;
    b.setAttribute('aria-pressed', !!sub[kind]);
    film.classList.toggle(`${kind}-on`, !!sub[kind]);
    saveSub();
  };
  root.querySelectorAll('[data-knob]').forEach(b => { b.onclick = () => knobs[b.dataset.knob](b); });
  $('.screen').onclick = toggle;
  // Tải trước để mạng chậm không khựng giữa phim; lỗi thì tới câu đó tải lại.
  new Set(lines.flatMap(l => [l.audio, ...l.stage.map(a => look(a.name))])).forEach(f => fetch(f).catch(() => {}));
  set(lines[0]);
}
