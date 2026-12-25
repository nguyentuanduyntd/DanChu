import { TOPICS, WORDS, AVATARS, img } from './words.js';
import { PINYIN, audio, joined, spoken, split } from './pinyin.js';
import { STORIES, look } from './stories.js';
import { UNITS, LESSONS } from './sentences.js';
import { figure, filmHtml, pet, ruby, stage, wireFilm } from './film.js';
import { PATH, LESSON_SIZE, REVIEW_SIZE, buildDialog, buildLesson, buildPinyin, buildReview, buildSentences, buildStory, comingDays, dayKey, inOrder, isDue, isRight, remember, sameSound, shuffle, stateOf, streak, week } from './lesson.js';

const app = document.getElementById('app');
const card = document.getElementById('card');
const $ = sel => app.querySelector(sel);
const $$ = sel => app.querySelectorAll(sel);

/* ---------- Lưu trên máy ---------- */
const KEY = 'dan-chu';
const EMPTY = { learned: {}, nho: {}, pinyin: {}, cau: {}, truyen: {}, days: {}, sub: { zh: 1, vi: 1 } };
const HEARTS = 5;
let me = null;
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved?.name && AVATARS.includes(saved.avatar)) me = { ...EMPTY, ...saved };
} catch { /* chưa có hoặc hỏng: coi như người mới */ }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* trình duyệt chặn lưu: vẫn học được phiên này */ }
}
const count = words => words.filter(w => me.learned[w.zi]).length;
// Các từ đến lúc ôn, từ quá hẹn lâu nhất đứng đầu.
const dueWords = () => WORDS.filter(w => me.learned[w.zi] && isDue(me.nho[w.zi])).sort((a, b) => (me.nho[a.zi]?.[1] ?? '').localeCompare(me.nho[b.zi]?.[1] ?? ''));
// Từ mới học thì hẹn mai ôn; từ đã học thì dời lịch theo kết quả vừa làm.
function noteWords(words, missed) {
  for (const w of words) {
    me.nho[w.zi] = remember(me.nho[w.zi], !!me.learned[w.zi] && !missed.has(w));
    me.learned[w.zi] = 1;
  }
}

/* ---------- Âm thanh ---------- */
const player = new Audio();
let upNext; // hẹn giờ đọc câu kế trong hội thoại; bấm nghe câu khác thì hủy
// onBlocked: trình duyệt không cho tự phát khi người dùng chưa bấm gì.
function speak(word, rate = 1, onBlocked) {
  clearTimeout(upNext);
  player.onended = null;
  player.src = word.audio ?? audio(word);
  player.playbackRate = rate;
  player.play().catch(e => { if (e.name === 'NotAllowedError') onBlocked?.(); }); // bị từ khác ngắt thì bỏ qua
}
let ctx;
function ding(right) {
  if (!window.AudioContext) return;
  ctx ??= new AudioContext();
  (right ? [660, 990] : [240, 190]).forEach((freq, i) => {
    const t = ctx.currentTime + i * 0.09;
    const osc = new OscillatorNode(ctx, { frequency: freq, type: 'triangle' });
    const gain = new GainNode(ctx, { gain: 0.18 });
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  });
}

/* ---------- Mảnh giao diện dùng chung ---------- */
const pic = (src, cls = '') => `<img class="pic ${cls}" src="${src}" alt="" width="128" height="128" loading="lazy" draggable="false">`;
const icon = (body, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none">${body}</svg>`;
const ICON = {
  speaker: icon('<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.2a8 8 0 0 1 0 11.6"/>'),
  close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: icon('<path d="M5.5 12.5l4.5 4.5L19 7.5"/>'),
  star: icon('<path d="M12 2.8l2.8 5.9 6.4.8-4.700 4.400 1.200 6.400L12 17.200l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.8z" fill="currentColor" stroke-width="1.500"/>'),
  cup: icon('<path d="M7 3.500h10v6.500a5 5 0 0 1-10 0zM12 15v3M8.500 20h7" fill="currentColor"/><path d="M7 5.500H3.500c0 3.500 1.200 5 3.800 5.300M17 5.500h3.500c0 3.500-1.200 5-3.800 5.300" stroke-width="2"/>'),
  list: icon('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
};
// Hình nhiều màu cho thanh menu và ô số từ
const flat = body => `<svg class="flat" viewBox="0 0 32 32" aria-hidden="true">${body}</svg>`;
const TAB = {
  '': flat('<path d="M5 14h22v12a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#ffc800"/><path d="M12.500 29v-7a3.500 3.500 0 0 1 7 0v7z" fill="#a56a3e"/><path d="M3.500 15.500 16 5l12.500 10.500" fill="none" stroke="#ff4b4b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'),
  pinyin: flat('<rect x="3" y="3" width="26" height="26" rx="7" fill="#1cb0f6"/><text x="16" y="23.500" text-anchor="middle" font-size="21" font-weight="900" fill="#fff">ā</text>'),
  cau: flat('<path d="M7 4h18a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5H15l-7 6v-6H7a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z" fill="#ff9600"/><path d="M8 11h5M17 11h7M8 16.500h8M20 16.500h4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'),
  truyen: flat('<path d="M16 8.500C12 5.500 7 5.200 2.500 6v19.500c4.500-.8 9.500-.5 13.500 2.500 4-3 9-3.300 13.500-2.500V6C25 5.200 20 5.500 16 8.500z" fill="#b070ec"/><path d="M6.500 12c2-.2 4 .1 6 1M6.500 17.500c2-.2 4 .1 6 1M25.500 12c-2-.2-4 .1-6 1M25.500 17.500c-2-.2-4 .1-6 1" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/><path d="M16 8.500V28" stroke="#8f4fcc" stroke-width="2"/>'),
};
const RECALL = flat('<rect x="3" y="3" width="26" height="26" rx="7" fill="#a765e6"/><path d="M22.500 12.500A7.500 7.500 0 1 0 23.500 17M23.500 8v5h-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>');
const CARD = flat('<rect x="5" y="2" width="22" height="28" rx="6" fill="#1cb0f6"/><text x="16" y="22.500" text-anchor="middle" font-size="18" fill="#fff" lang="zh-CN">字</text>');
// Đường đi của giọng theo từng thanh; thanh nhẹ là một chấm.
const CONTOUR = ['M4 5H36', 'M4 19Q24 17 36 4', 'M4 11C10 24 22 24 36 7', 'M4 4L36 20'];
const tone = py => {
  const d = CONTOUR[split(py).tone - 1];
  return `<svg class="tone" viewBox="0 0 40 24" aria-hidden="true" fill="none">${d ? `<path d="${d}"/>` : '<path d="M20 12h.01"/>'}</svg>`;
};
const latin = text => `<span class="py" lang="zh-Latn-pinyin">${text}</span>`;
const hanzi = (word, tag = 'h1') => `
  <${tag} class="han" tabindex="-1" style="--n:${word.py.length}">
    ${word.py.map((py, i) => `<span>${tone(py)}${latin(py)}<b lang="zh-CN">${word.zi[i]}</b></span>`).join('')}
  </${tag}>`;
const listenButtons = () => `
  <div class="say">
    <button type="button" class="round" data-say="1" aria-label="Nghe">${ICON.speaker}</button>
    <button type="button" class="round slow" data-say="0.65" aria-label="Nghe chậm">${pic(img('🐢'))}</button>
  </div>`;
const wordCard = w => `
  ${pic(w.img, 'hero')}
  ${hanzi(w)}
  <p class="meaning">${w.vi}</p>
  ${spoken(w) ? `<p>Khi nói đọc thành ${latin(spoken(w).join(' '))}</p>` : ''}
  ${listenButtons()}`;
// Đường giọng vẽ theo âm nghe được, nên từ có biến điệu thì khác dấu trên chữ.
const heard = py => spoken(WORDS.find(w => w.py.length > 1 && w.py.join() === py.join()) ?? { py }) ?? py;
const soundCard = ({ part, py, note }) => `
  <p class="part">${part}</p>
  <div class="tones">${heard(py).map(tone).join('')}</div>
  <h1 class="sound" tabindex="-1">${latin(joined(py))}</h1>
  <p class="note">${note}</p>
  ${listenButtons()}`;
const friend = (art, cls = '') => `<div class="figure puppet ${cls}" aria-hidden="true">${art}</div>`;
const buddy = cls => friend(pet(me?.avatar ?? AVATARS[0]), cls); // con vật người học đã chọn
const talk = (inside, cls) => `<div class="talk">${buddy(cls)}<div class="say-box">${inside}</div></div>`;
const wireListen = (root, say) => root.querySelectorAll('[data-say]').forEach(b => b.onclick = () => say(+b.dataset.say));
const wireCards = () => $$('[data-word]').forEach(b => b.onclick = () => openCard(WORDS.find(w => w.zi === b.dataset.word)));

function show(html, cls) {
  app.className = cls;
  app.innerHTML = html;
  scrollTo(0, 0);
  ($('[data-focus]') || $('h1'))?.focus({ preventScroll: true });
}
function openCard(word) {
  card.innerHTML = `${wordCard(word)}<form method="dialog"><button class="main">Đóng</button></form>`;
  wireListen(card, rate => speak(word, rate));
  card.showModal();
  speak(word);
}
card.onclick = e => { if (e.target === card) card.close(); };

/* ---------- Tên và avatar ---------- */
function setup() {
  show(`
    <form>
      ${talk(`<h1 tabindex="-1">${me ? 'Bạn muốn đổi gì?' : 'Chào bạn! Bạn tên gì?'}</h1>`, 'wave')}
      <label class="field">Tên của bạn<input name="name" maxlength="16" autocomplete="nickname" required></label>
      <fieldset class="avatars">
        <legend class="sr">Chọn avatar</legend>
        ${AVATARS.map((a, i) => `<label><input class="sr" type="radio" name="avatar" value="${a}" aria-label="Avatar ${i + 1}" ${a === (me?.avatar ?? AVATARS[0]) ? 'checked' : ''}>${pic(img(a))}</label>`).join('')}
      </fieldset>
      <button class="main">${me ? 'Xong' : 'Bắt đầu'}</button>
      ${me ? `<p>Đã thuộc ${count(WORDS)}/${WORDS.length} từ</p><p class="small">Giọng đọc: Yue Tan, Chen Wang, bộ <a href="https://github.com/hugolpz/audio-cmn">Audio-CMN</a> (CC BY-SA 4.0), đã cắt gọn và chỉnh âm lượng. Giọng kể truyện và đọc câu là giọng máy Kokoro. Phông chữ Hán: LXGW WenKai.</p>` : '<p class="small">Tiến độ chỉ lưu trên máy này.</p>'}
    </form>`, 'setup');
  const form = $('form');
  form.name.value = me?.name ?? '';
  form.onchange = e => { if (e.target.name === 'avatar') $('.figure').innerHTML = pet(e.target.value); };
  form.onsubmit = e => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (!name) { form.name.value = ''; form.name.reportValidity(); return; }
    me = { ...EMPTY, ...me, name, avatar: form.avatar.value };
    save();
    go('');
  };
}

/* ---------- Các con đường ---------- */
const wordsDone = () => PATH.map(l => l.words.every(w => me.learned[w.zi]));
const listDone = (page, list) => list.map(l => !!me[page][l.name]); // page: 'pinyin', 'cau' hoặc 'truyen'

const weekRow = () => `<ul class="week" aria-label="Các ngày đã học tuần này">${week().map(d => `<li>${me.days[d.key] ? `${pic(img('🔥'))}<span class="sr">đã học</span>` : '<i></i>'}${d.name}</li>`).join('')}</ul>`;
const FRIENDS = ['trúc', 'thỏ', 'mèo', 'nữ', 'chó', 'nam'];

// units: mỗi chủ đề một biển tên và các nút bài của nó. Nút có state done, now hoặc todo (còn khóa).
function home(page, title, units) {
  const tab = (hash, label, art) => `<a href="#${hash}" ${hash === page ? 'aria-current="page"' : ''}>${art}<span>${label}</span></a>`;
  const nodes = units.flatMap(u => u.nodes);
  const now = nodes.findIndex(n => n.state === 'now');
  const others = FRIENDS.filter(name => look(name) !== img(me.avatar));
  let friends = 0;
  const due = dueWords().length;
  // Con vật đã chọn đứng cạnh bài đang học, bạn khác đứng ở các khúc cong, bên phía đường còn trống.
  const beside = (n, i) => (n.state === 'now' ? buddy('wave')
    : i % 4 === 2 && Math.abs(nodes.indexOf(n) - now) > 1 ? friend(figure(others[friends++ % others.length]), n.state === 'todo' ? 'far' : '') : '');
  show(`
    <h1 class="sr" tabindex="-1">${title}</h1>
    <nav class="menu" aria-label="Mục học"><b class="logo" aria-hidden="true">dán chữ</b>${tab('', 'Từ vựng', TAB[''])}${tab('pinyin', 'Pinyin', TAB.pinyin)}${tab('cau', 'Câu', TAB.cau)}${tab('truyen', 'Truyện', TAB.truyen)}${tab('ho-so', 'Hồ sơ', pic(img(me.avatar)))}</nav>
    <aside>
      <div class="stats">
        <p class="streak ${me.days[dayKey(new Date())] ? 'lit' : ''}">${pic(img('🔥'))}${streak(me.days)}<span class="sr"> ngày liền</span></p>
        <p class="known">${CARD}${count(WORDS)}<span class="sr"> từ đã thuộc</span></p>
        <a class="recall ${due ? 'lit' : ''}" href="#nho">${RECALL}${due}<span class="sr"> từ cần ôn</span></a>
      </div>
      <div class="box"><h2>Từ sắp quên</h2>${due ? `<p>${due} từ đến lúc ôn lại.</p><a class="main" href="#nho">Ôn từ</a>` : '<p>Hôm nay chưa có từ nào cần ôn.</p>'}</div>
      <div class="box"><h2>Tuần này</h2>${weekRow()}</div>
      <div class="box"><h2>Từ đã thuộc</h2><p class="much"><progress max="${WORDS.length}" value="${count(WORDS)}" aria-label="Từ đã thuộc"></progress>${count(WORDS)}/${WORDS.length}</p></div>
    </aside>
    <div class="units">${units.map(u => `
      <section>
        ${u.href ? `<a class="unit" href="#${u.href}">` : '<div class="unit">'}<span><small>${u.small}</small><h2>${u.name}</h2></span>${u.href ? `<i>${ICON.list}</i><span class="sr">Xem các từ</span></a>` : '</div>'}
        <ol class="path">
          ${u.nodes.map((n, i) => `<li>${beside(n, i)}<button type="button" class="node ${n.state}" aria-expanded="false" aria-label="${n.title}: ${n.text}${{ done: ', đã xong', now: '', todo: ', chưa mở' }[n.state]}">${n.state === 'now' ? '<em>Bắt đầu</em>' : ''}${n.art}</button></li>`).join('')}
        </ol>
      </section>`).join('')}
    </div>
    ${page === '' && due ? `<a class="due" href="#nho">${RECALL}Ôn ${due} từ sắp quên</a>` : ''}`, 'home');
  $$('.node').forEach((b, i) => b.onclick = () => {
    const { state, title, text, href } = nodes[i];
    const open = b.getAttribute('aria-expanded') === 'true';
    closePop();
    if (open) return;
    b.setAttribute('aria-expanded', true);
    b.insertAdjacentHTML('afterend', `
      <div class="pop ${state}"><h3>${title}</h3><p>${state === 'todo' ? 'Học xong các bài phía trên để mở bài này.' : text}</p>
        ${state === 'todo' ? '<button type="button" class="main" disabled>Còn khóa</button>' : `<a class="main" href="#${href}">${state === 'done' ? 'Ôn lại' : 'Bắt đầu'}</a>`}
      </div>`);
    b.nextElementSibling.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    b.nextElementSibling.querySelector('a')?.focus({ preventScroll: true });
  });
  $('.now')?.scrollIntoView({ block: 'center' });
}
function closePop() {
  const pop = $('.pop');
  if (!pop) return;
  pop.previousElementSibling.setAttribute('aria-expanded', false);
  pop.remove();
}
addEventListener('click', e => { if (!e.target.closest('.path li')) closePop(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { $('.pop')?.previousElementSibling.focus(); closePop(); } });

const glyph = (state, last) => (state === 'done' ? ICON.check : last ? ICON.cup : ICON.star);
function wordsHome() {
  const dones = wordsDone();
  home('', 'Từ vựng', TOPICS.map((t, i) => {
    const own = PATH.map((l, at) => ({ ...l, at })).filter(l => l.topic === t);
    return {
      name: t.name, small: `Chủ đề ${i + 1}`, href: `chu-de/${i}`,
      nodes: own.map(({ words, at }, j) => ({ state: stateOf(dones, at), href: `hoc/${at}`, art: glyph(stateOf(dones, at), j === own.length - 1), title: `Bài ${j + 1}/${own.length}`, text: words.map(w => w.vi).join(', ') })),
    };
  }));
}
function listHome(page, list, title, name, unit, art) {
  const dones = listDone(page, list);
  home(page, title, [{
    name, small: `${list.length} ${unit}`,
    nodes: list.map((l, i) => ({ state: stateOf(dones, i), href: `${page}/${i}`, art: art(l), title: l.name, text: `${unit[0].toUpperCase()}${unit.slice(1)} ${i + 1}/${list.length}` })),
  }]);
}
const pinyinHome = () => listHome('pinyin', PINYIN, 'Pinyin', 'Pinyin cơ bản', 'bài', ({ items: [{ part, py }] }) => `<b>${part.length < 4 ? latin(part) : `<small>${latin(joined(py))}</small>`}</b>`);
const storyHome = () => listHome('truyen', STORIES, 'Truyện', 'Nghe truyện', 'truyện', s => pic(s.img));

function sentenceHome() {
  const dones = listDone('cau', LESSONS);
  home('cau', 'Câu', UNITS.map((u, i) => ({
    name: u.name, small: `Phần ${i + 1}`,
    nodes: u.lessons.map(l => {
      const at = LESSONS.indexOf(l);
      return { state: stateOf(dones, at), href: `cau/${at}`, ...(l.cast ? { art: pic(l.img), title: l.name, text: `Hội thoại: ${l.intro}` } : { art: `<b lang="zh-CN">${l.name.split(/[ ,]/)[0]}</b>`, title: `Câu với ${l.name}`, text: 'Xếp từ thành câu' }) };
    }),
  })));
}

function topicPage(index) {
  const topic = TOPICS[index];
  if (!topic) return go('');
  const have = count(topic.words);
  show(`
    <header>
      <a class="close" href="#" aria-label="Về trang chính">${ICON.close}</a>
      <h1 tabindex="-1">${topic.name}</h1>
      <span>${have}/${topic.words.length}</span>
    </header>
    <div class="grid">${topic.words.map(w => tile(w)).join('')}</div>
    ${have ? `<div class="bar"><a class="main" href="#on/${index}">Ôn lại</a></div>` : ''}`, 'topic');
  wireCards();
}
function recallPage() {
  const due = dueWords();
  const planned = Object.values(me.nho);
  show(`
    <header>
      <a class="close" href="#" aria-label="Về trang chính">${ICON.close}</a>
      <h1 tabindex="-1">Từ sắp quên</h1>
      <span>${due.length} từ</span>
    </header>
    <div class="recall-top">
      ${talk(`<b>${due.length ? 'Từ nào nhớ thì lâu lâu mới hỏi lại. Từ nào quên thì mai hỏi lại ngay.' : count(WORDS) ? 'Hôm nay không còn từ nào cần ôn!' : 'Học một bài từ vựng đi, ngày mai mình nhắc bạn ôn.'}</b>`, 'wave')}
      <h2>Lịch ôn 7 ngày tới</h2>
      <ul class="week">${comingDays().map((d, i) => { const n = i ? planned.filter(p => p[1] === d.key).length : due.length; return `<li><b class="${n ? 'some' : ''}">${n}<span class="sr"> từ</span></b>${d.name}</li>`; }).join('')}</ul>
    </div>
    <div class="grid">${due.map(tile).join('')}</div>
    ${due.length ? `<div class="bar"><a class="main" href="#nho/on">Ôn ${Math.min(due.length, REVIEW_SIZE)} từ</a></div>` : ''}`, 'topic');
  wireCards();
}
// Chưa thuộc thì chữ mờ như chữ in sẵn trong vở tập viết, thuộc rồi thì đậm mực.
const tile = w => `
  <button type="button" data-word="${w.zi}" class="${me.learned[w.zi] ? 'known' : ''}">
    ${pic(w.img)}<b lang="zh-CN">${w.zi}</b><small>${w.vi}</small>
  </button>`;

/* ---------- Bài học ---------- */
function lesson(index) {
  const dones = wordsDone();
  if (!PATH[index] || stateOf(dones, index) === 'todo') return go('');
  const { topic, words } = PATH[index];
  wordLesson(words, topic, dones[index], '', () => lesson(index));
}
function review(index) {
  const known = TOPICS[index]?.words.filter(w => me.learned[w.zi]) ?? [];
  if (!known.length) return go('');
  wordLesson(shuffle(known).slice(0, LESSON_SIZE), TOPICS[index], true, `chu-de/${index}`, () => review(index));
}
function recall() {
  const words = dueWords().slice(0, REVIEW_SIZE);
  if (!words.length) return go('nho');
  play(buildReview(words), {
    exit: '', again: true, retry: recall,
    complete: missed => noteWords(words, missed),
    title: 'Ôn xong!', score: [words.length, 'từ đã ôn'],
    more: 'Ôn tiếp', next: () => (dueWords().length ? 'nho' : ''),
  });
}
function wordLesson(words, topic, again, exit, retry) {
  play(buildLesson(words, topic.words, again), {
    exit, again, retry,
    complete: missed => noteWords(words, missed),
    title: again ? 'Ôn xong!' : 'Xong bài!',
    score: [words.length, again ? 'từ ôn lại' : 'từ mới'],
    next: () => { const i = wordsDone().indexOf(false); return i < 0 ? '' : `hoc/${i}`; },
  });
}
function listLesson(page, list, index, build, score) {
  const l = list[index];
  const dones = listDone(page, list);
  if (!l || stateOf(dones, index) === 'todo') return go(page);
  play(build(l), {
    exit: page, again: false, retry: () => listLesson(page, list, index, build, score),
    complete: () => { me[page][l.name] = 1; },
    title: 'Xong bài!',
    score: score(l),
    next: () => { const i = listDone(page, list).indexOf(false); return i < 0 ? '' : `${page}/${i}`; },
  });
}
const pinyinLesson = index => listLesson('pinyin', PINYIN, index, buildPinyin, l => [l.items.length, 'âm']);
const story = index => listLesson('truyen', STORIES, index, buildStory, s => [s.lines.length, 'câu đã nghe']);
const sentenceLesson = index => listLesson('cau', LESSONS, index, l => (l.cast ? buildDialog(l) : buildSentences(l)), l => (l.cast ? [l.lines.length / 2, 'câu đã đáp'] : [l.lines.length, 'câu mới']));

/* ---------- Câu và hội thoại ---------- */
const ruleCard = ({ name, patterns, note }) => `
  <p class="tag">Mẫu câu</p>
  <h1 tabindex="-1">Câu với ${name}</h1>
  <div class="patterns">${patterns.map(p => `<p>${p.map(x => (/\p{sc=Han}/u.test(x) ? `<b lang="zh-CN">${x}</b>` : `<span>${x}</span>`)).join('')}</p>`).join('')}</div>
  <p class="note">${note}</p>`;
// Từng từ kèm nghĩa ở dưới, rồi nghĩa cả câu.
const phraseCard = ({ words, vi }) => `
  <p class="tag">Câu mới</p>
  ${buddy('wave')}
  <h1 class="gloss" tabindex="-1">${words.map(w => `<span>${latin(joined(w.py))}<b lang="zh-CN">${w.zi}</b><small>${w.vi}</small></span>`).join('')}</h1>
  <p class="meaning">${vi}</p>
  ${listenButtons()}`;
const tileRow = tiles => `
  <div class="line" role="group" aria-label="Câu của bạn"></div>
  <div class="bank" role="group" aria-label="Các từ để xếp">${tiles.map((t, i) => `<span><button type="button" data-tile="${i}">${latin(joined(t.py))}<b lang="zh-CN">${t.zi}</b></button></span>`).join('')}</div>`;
// Vài từ trong câu không nằm trong bộ từ vựng nên không có giọng riêng.
function sayWord({ zi }) {
  const known = WORDS.find(w => w.zi === zi);
  if (known) speak(known);
}
// Bấm ô ở dưới thì chữ bay lên dòng, bấm lại thì về đúng chỗ cũ.
function wireTiles(tiles, onChange) {
  const line = $('.line'), homes = [...$$('.bank > span')];
  const picked = () => [...line.children].map(b => tiles[b.dataset.tile]);
  $$('[data-tile]').forEach((b, i) => b.onclick = () => {
    const all = [...$$('[data-tile]')], before = all.map(x => x.getBoundingClientRect());
    if (b.parentElement === line) homes[i].append(b);
    else {
      homes[i].style.cssText = `width:${b.offsetWidth}px;height:${b.offsetHeight}px`;
      line.append(b);
      sayWord(tiles[i]);
    }
    b.focus({ preventScroll: true }); // dời chỗ trong trang làm mất tiêu điểm
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) all.forEach((x, j) => {
      const now = x.getBoundingClientRect(), dx = before[j].left - now.left, dy = before[j].top - now.top;
      if (dx || dy) x.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 180, easing: 'ease-out' });
    });
    onChange(picked());
  });
}
const bubble = ({ cast }, line) => `
  <li class="${line.mine ? 'mine' : ''}">
    ${pic(line.mine ? img(me.avatar) : look(cast))}
    <button type="button" class="bubble" aria-label="Nghe lại: ${line.zi}"><span class="ruby">${ruby(line.words)}</span><small>${line.vi}</small></button>
  </li>`;
const thread = (dialog, lines) => `
  ${stage(dialog.scene, figure(dialog.cast), pet(me.avatar))}
  <ol class="thread" tabindex="-1">${lines.map(l => bubble(dialog, l)).join('')}</ol>`;
// Nối thêm một câu vào cuộc nói chuyện, cuộn xuống câu đó.
function addBubble(dialog, line) {
  const list = $('.thread');
  list.insertAdjacentHTML('beforeend', bubble(dialog, line));
  wireBubble(list.lastElementChild, line);
  list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
}
const wireBubble = (li, line) => { li.querySelector('.bubble').onclick = () => { speak(line); talking(line); }; };
// Nhân vật đang nói thì lắc đầu theo.
const talking = line => $$('.stage .figure').forEach((f, i) => f.classList.toggle('talk', !!line && i === +line.mine));
// Đọc lần lượt cả hội thoại, đọc tới đâu câu hiện tới đó.
function playDialog(dialog, rate) {
  const list = $('.thread');
  list.innerHTML = '';
  const run = i => {
    const line = dialog.lines[i];
    if (!list.isConnected) return;
    if (!line) return talking();
    addBubble(dialog, line);
    talking(line);
    speak(line, rate, () => { // trình duyệt chặn tự phát: hiện hết để bấm nghe từng câu
      talking();
      dialog.lines.slice(i + 1).forEach(l => addBubble(dialog, l));
      list.scrollTop = 0;
    });
    player.onended = () => { upNext = setTimeout(run, 350, i + 1); };
  };
  run(0);
}

const READ = ['meet', 'film', 'rule', 'phrase', 'dialog']; // bước chỉ xem và nghe, không chấm
// Chạy lần lượt các bước; bước sai quay lại cuối hàng và mất một tim, hết tim thì học lại từ đầu.
// complete ghi kết quả ngay khi đúng bước cuối, để tắt máy ở màn kết thúc cũng không mất.
function play(steps, { exit, again, retry, complete, title, score, more = 'Học tiếp', next: nextHref }) {
  let queue = [...steps];
  const past = []; // [hàng đợi, số bước đã qua] trước mỗi lần tiến, để nút Lui trả lại đúng chỗ
  const missed = new Set();
  let done = 0;
  let hearts = HEARTS; // Lui không trả lại tim

  function next() {
    if (!hearts) return failed();
    if (!queue.length) return finish();
    const { type, word, words, options, story, question, rule, dialog, tiles, by, gap } = queue[0];
    const reading = READ.includes(type);
    const contour = word && !word.zi && options && sameSound(options.map(o => o.py));
    const body = {
      meet: () => (word.zi ? `<p class="tag">Từ mới</p>${wordCard(word)}` : soundCard(word)),
      look: () => `
        <h1 tabindex="-1">Chọn chữ đúng</h1>
        ${talk(`${pic(word.img)}<b>${word.vi}</b>`)}`,
      listen: () => `
        <h1 tabindex="-1">Bạn nghe thấy gì?</h1>
        ${talk(listenButtons())}`,
      film: () => filmHtml(story, me.sub, img('🐢')),
      hear: () => `
        <h1 tabindex="-1">Câu này nghĩa là gì?</h1>
        ${talk(listenButtons())}`,
      ask: () => `
        <h1 tabindex="-1">Trong truyện</h1>
        ${talk(`<b>${question}</b>`)}`,
      rule: () => ruleCard(rule),
      phrase: () => phraseCard(word),
      build: () => `
        <h1 tabindex="-1">${by === 'vi' ? 'Xếp thành câu' : 'Xếp câu bạn nghe được'}</h1>
        ${talk(by === 'vi' ? `<b>${word.vi}</b>` : listenButtons())}
        ${tileRow(tiles)}`,
      fill: () => `
        <h1 tabindex="-1">Điền từ còn thiếu</h1>
        ${talk(`<b>${word.vi}</b>`)}
        <p class="ruby cloze">${word.words.map((w, i) => (i === gap ? `<span class="gap" aria-label="chỗ trống"></span>${w.after}` : ruby([w]))).join('<wbr>')}</p>`,
      dialog: () => `
        <h1 class="sr" tabindex="-1">${dialog.name}</h1>
        <div class="intro"><p>${dialog.intro}</p>${listenButtons()}</div>
        ${thread(dialog, [])}`,
      chat: () => `
        <h1 class="sr" tabindex="-1">Chọn câu đáp</h1>
        ${thread(dialog, dialog.lines.slice(0, dialog.lines.indexOf(word)))}`,
      pair: () => `
        <h1 tabindex="-1">Nối từng cặp</h1>
        <div class="pairs">${pairRows(words)}</div>`,
      write: () => `
        <h1 tabindex="-1">${word.zi ? 'Chữ này đọc thế nào?' : 'Gõ âm bạn nghe thấy'}</h1>
        ${word.zi ? `<p class="han" style="--n:${word.zi.length}">${[...word.zi].map(c => `<span><b lang="zh-CN">${c}</b></span>`).join('')}</p><p class="meaning">${word.vi}</p>` : listenButtons()}
        <form id="write">
          <input data-focus aria-label="Pinyin, không cần dấu" placeholder="Pinyin, không cần dấu" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" required>
          ${word.py.some(s => split(s).base.includes('v')) ? '<p class="small">Chữ ü gõ là v</p>' : ''}
        </form>`,
    }[type]();
    const face = o => {
      if (type === 'hear' || type === 'ask') return o.vi;
      if (type === 'chat') return `<span class="ruby">${ruby(o.words)}</span>`;
      if (type === 'look' || type === 'fill') return `<b lang="zh-CN">${o.zi}</b>${again && type === 'look' ? '' : latin(joined(o.py))}`;
      if (o.zi) return `${pic(o.img)}<small>${o.vi}</small>`;
      return `${contour ? tone(o.py[0]) : ''}${latin(joined(o.py))}`;
    };
    show(`
      <div class="top">
        <a href="#${exit}" class="close" aria-label="Thoát bài học">${ICON.close}</a>
        <progress max="${done + queue.length}" value="${done}" aria-label="Tiến độ"></progress>
        <span class="hearts">${pic(img('❤'))}<b>${hearts}</b><span class="sr"> tim</span></span>
      </div>
      <div class="step ${type} ${word && !word.zi ? 'syllable' : 'word'} ${word && !word.zi && word.py.length > 1 ? 'long' : ''}">
        ${body}
        ${options ? `<div class="options" style="--n:${options.length}">${options.map((o, i) => `<button type="button" data-option="${i}" aria-pressed="false">${face(o)}<kbd aria-hidden="true">${i + 1}</kbd></button>`).join('')}</div>` : ''}
      </div>
      <div class="foot" aria-live="polite">
        <button type="button" class="main alt" id="back">Lui</button>
        ${reading && type !== 'film' ? `<button type="button" class="main" id="next" data-focus>${type === 'dialog' ? 'Đến lượt bạn' : 'Tiếp'}</button>` : ''}
        ${type === 'film' ? '<button type="button" class="main alt" id="next">Làm trắc nghiệm</button>' : ''}
        ${reading ? '' : `<button class="main" id="check" ${type === 'write' ? 'form="write"' : 'type="button"'} disabled>Kiểm tra</button>`}
      </div>`, `lesson at-${type}`);
    const say = rate => speak(word, rate);
    if (word) wireListen(app, say);

    player.pause();
    if (type === 'film') wireFilm($('.step'), story, { player, speak, sub: me.sub, saveSub: save, onEnd: () => $('#next').classList.remove('alt') });
    if (['meet', 'listen', 'hear', 'phrase'].includes(type) || by === 'sound' || (type === 'write' && !word.zi)) say(1);
    if (type === 'dialog') {
      wireListen(app, rate => playDialog(dialog, rate));
      playDialog(dialog, 1);
    }
    if (type === 'chat') {
      const said = dialog.lines.slice(0, dialog.lines.indexOf(word));
      [...$('.thread').children].forEach((li, i) => wireBubble(li, said[i]));
      $('.thread').scrollTop = $('.thread').scrollHeight;
      speak(said.at(-1));
      talking(said.at(-1));
    }
    if (tiles) {
      let line = [];
      wireTiles(tiles, picked => { line = picked; $('#check').disabled = !line.length; });
      $('#check').onclick = () => {
        const right = inOrder(line, word);
        $$('[data-tile]').forEach(b => { b.disabled = true; });
        $('.line').classList.add(right ? 'right' : 'wrong');
        answer(right);
      };
    }
    $('#back').onclick = () => {
      if (!past.length) return go(exit);
      [queue, done] = past.pop();
      next();
    };
    if (reading) $('#next').onclick = () => { past.push([[...queue], done]); queue.shift(); done++; next(); };
    if (type === 'pair') wirePairs(words, () => missed.add(queue[0]), () => answer(true));
    const isAnswer = o => o.right ?? (o.zi === word.zi && o.py.join() === word.py.join());
    // Bấm để chọn, bấm Kiểm tra mới chấm.
    let chosen;
    $$('[data-option]').forEach((b, i) => b.onclick = () => {
      chosen = i;
      $$('[data-option]').forEach((o, j) => { o.setAttribute('aria-pressed', j === i); });
      $('#check').disabled = false;
      if (type === 'look' || type === 'chat') speak(options[i]);
      if (type === 'fill') { $('.gap').textContent = options[i].zi; sayWord(options[i]); }
    });
    if (options) $('#check').onclick = () => {
      const right = isAnswer(options[chosen]);
      $$('[data-option]').forEach((o, j) => {
        o.disabled = true;
        if (isAnswer(options[j])) o.classList.add('right');
        else if (j === chosen) o.classList.add('wrong');
      });
      answer(right);
    };
    if (type === 'write') $('#write').oninput = () => { $('#check').disabled = !$('#write input').value.trim(); };
    if (type === 'write') $('#write').onsubmit = e => {
      e.preventDefault();
      const input = $('#write input');
      if (input.readOnly) return;
      input.readOnly = true;
      const right = isRight(input.value, word.py);
      input.classList.add(right ? 'right' : 'wrong');
      answer(right);
    };
  }

  function answer(right) {
    past.push([[...queue], done]);
    const step = queue.shift(), { word } = step;
    if (right) done++;
    else { queue.push(step); missed.add(step); hearts--; } // sai thì gặp lại ở cuối bài
    if (!queue.length) { complete(new Set([...missed].map(s => s.word))); me.days[dayKey(new Date())] = 1; save(); }
    ding(right);
    if (word) speak(word);
    $('.hearts b').textContent = hearts;
    const foot = $('.foot');
    foot.classList.add('answered', right ? 'good' : 'bad');
    foot.innerHTML = `
      <i>${right ? ICON.check : ICON.close}</i>
      <p><strong>${right ? shuffle(['Đúng rồi!', 'Giỏi lắm!', 'Chính xác!', 'Tuyệt vời!'])[0] : 'Đáp án đúng:'}</strong>${word ? `<span>${word.zi ? `<span lang="zh-CN">${word.zi}</span> ` : ''}${word.words ? '' : latin(joined(word.py)) + (word.vi ? ', ' : '')}${word.vi ?? ''}</span>` : ''}</p>
      <button type="button" class="main">Tiếp</button>`;
    foot.querySelector('button').onclick = next;
    foot.querySelector('button').focus({ preventScroll: true });
    if (step.type === 'chat') { // sau khi thanh kết quả hiện ra, để cuộn đúng chỗ còn thấy được
      if (right) addBubble(step.dialog, word);
      talking(right && word);
    }
  }

  function failed() {
    show(`
      ${pic(img('😭'), 'hero')}
      <h1 tabindex="-1">Hết tim rồi</h1>
      <p>Sai ${HEARTS} câu thì học lại bài này từ đầu nhé.</p>
      <div class="ends">
        <button type="button" class="main" id="retry">Học lại</button>
        <a class="main alt" href="#${exit}">Thoát</a>
      </div>`, 'finish');
    $('#retry').onclick = retry;
  }

  function finish() {
    const asked = steps.filter(s => !READ.includes(s.type)).length;
    const href = nextHref();
    show(`
      ${buddy('cheer')}
      <h1 tabindex="-1">${title}</h1>
      <dl class="score">
        <div><dt>${score[1]}</dt><dd>${score[0]}</dd></div>
        <div><dt>đúng ngay</dt><dd>${Math.round((asked - missed.size) / asked * 100)}%</dd></div>
        <div><dt>ngày liền</dt><dd>${streak(me.days)}</dd></div>
      </dl>
      ${weekRow()}
      <div class="ends">
        ${href ? `<a class="main" href="#${href}">${more}</a>` : ''}
        <a class="main ${href ? 'alt' : ''}" href="#${exit}">${exit.startsWith('chu-de') ? 'Về chủ đề' : 'Về trang chính'}</a>
      </div>`, 'finish');
  }

  next();
}

// Bàn phím: 1 đến 4 để chọn, Enter trên ô đã chọn để kiểm tra.
addEventListener('keydown', e => {
  const option = /^[1-4]$/.test(e.key) && $(`[data-option="${e.key - 1}"]:enabled`);
  if (option) { option.focus(); option.click(); }
  if (e.key === 'Enter' && e.target.matches('[data-option][aria-pressed="true"]')) { e.preventDefault(); $('#check').click(); }
});

/* ---------- Nối cặp ---------- */
// Mỗi hàng một chữ Hán và một nghĩa, hai cột xáo riêng.
function pairRows(words) {
  const card = (w, side) => `<button type="button" data-pair="${words.indexOf(w)}" data-side="${side}" aria-pressed="false">${side ? w.vi : `<b lang="zh-CN">${w.zi}</b>`}</button>`;
  const left = shuffle(words), right = shuffle(words);
  return left.map((w, i) => card(w, '') + card(right[i], 'vi')).join('');
}
// Bấm hai thẻ khác cột để nối. Nối nhầm không mất tim, chỉ tính là chưa đúng ngay.
function wirePairs(words, onMiss, onDone) {
  let picked = null, left = words.length;
  const press = (b, on) => b.setAttribute('aria-pressed', on);
  $$('[data-pair]').forEach(b => b.onclick = () => {
    if (!b.dataset.side) speak(words[b.dataset.pair]);
    if (!picked || picked.dataset.side === b.dataset.side) {
      if (picked) press(picked, false);
      picked = picked === b ? null : b;
      if (picked) press(b, true);
      return;
    }
    const two = [picked, b];
    const match = picked.dataset.pair === b.dataset.pair;
    press(picked, false);
    picked = null;
    if (match) {
      two.forEach(x => { x.disabled = true; });
      if (!--left) onDone();
      return;
    }
    onMiss();
    ding(false);
    two.forEach(x => {
      x.classList.add('wrong');
      setTimeout(() => x.classList.remove('wrong'), 600);
    });
  });
}

/* ---------- Điều hướng ---------- */
function go(hash) {
  if (location.hash.slice(1) === hash) route();
  else location.hash = hash;
}
function route() {
  player.pause();
  card.close();
  const [page, arg] = location.hash.slice(1).split('/');
  if (!me || page === 'ho-so') setup();
  else if (page === 'hoc') lesson(+arg);
  else if (page === 'on') review(+arg);
  else if (page === 'chu-de') topicPage(+arg);
  else if (page === 'nho') arg ? recall() : recallPage();
  else if (page === 'pinyin') arg ? pinyinLesson(+arg) : pinyinHome();
  else if (page === 'cau') arg ? sentenceLesson(+arg) : sentenceHome();
  else if (page === 'truyen') arg ? story(+arg) : storyHome();
  else wordsHome();
}
history.scrollRestoration = 'manual'; // trang chính tự cuộn tới bài đang học
if (!location.hash) history.replaceState(null, '', location.pathname + location.search); // còn dấu # trống thì tải xong trình duyệt cuộn về đầu trang
addEventListener('hashchange', route);
route();
