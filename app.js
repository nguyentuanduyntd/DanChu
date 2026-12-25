import { TOPICS, WORDS, AVATARS, img } from './words.js';
import { PINYIN, audio, joined, spoken, split } from './pinyin.js';
import { buildLesson, buildPinyin, isRight, sameSound } from './lesson.js';

const app = document.getElementById('app');
const card = document.getElementById('card');
const $ = sel => app.querySelector(sel);
const $$ = sel => app.querySelectorAll(sel);

/* ---------- Lưu trên máy ---------- */
const KEY = 'dan-chu';
let me = null;
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved?.name && AVATARS.includes(saved.avatar)) me = { learned: {}, pinyin: {}, ...saved };
} catch { /* chưa có hoặc hỏng: coi như người mới */ }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* trình duyệt chặn lưu: vẫn học được phiên này */ }
}
const count = words => words.filter(w => me.learned[w.zi]).length;

/* ---------- Âm thanh ---------- */
const player = new Audio();
function speak(word, rate = 1) {
  player.src = audio(word);
  player.playbackRate = rate;
  player.play().catch(() => {}); // bị chặn tự phát hoặc bị từ khác ngắt: người học vẫn bấm nghe được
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
const pic = (src, cls = '') => `<img class="pic ${cls}" src="${src}" alt="" width="128" height="128" draggable="false">`;
const icon = (body, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none">${body}</svg>`;
const ICON = {
  speaker: icon('<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.2a8 8 0 0 1 0 11.6"/>'),
  close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
};
// Con dấu son: đã học xong. Chỉ chỗ này dùng màu đỏ.
const SEAL = `<span class="seal" role="img" aria-label="Đã xong">${icon('<path d="M6 12.5l4 4L18 8"/>')}</span>`;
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
    <button type="button" class="round wood" data-say="1" aria-label="Nghe">${ICON.speaker}</button>
    <button type="button" class="round slow" data-say="0.65" aria-label="Nghe chậm">${pic(img('🐢'))}</button>
  </div>`;
const wordCard = w => `
  ${pic(w.img, 'hero')}
  ${hanzi(w)}
  <p class="meaning">${w.vi}</p>
  ${spoken(w.py) ? `<p>Khi nói đọc thành ${latin(spoken(w.py).join(' '))}</p>` : ''}
  ${listenButtons()}`;
const soundCard = ({ part, py: [py], note }) => `
  <p class="part">${part}</p>
  ${tone(py)}
  <h1 class="sound" tabindex="-1">${latin(py)}</h1>
  <p class="note">${note}</p>
  ${listenButtons()}`;
const wireListen = (root, word) => root.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(word, +b.dataset.say));
const wireCards = () => $$('[data-word]').forEach(b => b.onclick = () => openCard(WORDS.find(w => w.zi === b.dataset.word)));

function show(html, cls) {
  app.className = cls;
  app.innerHTML = html;
  scrollTo(0, 0);
  ($('[data-focus]') || $('h1'))?.focus({ preventScroll: true });
}
function openCard(word) {
  card.innerHTML = `${wordCard(word)}<form method="dialog"><button class="main">Đóng</button></form>`;
  wireListen(card, word);
  card.showModal();
  speak(word);
}
card.onclick = e => { if (e.target === card) card.close(); };

/* ---------- Tên và avatar ---------- */
function setup() {
  show(`
    <form class="paper">
      <h1 tabindex="-1">${me ? 'Sửa hồ sơ' : 'Bạn là ai?'}</h1>
      ${pic(img(me?.avatar ?? AVATARS[0]), 'hero')}
      <label class="field">Tên của bạn<input name="name" maxlength="16" autocomplete="nickname" required></label>
      <fieldset class="avatars">
        <legend class="sr">Chọn avatar</legend>
        ${AVATARS.map((a, i) => `<label><input class="sr" type="radio" name="avatar" value="${a}" aria-label="Avatar ${i + 1}" ${a === (me?.avatar ?? AVATARS[0]) ? 'checked' : ''}>${pic(img(a))}</label>`).join('')}
      </fieldset>
      <button class="main">${me ? 'Xong' : 'Bắt đầu'}</button>
      ${me ? '<p class="small">Giọng đọc: Yue Tan, Chen Wang, bộ <a href="https://github.com/hugolpz/audio-cmn">Audio-CMN</a> (CC BY-SA 4.0), đã cắt gọn và chỉnh âm lượng. Phông chữ Hán: LXGW WenKai.</p>' : '<p class="small">Tiến độ chỉ lưu trên máy này.</p>'}
    </form>`, 'setup');
  const form = $('form');
  form.name.value = me?.name ?? '';
  form.onchange = () => { $('.hero').src = img(form.avatar.value); };
  form.onsubmit = e => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (!name) { form.name.value = ''; form.name.reportValidity(); return; }
    me = { learned: {}, pinyin: {}, ...me, name, avatar: form.avatar.value };
    save();
    go('');
  };
}

/* ---------- Hai mục chính ---------- */
// next: bài nên học tiếp, là thứ duy nhất nổi bật trên trang. rows: mọi bài, mỗi bài một thẻ.
function home(page, { next, rows }) {
  const tab = (hash, label) => `<a href="#${hash}" ${hash === page ? 'aria-current="page"' : ''}>${label}</a>`;
  show(`
    <header class="bars">
      <a class="me wood" href="#ho-so">${pic(img(me.avatar))}<span><h1 tabindex="-1"></h1><span class="sr">Sửa hồ sơ. </span>${count(WORDS)}/${WORDS.length} từ</span></a>
      <nav class="menu wood" aria-label="Mục học">${tab('', 'Từ vựng')}${tab('pinyin', 'Pinyin')}</nav>
    </header>
    ${next ? `
    <section class="next paper">
      ${next.lead}
      <div><h2>${next.name}</h2><p>${next.info}</p></div>
      <a class="main" href="#${next.href}">${next.have ? 'Học tiếp' : 'Học'}</a>
    </section>` : ''}
    <ul class="tiles">
      ${rows.map(r => `<li><a class="paper" href="#${r.href}">${r.lead}<span>${r.name}</span>${r.done ? SEAL : r.have ? `<small>${r.info}</small>` : ''}</a></li>`).join('')}
    </ul>`, `home ${page}`);
  $('header h1').textContent = me.name;
}
function wordsHome() {
  const all = TOPICS.map((t, i) => {
    const have = count(t.words);
    return { name: t.name, href: `chu-de/${i}`, lead: pic(t.img), done: have === t.words.length, have, info: `${have}/${t.words.length}` };
  });
  const now = all.findIndex(t => !t.done);
  home('', {
    next: now < 0 ? null : { ...all[now], info: `${all[now].info} từ`, href: `hoc/${now}` },
    rows: all,
  });
}
function pinyinHome() {
  const all = PINYIN.map((l, i) => ({ name: l.name, href: `pinyin/${i}`, lead: `<i>${i + 1}</i>`, done: me.pinyin[l.name] }));
  const now = all.findIndex(l => !l.done);
  home('pinyin', {
    next: now < 0 ? null : { ...all[now], lead: `<p class="letters">${latin(joined([PINYIN[now].items[0].py]))}</p>`, info: `Bài ${now + 1}/${all.length}` },
    rows: all,
  });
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
    <div class="bar wood">
      ${have ? `<a class="main alt" href="#on/${index}">Ôn lại</a>` : ''}
      ${have < topic.words.length ? `<a class="main" href="#hoc/${index}">Học 5 từ</a>` : ''}
    </div>`, 'topic');
  wireCards();
}
// Chưa thuộc thì chữ mờ như chữ in sẵn trong vở tập viết, thuộc rồi thì đậm mực.
const tile = w => `
  <button type="button" data-word="${w.zi}" class="paper ${me.learned[w.zi] ? 'known' : ''}">
    ${pic(w.img)}<b lang="zh-CN">${w.zi}</b><small>${w.vi}</small>
  </button>`;

/* ---------- Bài học ---------- */
function lesson(index, wantReview) {
  const topic = TOPICS[index];
  if (!topic) return go('');
  const { review, words, steps } = buildLesson(topic.words, me.learned, wantReview);
  play(steps, `chu-de/${index}`, review, () => {}, () => {
    const more = topic.words.some(w => !me.learned[w.zi]);
    show(`
      <div class="paper">
        ${pic(img(me.avatar), 'hero')}
        <h1 tabindex="-1">${review ? 'Ôn xong!' : `Thuộc thêm ${words.length} từ!`}</h1>
        <div class="grid">${words.map(tile).join('')}</div>
      </div>
      <div class="ends">
        ${more ? '<button type="button" class="main" id="more">Học tiếp</button>' : ''}
        <a class="main ${more ? 'alt' : ''}" href="#">Về trang chính</a>
      </div>`, 'finish');
    if (more) $('#more').onclick = () => lesson(index);
    wireCards();
  });
}
function pinyinLesson(index) {
  const l = PINYIN[index];
  if (!l) return go('pinyin');
  const steps = buildPinyin(l);
  const asked = steps.filter(s => s.type !== 'meet').length;
  play(steps, 'pinyin', false, () => { me.pinyin[l.name] = 1; save(); }, missed => {
    show(`
      <div class="paper">
        ${pic(img(me.avatar), 'hero')}
        <h1 tabindex="-1">Đúng ngay ${asked - missed}/${asked} câu</h1>
      </div>
      <div class="ends">
        ${PINYIN[index + 1] ? `<a class="main" href="#pinyin/${index + 1}">Bài tiếp</a>` : ''}
        <button type="button" class="main alt" id="again">Học lại</button>
        <a class="plain" href="#pinyin">Về Pinyin</a>
      </div>`, 'finish');
    $('#again').onclick = () => pinyinLesson(index);
  });
}

// Chạy lần lượt các bước; bước sai quay lại cuối hàng. complete chạy ngay khi đúng bước cuối, finish vẽ màn kết thúc.
function play(steps, exit, review, complete, finish) {
  let queue = [...steps];
  const past = []; // [hàng đợi, số bước đã qua] trước mỗi lần tiến, để nút Lui trả lại đúng chỗ
  const missed = new Set();
  let done = 0;

  function next() {
    if (!queue.length) return finish(missed.size);
    const { type, word, options } = queue[0];
    const contour = !word.zi && options && sameSound(options.map(o => o.py[0]));
    const body = {
      meet: () => (word.zi ? wordCard(word) : soundCard(word)),
      look: () => `
        <h1 tabindex="-1">Chữ nào là “${word.vi}”?</h1>
        ${pic(word.img, 'hero')}`,
      listen: () => `
        <h1 tabindex="-1">Bạn nghe thấy gì?</h1>
        ${listenButtons()}`,
      write: () => `
        <h1 tabindex="-1">${word.zi ? 'Chữ này đọc thế nào?' : 'Gõ âm bạn nghe thấy'}</h1>
        ${word.zi ? `<p class="han" style="--n:${word.zi.length}">${[...word.zi].map(c => `<span><b lang="zh-CN">${c}</b></span>`).join('')}</p><p class="meaning">${word.vi}</p>` : listenButtons()}
        <form id="write">
          <input data-focus aria-label="Pinyin, không cần dấu" placeholder="Pinyin, không cần dấu" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" required>
          ${word.py.some(s => split(s).base.includes('v')) ? '<p class="small">Chữ ü gõ là v</p>' : ''}
        </form>`,
    }[type]();
    const face = o => {
      if (type === 'look') return `<b lang="zh-CN">${o.zi}</b>${review ? '' : latin(joined(o.py))}`;
      if (o.zi) return `${pic(o.img)}<small>${o.vi}</small>`;
      return `${contour ? tone(o.py[0]) : ''}${latin(o.py[0])}`;
    };
    show(`
      <div class="top">
        <a href="#${exit}" class="close" aria-label="Thoát bài học">${ICON.close}</a>
        <progress max="${done + queue.length}" value="${done}" aria-label="Tiến độ"></progress>
      </div>
      <div class="step ${type} ${word.zi ? 'word' : 'syllable'}">
        <div class="paper">${body}</div>
        ${options ? `<div class="options" style="--n:${options.length}">${options.map((o, i) => `<button type="button" class="paper" data-option="${i}">${face(o)}</button>`).join('')}</div>` : ''}
      </div>
      <div class="foot" aria-live="polite">
        <button type="button" class="main alt" id="back">Lui</button>
        ${type === 'meet' ? '<button type="button" class="main" id="next" data-focus>Tiếp</button>' : ''}
        ${type === 'write' ? '<button class="main" form="write">Kiểm tra</button>' : ''}
      </div>`, 'lesson');
    wireListen(app, word);

    if (type === 'meet' || type === 'listen' || (type === 'write' && !word.zi)) speak(word);
    $('#back').onclick = () => {
      if (!past.length) return go(exit);
      [queue, done] = past.pop();
      next();
    };
    if (type === 'meet') $('#next').onclick = () => { past.push([[...queue], done]); queue.shift(); done++; next(); };
    const isAnswer = o => o.zi === word.zi && o.py.join() === word.py.join();
    $$('[data-option]').forEach((b, i) => b.onclick = () => {
      const right = isAnswer(options[i]);
      $$('[data-option]').forEach((o, j) => {
        o.disabled = true;
        if (isAnswer(options[j])) o.classList.add('right');
      });
      if (!right) b.classList.add('wrong');
      answer(right);
    });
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
    else { queue.push(step); missed.add(step); } // sai thì gặp lại ở cuối bài
    if (right && step.type === 'write' && word.zi) { me.learned[word.zi] = 1; save(); }
    if (!queue.length) complete();
    ding(right);
    speak(word);
    const foot = $('.foot');
    foot.classList.add('answered', right ? 'good' : 'bad');
    foot.innerHTML = `
      <p>${right ? 'Đúng rồi!' : 'Chưa đúng.'}<b>${word.zi ? `<span lang="zh-CN">${word.zi}</span> ` : ''}${latin(joined(word.py))}</b>${word.vi ?? ''}</p>
      <button type="button" class="main">Tiếp</button>`;
    foot.querySelector('button').onclick = next;
    foot.querySelector('button').focus({ preventScroll: true });
  }

  next();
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
  else if (page === 'on') lesson(+arg, true);
  else if (page === 'chu-de') topicPage(+arg);
  else if (page === 'pinyin') arg ? pinyinLesson(+arg) : pinyinHome();
  else wordsHome();
}
addEventListener('hashchange', route);
route();
