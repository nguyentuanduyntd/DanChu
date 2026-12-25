import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { TOPICS, WORDS, AVATARS, img } from './words.js';
import { PINYIN, audio, joined, spoken, split } from './pinyin.js';
import { buildLesson, buildPinyin, isRight, pickOptions } from './lesson.js';

/* Dữ liệu */
assert.equal(new Set(WORDS.map(w => w.zi)).size, WORDS.length, 'không trùng từ');
for (const t of TOPICS) {
  assert.equal(t.words.length % 5, 0, t.name);
  assert.equal(new Set(t.words.map(w => w.img)).size, t.words.length, `${t.name}: mỗi từ một ảnh`);
}
for (const w of WORDS) {
  assert.equal([...w.zi].length, w.py.length, `${w.zi}: mỗi chữ một âm tiết`);
  assert.ok(w.vi, w.zi);
}
// Âm tiết hợp lệ: chỉ chữ thường và nhiều nhất một dấu thanh.
const sounds = PINYIN.flatMap(l => [...l.items.map(i => i.py), ...l.drills.flat()]);
for (const py of [...WORDS.flatMap(w => w.py), ...sounds]) {
  assert.match(split(py).base, /^[a-z]+$/, py);
  assert.ok((py.normalize('NFD').match(/[\u0304\u0301\u030c\u0300]/g) ?? []).length <= 1, py);
}
for (const l of PINYIN) for (const g of l.drills) assert.equal(new Set(g).size, g.length, `${l.name}: ${g}`);

/* Pinyin */
assert.deepEqual(split('lǜ'), { tone: 4, base: 'lv' });
assert.deepEqual(split('zi'), { tone: 5, base: 'zi' });
assert.equal(joined(['nǚ', 'ér']), "nǚ'ér");
assert.equal(joined(['xī', 'guā']), 'xīguā');
assert.deepEqual(spoken(['nǐ', 'hǎo']), ['ní', 'hǎo']);
assert.equal(spoken(['xī', 'guā']), null);

/* Chấm phần gõ */
for (const ok of ['nihao', 'ni hao', 'Nǐ hǎo', 'ní hảo']) assert.ok(isRight(ok, ['nǐ', 'hǎo']), ok);
for (const ok of ['lv', 'lü', 'lǜ']) assert.ok(isRight(ok, ['lǜ']), ok);
assert.ok(!isRight('lu', ['lǜ']));
assert.ok(!isRight('gou', ['guǒ']));
assert.ok(!isRight('', ['guǒ']));
for (const [telex, py] of [['yạning', ['yǎn', 'jing']], ['ẻduo', ['ěr', 'duo']], ['ưo', ['wǒ']], ['ưeiịn', ['wéi', 'jīn']], ['láohi', ['lǎo', 'shī']]]) assert.ok(isRight(telex, py), telex);

/* Bài học: chơi hết mọi bài, câu nào cũng có đúng một đáp án */
const same = (a, b) => a.zi === b.zi && a.py.join() === b.py.join();
const check = steps => steps.filter(s => s.options).forEach(s => {
  assert.equal(s.options.filter(o => same(o, s.word)).length, 1);
  assert.equal(new Set(s.options.map(o => o.py.join())).size, s.options.length, 'các lựa chọn nghe khác nhau');
});
for (const t of TOPICS) {
  const learned = {};
  for (let i = 0; i < t.words.length / 5; i++) {
    const { review, words, steps } = buildLesson(t.words, learned);
    assert.ok(!review && words.length === 5 && steps.length === 20, t.name);
    check(steps);
    words.forEach(w => { learned[w.zi] = 1; });
  }
  assert.ok(buildLesson(t.words, learned).review, 'thuộc hết thì ôn');
  for (const w of t.words) assert.equal(pickOptions(w, t.words).length, 4, w.zi);
}
for (const l of PINYIN) {
  const steps = buildPinyin(l);
  check(steps);
  for (const i of l.items) assert.ok(steps.some(s => s.type === 'meet' && s.word.py[0] === i.py));
}

/* Tệp: đủ và không thừa */
const files = [...WORDS.map(audio), ...sounds.map(py => audio({ py: [py] })), ...WORDS.map(w => w.img), ...TOPICS.map(t => t.img), ...[...AVATARS, '🐢'].map(img)];
// Hình tròn màu dạng SVG chỉ vài trăm byte.
const missing = [...new Set(files)].filter(f => !existsSync(f) || statSync(f).size < (f.endsWith('.svg') ? 100 : 500));
assert.deepEqual(missing, [], `thiếu ${missing.length} tệp`);
const extra = ['audio/tu', 'audio/am', 'img'].flatMap(d => readdirSync(d).map(f => `${d}/${f}`)).filter(f => !files.includes(f));
assert.deepEqual(extra, [], 'tệp thừa');

console.log(`OK: ${TOPICS.length} chủ đề, ${WORDS.length} từ, ${PINYIN.length} bài pinyin, ${new Set(sounds).size} âm`);
