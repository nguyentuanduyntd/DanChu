import { TOPICS, WORDS, AVATARS, img } from './words.js';
import { PINYIN, audio, joined, spoken, split } from './pinyin.js';
import { STORIES } from './stories.js';
import { filmHtml, wireFilm } from './film.js';
import { PATH, LESSON_SIZE, buildLesson, buildPinyin, buildStory, dayKey, isRight, sameSound, shuffle, stateOf, streak, week } from './lesson.js';

const app = document.getElementById('app');
const card = document.getElementById('card');
const $ = sel => app.querySelector(sel);
const $$ = sel => app.querySelectorAll(sel);

/* ---------- Lưu trên máy ---------- */
const KEY = 'dan-chu';
const EMPTY = { learned: {}, pinyin: {}, truyen: {}, days: {}, sub: { zh: 1, vi: 1 } };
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

/* ---------- Âm thanh ---------- */
const player = new Audio();
// onBlocked: trình duyệt không cho tự phát khi người dùng chưa bấm gì.
function speak(word, rate = 1, onBlocked) {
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
  list: icon('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
};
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
const talk = inside => `<div class="talk">${pic(img('🐼'))}<div class="say-box">${inside}</div></div>`;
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
      <h1 tabindex="-1">${me ? 'Sửa hồ sơ' : 'Bạn là ai?'}</h1>
      ${pic(img(me?.avatar ?? AVATARS[0]), 'hero')}
      <label class="field">Tên của bạn<input name="name" maxlength="16" autocomplete="nickname" required></label>
      <fieldset class="avatars">
        <legend class="sr">Chọn avatar</legend>
        ${AVATARS.map((a, i) => `<label><input class="sr" type="radio" name="avatar" value="${a}" aria-label="Avatar ${i + 1}" ${a === (me?.avatar ?? AVATARS[0]) ? 'checked' : ''}>${pic(img(a))}</label>`).join('')}
      </fieldset>
      <button class="main">${me ? 'Xong' : 'Bắt đầu'}</button>
      ${me ? `<p>Đã thuộc ${count(WORDS)}/${WORDS.length} từ</p><p class="small">Giọng đọc: Yue Tan, Chen Wang, bộ <a href="https://github.com/hugolpz/audio-cmn">Audio-CMN</a> (CC BY-SA 4.0), đã cắt gọn và chỉnh âm lượng. Giọng kể truyện là giọng máy Kokoro. Phông chữ Hán: LXGW WenKai.</p>` : '<p class="small">Tiến độ chỉ lưu trên máy này.</p>'}
    </form>`, 'setup');
  const form = $('form');
  form.name.value = me?.name ?? '';
  form.onchange = () => { $('.hero').src = img(form.avatar.value); };
  form.onsubmit = e => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (!name) { form.name.value = ''; form.name.reportValidity(); return; }
    me = { ...EMPTY, ...me, name, avatar: form.avatar.value };
    save();
    go('');
  };
}

/* ---------- Ba con đường ---------- */
const wordsDone = () => PATH.map(l => l.words.every(w => me.learned[w.zi]));
const listDone = (page, list) => list.map(l => !!me[page][l.name]); // page: 'pinyin' hoặc 'truyen'

// units: mỗi chủ đề một biển tên và các nút bài của nó. Nút có state done, now hoặc todo (còn khóa).
function home(page, units) {
  const tab = (hash, label) => `<a href="#${hash}" ${hash === page ? 'aria-current="page"' : ''}>${label}</a>`;
  const days = streak(me.days);
  const node = n => (n.state === 'todo'
    ? `<button type="button" class="node todo" disabled aria-label="${n.label}, chưa mở">${n.art}</button>`
    : `<a class="node ${n.state}" href="#${n.href}" aria-label="${n.label}${n.state === 'done' ? ', đã xong' : ''}">${n.state === 'now' ? '<em>Học</em>' : ''}${n.art}${n.state === 'done' ? `<u>${ICON.check}</u>` : ''}</a>`);
  show(`
    <header>
      <a class="me" href="#ho-so">${pic(img(me.avatar))}<h1 tabindex="-1"></h1><span class="sr">Sửa hồ sơ</span></a>
      <p class="streak ${me.days[dayKey(new Date())] ? 'lit' : ''}">${pic(img('🔥'))}${days} ngày</p>
    </header>
    <nav class="menu" aria-label="Mục học">${tab('', 'Từ vựng')}${tab('pinyin', 'Pinyin')}${tab('truyen', 'Truyện')}</nav>
    ${units.map(u => `
    <section>
      ${u.href ? `<a class="unit" href="#${u.href}">` : '<div class="unit">'}<span><small>${u.small}</small><h2>${u.name}</h2></span>${u.href ? `${ICON.list}<span class="sr">Xem các từ</span></a>` : '</div>'}
      <ol class="path">
        ${u.nodes.map(n => `<li>${node(n)}${n.name ? `<small>${n.name}</small>` : ''}${n.state === 'now' ? pic(img('🐼'), 'pet') : ''}</li>`).join('')}
      </ol>
    </section>`).join('')}`, 'home');
  $('header h1').textContent = me.name;
  $('.now')?.scrollIntoView({ block: 'center' });
}
function wordsHome() {
  const dones = wordsDone();
  const nodes = PATH.map(({ topic, words }, i) => ({ topic, state: stateOf(dones, i), href: `hoc/${i}`, art: pic(words[0].img), label: `Bài ${i + 1}: ${words.map(w => w.vi).join(', ')}` }));
  home('', TOPICS.map((t, i) => ({ name: t.name, small: `Chủ đề ${i + 1}`, href: `chu-de/${i}`, nodes: nodes.filter(n => n.topic === t) })));
}
function listHome(page, list, name, unit, art) {
  const dones = listDone(page, list);
  home(page, [{
    name, small: `${list.length} ${unit}`,
    nodes: list.map((l, i) => ({ state: stateOf(dones, i), href: `${page}/${i}`, art: art(l), label: `Bài ${i + 1}: ${l.name}`, name: l.name })),
  }]);
}
const pinyinHome = () => listHome('pinyin', PINYIN, 'Pinyin cơ bản', 'bài', ({ items: [{ part, py }] }) => `<b>${part.length < 4 ? latin(part) : `<small>${latin(joined(py))}</small>`}</b>`);
const storyHome = () => listHome('truyen', STORIES, 'Nghe truyện', 'truyện', s => pic(s.img));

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
function wordLesson(words, topic, again, exit, retry) {
  play(buildLesson(words, topic.words, again), {
    exit, again, retry,
    complete: () => words.forEach(w => { me.learned[w.zi] = 1; }),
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

const READ = ['meet', 'film']; // bước chỉ xem và nghe, không chấm
// Chạy lần lượt các bước; bước sai quay lại cuối hàng và mất một tim, hết tim thì học lại từ đầu.
// complete ghi kết quả ngay khi đúng bước cuối, để tắt máy ở màn kết thúc cũng không mất.
function play(steps, { exit, again, retry, complete, title, score, next: nextHref }) {
  let queue = [...steps];
  const past = []; // [hàng đợi, số bước đã qua] trước mỗi lần tiến, để nút Lui trả lại đúng chỗ
  const missed = new Set();
  let done = 0;
  let hearts = HEARTS; // Lui không trả lại tim

  function next() {
    if (!hearts) return failed();
    if (!queue.length) return finish();
    const { type, word, words, options, story, question } = queue[0];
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
      if (type === 'look') return `<b lang="zh-CN">${o.zi}</b>${again ? '' : latin(joined(o.py))}`;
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
        ${options ? `<div class="options" style="--n:${options.length}">${options.map((o, i) => `<button type="button" data-option="${i}">${face(o)}</button>`).join('')}</div>` : ''}
      </div>
      <div class="foot" aria-live="polite">
        <button type="button" class="main alt" id="back">Lui</button>
        ${type === 'meet' ? '<button type="button" class="main" id="next" data-focus>Tiếp</button>' : ''}
        ${type === 'film' ? '<button type="button" class="main alt" id="next">Làm trắc nghiệm</button>' : ''}
        ${type === 'write' ? '<button class="main" form="write">Kiểm tra</button>' : ''}
      </div>`, 'lesson');
    const say = rate => speak(word, rate);
    if (word) wireListen(app, say);

    player.pause();
    if (type === 'film') wireFilm($('.step'), story, { player, speak, sub: me.sub, saveSub: save, onEnd: () => $('#next').classList.remove('alt') });
    if (type === 'meet' || type === 'listen' || type === 'hear' || (type === 'write' && !word.zi)) say(1);
    $('#back').onclick = () => {
      if (!past.length) return go(exit);
      [queue, done] = past.pop();
      next();
    };
    if (reading) $('#next').onclick = () => { past.push([[...queue], done]); queue.shift(); done++; next(); };
    if (type === 'pair') wirePairs(words, () => missed.add(queue[0]), () => answer(true));
    const isAnswer = o => o.right ?? (o.zi === word.zi && o.py.join() === word.py.join());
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
    else { queue.push(step); missed.add(step); hearts--; } // sai thì gặp lại ở cuối bài
    if (!queue.length) { complete(); me.days[dayKey(new Date())] = 1; save(); }
    ding(right);
    if (word) speak(word);
    $('.hearts b').textContent = hearts;
    const foot = $('.foot');
    foot.classList.add('answered', right ? 'good' : 'bad');
    foot.innerHTML = `
      <p><strong>${right ? ICON.check : ICON.close}${right ? 'Đúng rồi!' : 'Chưa đúng'}</strong>${word ? `<span>${word.zi ? `<span lang="zh-CN">${word.zi}</span> ` : ''}${word.words ? '' : latin(joined(word.py)) + (word.vi ? ', ' : '')}${word.vi ?? ''}</span>` : ''}</p>
      <button type="button" class="main">Tiếp</button>`;
    foot.querySelector('button').onclick = next;
    foot.querySelector('button').focus({ preventScroll: true });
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
      ${pic(img('🐼'), 'hero')}
      <h1 tabindex="-1">${title}</h1>
      <dl class="score">
        <div><dd>${score[0]}</dd><dt>${score[1]}</dt></div>
        <div><dd>${Math.round((asked - missed.size) / asked * 100)}%</dd><dt>đúng ngay</dt></div>
        <div><dd>${streak(me.days)}</dd><dt>ngày liền</dt></div>
      </dl>
      <ul class="week" aria-label="Các ngày đã học tuần này">${week().map(d => `<li>${me.days[d.key] ? `${pic(img('🔥'))}<span class="sr">đã học</span>` : '<i></i>'}${d.name}</li>`).join('')}</ul>
      <div class="ends">
        ${href ? `<a class="main" href="#${href}">Học tiếp</a>` : ''}
        <a class="main ${href ? 'alt' : ''}" href="#${exit}">${exit.startsWith('chu-de') ? 'Về chủ đề' : 'Về trang chính'}</a>
      </div>`, 'finish');
  }

  next();
}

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
  else if (page === 'pinyin') arg ? pinyinLesson(+arg) : pinyinHome();
  else if (page === 'truyen') arg ? story(+arg) : storyHome();
  else wordsHome();
}
history.scrollRestoration = 'manual'; // trang chính tự cuộn tới bài đang học
addEventListener('hashchange', route);
route();
