// Lấy hình phẳng Noto Emoji (SVG) cho mọi từ, chủ đề, avatar và hình giao diện trong words.js.
//
// npm i @iconify-json/noto      (ở một thư mục tạm)
// node tools/pictures.mjs <thư mục tạm>/node_modules/@iconify-json/noto
import { readFileSync, writeFileSync } from 'node:fs';
import { TOPICS, WORDS, AVATARS, UI, img } from '../words.js';
import { STORIES, look } from '../stories.js';

const read = name => JSON.parse(readFileSync(`${process.argv[2]}/${name}.json`, 'utf8'));
const set = read('icons');
const names = Object.fromEntries(Object.entries(read('chars')).map(([code, name]) => [code.toLowerCase().replaceAll('-fe0f', ''), name]));
const files = new Set([...TOPICS, ...WORDS].map(x => x.img).concat([...AVATARS, ...UI].map(img), STORIES.flatMap(s => [s.img, ...s.lines.flatMap(l => l.stage.map(a => look(a.name)))])));
for (const file of files) {
  const name = names[file.slice(4, -4).split('-').map(c => c.padStart(4, '0')).join('-')];
  const art = set.icons[name] ?? set.icons[set.aliases[name]?.parent];
  if (!art) throw new Error(`thiếu hình: ${file}`);
  writeFileSync(new URL(`../${file}`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${art.width ?? set.width} ${art.height ?? set.height}">${art.body}</svg>\n`);
}
console.log(files.size, 'hình');
