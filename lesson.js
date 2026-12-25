import { split } from './pinyin.js';

export const LESSON_SIZE = 5;

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 5 từ chưa thuộc tiếp theo. Muốn ôn, hoặc đã thuộc hết, thì lấy 5 từ đã thuộc bất kỳ (bỏ bước làm quen).
export function buildLesson(topicWords, learned, wantReview = false) {
  const known = topicWords.filter(w => learned[w.zi]);
  const fresh = topicWords.filter(w => !learned[w.zi]).slice(0, LESSON_SIZE);
  const review = known.length > 0 && (wantReview || !fresh.length);
  const words = review ? shuffle(known).slice(0, LESSON_SIZE) : fresh;
  const as = type => word => ({ type, word, ...(type === 'write' ? {} : { options: pickOptions(word, topicWords) }) });
  const steps = [];
  if (review) steps.push(...words.map(as('look')));
  else for (let i = 0; i < words.length; i += 2) {
    const pair = words.slice(i, i + 2);
    steps.push(...pair.map(word => ({ type: 'meet', word })), ...pair.toReversed().map(as('look')));
  }
  steps.push(...shuffle(words).map(as('listen')), ...shuffle(words).map(as('write')));
  return { review, words, steps };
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
