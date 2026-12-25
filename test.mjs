import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { TOPICS, WORDS, AVATARS, UI, img } from './words.js';
import { PINYIN, audio, joined, spoken, split } from './pinyin.js';
import { CAST, STORIES, look } from './stories.js';
import { UNITS, LESSONS } from './sentences.js';
import { PATH, REVIEW_SIZE, buildDialog, buildLesson, buildPinyin, buildReview, buildSentences, buildStory, comingDays, inOrder, isDue, isRight, pickOptions, remember, stateOf, streak, week } from './lesson.js';

/* Dữ liệu */
assert.equal(new Set(WORDS.map(w => w.zi)).size, WORDS.length, 'không trùng từ');
for (const t of TOPICS) {
  assert.equal(t.words.length % 5, 0, t.name);
  assert.equal(new Set(t.words.map(w => w.img)).size, t.words.length, `${t.name}: mỗi từ một ảnh`);
  assert.equal(new Set(t.words.map(w => w.vi)).size, t.words.length, `${t.name}: mỗi từ một nghĩa, để nối cặp được`);
}
for (const w of WORDS) {
  assert.equal([...w.zi].length, w.py.length, `${w.zi}: mỗi chữ một âm tiết`);
  assert.ok(w.vi, w.zi);
}
// Âm tiết hợp lệ: chỉ chữ thường và nhiều nhất một dấu thanh.
const sounds = PINYIN.flatMap(l => [...l.items.map(i => i.py), ...l.drills.flat()]);
for (const py of [...WORDS.flatMap(w => w.py), ...sounds.flat()]) {
  assert.match(split(py).base, /^[a-z]+$/, py);
  assert.ok((py.normalize('NFD').match(/[\u0304\u0301\u030c\u0300]/g) ?? []).length <= 1, py);
}
for (const l of PINYIN) for (const g of l.drills) assert.equal(new Set(g.map(String)).size, g.length, `${l.name}: ${g}`);
// Các bài pinyin dạy đủ thanh mẫu, vần và các cách viết với y, w.
const taught = new Set(PINYIN.flatMap(l => l.items.flatMap(i => i.part.split(' '))));
const all = 'b p m f d t n l g k h j q x zh ch sh r z c s a o e i u ü er ai ei ao ou ia ie iao iu ian iang in ing iong ua uo uai ui uan uang un ong üe üan ün an ang en eng yi ya ye yao you yan yang yin ying yong yu yue yuan yun wu wa wo wai wei wan wang wen weng zhi chi shi ri zi ci si';
assert.deepEqual(all.split(' ').filter(p => !taught.has(p)), [], 'âm chưa dạy');

/* Pinyin */
assert.deepEqual(split('lǜ'), { tone: 4, base: 'lv' });
assert.deepEqual(split('zi'), { tone: 5, base: 'zi' });
assert.equal(joined(['nǚ', 'ér']), "nǚ'ér");
assert.equal(joined(['xī', 'guā']), 'xīguā');
const say = zi => spoken(WORDS.find(w => w.zi === zi))?.join(' ');
assert.deepEqual(['你好', '不客气', '一样', '一起', '一点', '第一', '西瓜', '不', '一'].map(say), ['ní hǎo', 'bú kè qi', 'yí yàng', 'yì qǐ', 'yì diǎn', undefined, undefined, undefined, undefined]);
assert.deepEqual(spoken({ py: ['nǐ', 'hǎo'] }), ['ní', 'hǎo']);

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
assert.deepEqual(PATH.flatMap(l => l.words), WORDS, 'con đường đi qua mọi từ, đúng thứ tự');
for (const { topic, words } of PATH) {
  for (const review of [false, true]) {
    const steps = buildLesson(words, topic.words, review);
    assert.equal(steps.length, review ? 16 : 21, topic.name);
    assert.equal(steps.filter(s => s.type === 'pair').length, 1);
    check(steps);
  }
}
for (const t of TOPICS) for (const w of t.words) assert.equal(pickOptions(w, t.words).length, 4, w.zi);
for (const l of PINYIN) {
  const steps = buildPinyin(l);
  check(steps);
  for (const i of l.items) assert.ok(steps.some(s => s.type === 'meet' && s.word.py === i.py));
}

/* Truyện: câu hỏi nào cũng có đúng một đáp án, các nghĩa trong truyện không trùng nhau */
const LINES = STORIES.flatMap(s => s.lines);
assert.equal(new Set(STORIES.map(s => s.name)).size, STORIES.length, 'tên truyện là khóa lưu tiến độ');
for (const l of LINES) {
  assert.equal(l.times.length, l.words.length, `${l.zi}: mỗi từ một mốc giờ`);
  assert.ok(l.times.every((t, i) => !i || t > l.times[i - 1]), l.zi);
  assert.ok(l.stage.every(a => CAST[a.name] || !/\p{L}/u.test(a.name)), `${l.zi}: diễn viên lạ`);
}
for (const l of LINES) for (const w of l.words) assert.equal([...w.zi].length, w.py.length, `${w.zi} trong ${l.zi}`);
for (const s of STORIES) {
  assert.equal(new Set(s.lines.map(l => l.vi)).size, s.lines.length, s.name);
  const steps = buildStory(s);
  assert.equal(steps.length, 6, s.name);
  for (const { type, word, options } of steps.filter(x => x.options)) {
    assert.ok(word.zi, `${s.name}: câu hỏi phải chỉ tới một câu trong truyện`);
    assert.equal(new Set(options.map(o => o.vi)).size, 3, s.name);
    assert.equal(options.filter(o => (type === 'ask' ? o.right : same(o, word))).length, 1, s.name);
  }
}

/* Câu và hội thoại */
assert.equal(new Set(LESSONS.map(l => l.name)).size, LESSONS.length, 'tên bài là khóa lưu tiến độ');
const zis = tiles => tiles.map(t => t.zi);
// Bớt từng từ của câu khỏi các ô: xếp được là đủ ô.
const fits = (tiles, order) => { const left = zis(tiles); return order.split(' ').every(z => left.includes(z) && left.splice(left.indexOf(z), 1)); };
for (const l of LESSONS) {
  for (const s of l.lines) for (const w of s.words) {
    assert.ok(w.vi, `${w.zi} trong ${s.zi}: thiếu nghĩa`);
    assert.equal([...w.zi].length, w.py.length, `${w.zi} trong ${s.zi}`);
  }
  const steps = l.cast ? buildDialog(l) : buildSentences(l);
  for (const { word, tiles } of steps.filter(s => s.type === 'build')) {
    for (const o of word.orders) assert.ok(fits(tiles, o), `${word.zi}: thiếu ô để xếp "${o}"`);
    assert.ok(inOrder(word.words, word), word.zi);
    assert.ok(!inOrder([...word.words].reverse(), word), word.zi);
    const extra = tiles.filter(t => !word.words.includes(t));
    assert.ok(extra.every(t => word.words.every(w => w.py.join() !== t.py.join())), `${word.zi}: từ thừa nghe giống từ trong câu`);
    assert.equal(l.cast ? 2 : l.lines.find(x => x.zi === word.zi).extra.length, extra.length, `${word.zi}: số từ thừa`);
  }
  if (!l.cast) {
    assert.equal(steps.length, 17, l.name);
    assert.equal(l.lines.length, 5, l.name);
    assert.equal(new Set(l.lines.map(s => s.vi)).size, 5, `${l.name}: năm nghĩa khác nhau để nghe chọn được`);
    for (const { options } of steps.filter(s => s.type === 'fill')) {
      assert.equal(new Set(options.map(o => o.zi)).size, 3, l.name);
      assert.equal(options.filter(o => o.right).length, 1, l.name);
    }
    continue;
  }
  assert.ok(CAST[l.cast], l.cast);
  assert.ok(l.lines.every((s, i) => s.mine === !!(i % 2)) && l.lines.at(-1).mine, `${l.name}: hai người nói xen kẽ, người học nói cuối`);
  for (const { options, word } of steps.filter(s => s.type === 'chat')) {
    assert.equal(options.length, 3, word.zi);
    assert.equal(options.filter(o => o.right).length, 1, word.zi);
    assert.equal(new Set(options.map(o => o.zi)).size, 3, word.zi);
  }
}

/* Khóa bài */
const states = dones => dones.map((_, i) => stateOf(dones, i)).join();
assert.equal(states([true, false, false]), 'done,now,todo');
assert.equal(states([true, false, true, false]), 'done,now,done,todo', 'bài đã học từ trước vẫn mở');
assert.equal(states([true, true]), 'done,done');

/* Chuỗi ngày */
const at = (y, m, d, h = 9) => new Date(y, m - 1, d, h);
const days = Object.fromEntries(['2026-12-30', '2026-12-31', '2027-01-01', '2026-12-27'].map(d => [d, 1]));
assert.equal(streak(days, at(2027, 1, 1, 23)), 3, 'qua năm mới');
assert.equal(streak(days, at(2027, 1, 2, 0)), 3, 'hôm nay chưa học, chuỗi còn');
assert.equal(streak(days, at(2027, 1, 3)), 0, 'bỏ một ngày là mất');
assert.equal(streak({}, at(2027, 1, 1)), 0);
assert.deepEqual([week(at(2027, 1, 3))[0].key, week(at(2027, 1, 3))[6].key], ['2026-12-28', '2027-01-03'], 'chủ nhật là cuối tuần');
assert.equal(week(at(2027, 1, 4))[0].key, '2027-01-04');

/* Ôn từ sắp quên */
const today = at(2026, 12, 30);
assert.deepEqual(remember(undefined, false, today), [0, '2026-12-31'], 'từ mới học thì mai ôn');
assert.deepEqual(remember(undefined, true, today), [1, '2027-01-02'], 'từ học từ trước, ôn đúng');
let entry = [0, '2026-12-30'];
const plan = [];
for (let day = today, i = 0; i < 7; i++) {
  entry = remember(entry, true, day);
  plan.push(entry[1]);
  day = new Date(`${entry[1]}T09:00`);
}
assert.deepEqual(plan, ['2027-01-02', '2027-01-09', '2027-01-23', '2027-02-22', '2027-04-23', '2027-06-22', '2027-08-21'], 'đúng thì cách 3, 7, 14, 30, 60 ngày rồi giữ 60');
assert.deepEqual(remember([3, '2027-01-20'], true, today), [3, '2027-01-20'], 'ôn sớm không đổi lịch');
assert.deepEqual(remember([3, '2027-01-20'], false, today), [0, '2026-12-31'], 'sai thì mai gặp lại');
assert.deepEqual([undefined, [0, '2026-12-29'], [0, '2026-12-30'], [0, '2026-12-31']].map(n => isDue(n, today)), [true, true, true, false]);
assert.deepEqual(comingDays(today).map(d => `${d.name} ${d.key}`).slice(0, 3), ['Nay 2026-12-30', 'Mai 2026-12-31', 'T6 2027-01-01']);
for (let i = 0; i + REVIEW_SIZE <= WORDS.length; i += 3) for (const n of [1, 3, REVIEW_SIZE]) {
  const words = WORDS.slice(i, i + n), steps = buildReview(words);
  check(steps);
  assert.deepEqual(new Set(steps.filter(s => s.options).map(s => s.word)), new Set(words), 'từ nào cũng được hỏi');
  for (const s of steps.filter(x => x.type === 'pair')) assert.equal(new Set(s.words.map(w => w.vi)).size, s.words.length);
}

/* Tệp: đủ và không thừa */
const SENTENCES = LESSONS.flatMap(l => l.lines.flatMap(s => [s, ...s.wrong ?? []]));
const files = [...SENTENCES.map(s => s.audio), ...LESSONS.flatMap(l => l.img ?? []), ...WORDS.map(audio), ...sounds.map(py => audio({ py })), ...LINES.map(l => l.audio), ...LINES.flatMap(l => l.stage.map(a => look(a.name))), ...STORIES.map(s => s.img), ...WORDS.map(w => w.img), ...TOPICS.map(t => t.img), ...[...AVATARS, ...UI].map(img)];
// Hình tròn màu dạng SVG chỉ vài trăm byte.
const missing = [...new Set(files)].filter(f => !existsSync(f) || statSync(f).size < (f.endsWith('.svg') ? 100 : 500));
assert.deepEqual(missing, [], `thiếu ${missing.length} tệp`);
const extra = ['audio/tu', 'audio/am', 'audio/truyen', 'audio/cau', 'img'].flatMap(d => readdirSync(d).map(f => `${d}/${f}`)).filter(f => !files.includes(f));
assert.deepEqual(extra, [], 'tệp thừa');

console.log(`OK: ${TOPICS.length} chủ đề, ${WORDS.length} từ, ${PINYIN.length} bài pinyin, ${new Set(sounds.map(String)).size} âm, ${STORIES.length} truyện, ${LESSONS.filter(l => !l.cast).length} mẫu câu, ${LESSONS.filter(l => l.cast).length} hội thoại`);
