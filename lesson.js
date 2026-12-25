import { split } from './pinyin.js';
import { TOPICS } from './words.js';

export const LESSON_SIZE = 5;
// Con đường từ vựng: mọi bài của mọi chủ đề, theo đúng thứ tự học.
export const PATH = TOPICS.flatMap(topic => Array.from({ length: topic.words.length / LESSON_SIZE }, (_, i) => ({ topic, words: topic.words.slice(i * LESSON_SIZE, (i + 1) * LESSON_SIZE) })));
// Bài chưa xong đầu tiên là bài đang học, các bài chưa xong sau nó còn khóa.
export const stateOf = (dones, i) => (dones[i] ? 'done' : i === dones.indexOf(false) ? 'now' : 'todo');

/* ---------- Chuỗi ngày học, tính theo giờ trên máy ---------- */
export const dayKey = date => date.toLocaleDateString('sv'); // 2026-12-25
const shift = (now, days) => dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
export function streak(days, now = new Date()) {
  let n = 0;
  if (days[dayKey(now)]) n++; // hôm nay chưa học thì chuỗi tới hôm qua vẫn còn
  for (let back = 1; days[shift(now, -back)]; back++) n++;
  return n;
}
export const week = (now = new Date()) => ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((name, i) => ({ name, key: shift(now, i - (now.getDay() + 6) % 7) }));

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Làm quen và chọn chữ, nghe, nối cặp, rồi gõ. Ôn thì bỏ bước làm quen.
export function buildLesson(words, topicWords, review) {
  const as = type => word => ({ type, word, ...(type === 'write' ? {} : { options: pickOptions(word, topicWords) }) });
  const steps = [];
  if (review) steps.push(...words.map(as('look')));
  else for (let i = 0; i < words.length; i += 2) {
    const pair = words.slice(i, i + 2);
    steps.push(...pair.map(word => ({ type: 'meet', word })), ...pair.toReversed().map(as('look')));
  }
  steps.push(...shuffle(words).map(as('listen')), { type: 'pair', words }, ...shuffle(words).map(as('write')));
  return steps;
}

// 4 lựa chọn khác ảnh và khác cách đọc: 他 và 她 nghe giống hệt nhau.
export function pickOptions(word, topicWords) {
  const options = [word];
  for (const w of shuffle(topicWords)) {
    if (options.length < 4 && options.every(o => o.img !== w.img && o.py.join() !== w.py.join())) options.push(w);
  }
  return shuffle(options);
}

// Bài pinyin: cứ 3 âm mới thì nghe thử ngay, rồi phân biệt các âm dễ nhầm, cuối cùng nghe và gõ lại.
export function buildPinyin({ items, drills }) {
  const sound = py => ({ py: [py] });
  const listen = (group, py = shuffle(group)[0]) => ({ type: 'listen', word: sound(py), options: shuffle(group).map(sound) });
  const steps = [];
  for (let i = 0; i < items.length; i += 3) {
    const met = items.slice(i, i + 3);
    steps.push(...met.map(item => ({ type: 'meet', word: { ...item, py: [item.py] } })));
    // Nhóm cuối có thể chỉ còn 1 âm: mượn thêm âm ở nhóm trước.
    const group = items.slice(Math.max(0, i + met.length - 3), i + met.length).map(x => x.py);
    steps.push(...shuffle(met).slice(0, 2).map(x => listen(group, x.py)));
  }
  const again = shuffle(drills);
  steps.push(...again.map(g => listen(g)));
  // Gõ không cần dấu thanh, nên bài thanh điệu thì nghe thêm một lượt thay cho gõ.
  if (sameSound(drills[0])) steps.push(...again.map(g => listen(g)));
  else steps.push(...shuffle(items).slice(0, 4).map(x => ({ type: 'write', word: sound(x.py) })));
  return steps;
}

// Xem phim, rồi trắc nghiệm: 2 câu nghe chọn nghĩa, 3 câu hỏi về truyện.
export function buildStory(story) {
  const { lines, asks } = story;
  return [
    { type: 'film', story },
    ...shuffle(lines).slice(0, 2).map(word => ({ type: 'hear', word, options: shuffle([word, ...shuffle(lines.filter(l => l !== word)).slice(0, 2)]) })),
    ...asks.map(({ line, question, answers }) => ({ type: 'ask', word: line, question, options: shuffle(answers.map((vi, i) => ({ vi, right: !i }))) })),
  ];
}
export const sameSound = group => group.every(py => split(py).base === split(group[0]).base);

// Chấm phần chữ, bỏ qua dấu thanh và dấu cách. ü gõ là v hoặc ü.
// Bộ gõ Telex biến "yanjing" thành "yạning": có dấu tiếng Việt thì trả dấu về phím đã bấm rồi so các chữ cái.
const TELEX = { '\u0301': 's', '\u0300': 'f', '\u0309': 'r', '\u0303': 'x', '\u0323': 'j', '\u0306': 'w', '\u031b': 'w' };
export function isRight(typed, py) {
  const want = py.map(s => split(s).base).join('');
  const raw = typed.toLowerCase().normalize('NFD');
  const plain = raw.replace(/u\u0308/g, 'v').replace(/[^a-z]/g, '');
  if (plain === want) return true;
  const keys = raw.replace(/đ/g, 'dd').replace(/u\u031b/g, 'w').replace(/([a-z])(\p{M}*?)\u0302/gu, '$1$1$2').replace(/\p{M}/gu, m => TELEX[m] ?? '').replace(/[^a-z]/g, '');
  const sorted = s => [...s].sort().join('');
  return keys !== plain && sorted(keys) === sorted(want);
}
