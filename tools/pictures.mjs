// Lấy hình phẳng Noto Emoji (SVG) cho mọi từ, chủ đề, avatar và hình giao diện trong words.js. Thứ không có emoji thì tự vẽ ở OWN.
//
// npm i @iconify-json/noto      (ở một thư mục tạm)
// node tools/pictures.mjs <thư mục tạm>/node_modules/@iconify-json/noto
import { readFileSync, writeFileSync } from 'node:fs';
import { TOPICS, WORDS, AVATARS, UI, img } from '../words.js';
import { STORIES, look } from '../stories.js';
import { LESSONS } from '../sentences.js';

const write = (file, w, h, body) => writeFileSync(new URL(`../${file}`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>\n`);
const read = name => JSON.parse(readFileSync(`${process.argv[2]}/${name}.json`, 'utf8'));
const set = read('icons');
const names = Object.fromEntries(Object.entries(read('chars')).map(([code, name]) => [code.toLowerCase().replaceAll('-fe0f', ''), name]));

/* ---------- Hình tự vẽ, khung 128 x 128 ---------- */
const rect = (x, y, w, h, fill, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const ball = (x, y, r = 19) => dot(x, y, r, '#f4622c') + `<path d="M${x - r * 0.55} ${y - r * 0.2}a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.5}-${r * 0.45}" fill="none" stroke="#ffb18f" stroke-width="4" stroke-linecap="round"/>`;
const crate = (x, y, w = 62, h = 54) => rect(x, y, w, h, '#b97f4d', 5) + rect(x + 5, y + 5, w - 10, h - 10, '#dba970', 3) + rect(x + 5, y + h / 2 - 3, w - 10, 6, '#b97f4d');
const table = rect(20, 56, 9, 60, '#a56a3e', 3) + rect(99, 56, 9, 60, '#a56a3e', 3) + rect(8, 46, 112, 14, '#d59a5e', 6);
const openBox = inside => rect(24, 44, 80, 40, '#8c5a34', 5) + inside + rect(18, 66, 92, 50, '#dba970', 6) + rect(18, 66, 92, 9, '#b97f4d', 4);
const star = (x, y, r, turn = 0) => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - 0.5 + turn), d = i % 2 ? r * 0.382 : r; return `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`; }).join('L')}z" fill="#ffde2e"/>`;
const compass = (letter, turn) => dot(64, 64, 58, '#5d7a8c') + dot(64, 64, 50, '#fff') + `<g transform="rotate(${turn} 64 64)"><path d="M64 20 80 64H48z" fill="#f4622c"/><path d="M64 108 80 64H48z" fill="#c4d2da"/></g>` + dot(64, 64, 17, '#5d7a8c') + `<text x="64" y="73" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="25" fill="#fff">${letter}</text>`;
const OWN = {
  ban: table,
  phong: rect(6, 14, 116, 100, '#fbdfb9', 8) + rect(6, 88, 116, 26, '#c98f52', 8) + rect(18, 28, 34, 34, '#fff', 3) + rect(22, 32, 26, 26, '#9bd6f5', 2) + rect(33, 32, 4, 26, '#fff') + rect(80, 36, 30, 60, '#a56a3e', 3) + rect(84, 40, 22, 56, '#d59a5e', 2) + dot(89, 70, 3, '#ffde2e') + rect(16, 78, 50, 20, '#4c9bd6', 6) + rect(16, 68, 18, 16, '#fff', 5),
  'tu-lanh': rect(30, 6, 68, 112, '#8fb4c8', 9) + rect(35, 11, 58, 34, '#dcecf4', 5) + rect(35, 50, 58, 62, '#dcecf4', 5) + rect(41, 22, 6, 16, '#5d7a8c', 3) + rect(41, 58, 6, 24, '#5d7a8c', 3) + rect(38, 118, 10, 5, '#5d7a8c') + rect(80, 118, 10, 5, '#5d7a8c'),
  'may-giat': rect(18, 8, 92, 112, '#c4d2da', 9) + rect(23, 13, 82, 20, '#eef4f7', 5) + dot(92, 23, 6, '#5d7a8c') + rect(30, 19, 30, 8, '#8fd0c0', 3) + rect(23, 38, 82, 77, '#eef4f7', 5) + dot(64, 77, 32, '#5d7a8c') + dot(64, 77, 25, '#9bd6f5') + '<path d="M40 82c8-8 16 6 24 0s16-6 24 0a25 25 0 0 1-48 0z" fill="#4c9bd6"/>',
  tren: table + ball(64, 27),
  duoi: table + ball(64, 96),
  trong: openBox(ball(64, 56)),
  ngoai: openBox('') + ball(100, 24) + '<path d="M58 58C58 34 66 24 76 23" fill="none" stroke="#5d7a8c" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 11"/>',
  truoc: crate(26, 22, 76, 66) + ball(64, 92, 24),
  sau: ball(64, 36, 26) + crate(26, 46, 76, 66),
  canh: crate(8, 52, 66, 60) + ball(98, 93),
  giua: crate(4, 60, 38, 52) + crate(86, 60, 38, 52) + ball(64, 93),
  nhieu: [[26, 100], [64, 100], [102, 100], [45, 67], [83, 67], [64, 34]].map(([x, y]) => ball(x, y)).join(''),
  it: ball(64, 100),
  bac: compass('B', 0),
  dong: compass('Đ', 90),
  nam: compass('N', 180),
  tay: compass('T', 270),
  'trung-quoc': rect(4, 22, 120, 84, '#e2261c', 8) + star(32, 50, 15) + [[56, 33, 0.1], [65, 43, 0.25], [65, 56, 0], [56, 66, 0.15]].map(([x, y, turn]) => star(x, y, 5.500, turn)).join(''),
  'viet-nam': rect(4, 22, 120, 84, '#e2261c', 8) + star(64, 66, 28),
};
const files = new Set([...TOPICS, ...WORDS].map(x => x.img).concat([...AVATARS, ...UI].map(img), LESSONS.flatMap(l => l.img ?? []), STORIES.flatMap(s => [s.img, ...s.lines.flatMap(l => l.stage.map(a => look(a.name)))])));
for (const file of files) {
  const own = OWN[file.slice(4, -4)];
  if (own) { write(file, 128, 128, own); continue; }
  const name = names[file.slice(4, -4).split('-').map(c => c.padStart(4, '0')).join('-')];
  const art = set.icons[name] ?? set.icons[set.aliases[name]?.parent];
  if (!art) throw new Error(`thiếu hình: ${file}`);
  write(file, art.width ?? set.width, art.height ?? set.height, art.body);
}
console.log(files.size, 'hình');
