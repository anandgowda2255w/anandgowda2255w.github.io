// Text pairs are [English, Japanese].
const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const ja = () => root.lang === 'ja' ? 1 : 0;

/* Sample data for the manufacturing assistant example */
const demo = [
  { q: ['Which machine stopped the longest last week?', '先週、停止時間が最も長かった設備は？'],
    call: 'get_downtime(period="last_week")', a: ['Press 2 stopped for 6.4 hours.', 'プレス2が6.4時間停止しました。'],
    unit: [' h', '時間'], max: 8, rows: [[['Press 2', 'プレス2'], 6.4], [['Lathe 1', '旋盤1'], 3.8], [['Mill 3', 'フライス3'], 2.1]] },
  { q: ['Which line is running best?', '最も効率の良いラインは？'],
    call: 'get_oee(group_by="line")', a: ['Line A leads with 82% OEE.', 'ラインAのOEEが82%で最も高いです。'],
    unit: ['%', '%'], max: 100, rows: [[['Line A', 'ラインA'], 82], [['Line B', 'ラインB'], 74], [['Line C', 'ラインC'], 61]] },
  { q: ['Which part is rejected most often?', '不良率が最も高い部品は？'],
    call: 'get_defect_rate(group_by="part")', a: ['Brackets, at 3.1% rejected.', 'ブラケットの不良率が3.1%で最も高いです。'],
    unit: ['%', '%'], max: 4, rows: [[['Bracket', 'ブラケット'], 3.1], [['Housing', 'ハウジング'], 1.8], [['Shaft', 'シャフト'], 0.9]] }
];
let current = 0;
function answer() {
  const i = ja(), d = demo[current];
  [...$('#qs').children].forEach((b, n) => { b.textContent = demo[n].q[i]; b.setAttribute('aria-pressed', n === current); });
  $('#out').innerHTML = `<p class="call">${['The AI runs', 'AIが実行する処理'][i]} <code>${d.call}</code></p><p class="answer">${d.a[i]}</p>` +
    d.rows.map(([name, v], n) => `<div class="row${n ? '' : ' hit'}"><span>${name[i]}</span><b style="width:${v / d.max * 100}%"></b><span>${v}${d.unit[i]}</span></div>`).join('');
}
demo.forEach((_, n) => {
  const b = document.createElement('button'); b.type = 'button';
  b.onclick = () => { current = n; answer(); };
  $('#qs').append(b);
});

/* Skills: the five elements */
const skills = [
  { k: '地', n: 'Earth', c: '#e0ab5c', t: ['Databases', 'データベース'], d: ['PostgreSQL, pgvector, MySQL, MongoDB, SQLite'] },
  { k: '水', n: 'Water', c: '#5cc4e6', t: ['Machine learning and evaluation', '機械学習・評価'], d: ['LightGBM, LSTM, SHAP, Pandas, Recall@5, MRR, F1, RMSE'] },
  { k: '火', n: 'Fire', c: '#ff7a45', t: ['Generative AI', '生成AI'], d: ['RAG, LangGraph, tool calling, OCR, embeddings, Ollama, MCP'] },
  { k: '風', n: 'Wind', c: '#8fe0bb', t: ['Web engineering and MLOps', 'Web開発・MLOps'], d: ['Python, FastAPI, Django, React, TypeScript, Node.js, Docker, MLflow, GitHub Actions'] },
  { k: '空', n: 'Void', c: '#b59bff', t: ['Languages', '語学'], d: ['Japanese (JLPT N3 passed; N2 taken December 2026, awaiting result), English (business level), Kannada (native)', '日本語（JLPT N3合格、2026年12月N2受験済み・結果待ち）、英語（ビジネスレベル）、カンナダ語（母語）'] }
];
let el = 2, t0 = 0;
function showSkill() {
  const i = ja(), s = skills[el];
  [...$('#elements').children].forEach((b, n) => {
    b.setAttribute('aria-pressed', n === el);
    b.lastChild.textContent = i ? '' : skills[n].n;
    b.setAttribute('aria-label', (i ? skills[n].k : skills[n].n) + ': ' + skills[n].t[i]);
  });
  $('#techOut').innerHTML = `<h3 style="color:${s.c}">${s.t[i]}</h3><p>${s.d[i] || s.d[0]}</p>`;
}
skills.forEach((s, n) => {
  const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', s.c);
  b.innerHTML = `<b>${s.k}</b><span></span>`;
  b.onclick = () => { el = n; t0 = performance.now(); showSkill(); drawSlash(); };
  $('#elements').append(b);
});

/* The elemental sword stroke */
const sc = $('#slash'), g = sc.getContext('2d');
let SW = 0, SH = 0, slashOn = false;
const sin = Math.sin, hash = n => { const v = sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
function drawSlash(now = performance.now()) {
  if (!SW) return;
  const still = root.dataset.still != null, t = still ? 1 : now / 1000, p = still ? 1 : Math.max(0, Math.min(1, (now - t0) / 800)), head = 1 - Math.pow(1 - p, 3);
  const N = 280, X = u => u * (SW + 80) - 40;
  const mid = u => SH * ((el === 2 ? .62 : .52) + .2 * sin(u * 5.4 + .6)), env = u => Math.pow(sin(Math.PI * Math.min(1, u * .96 + .02)), .7) * SH * .25;
  g.clearRect(0, 0, SW, SH);
  const band = (a, b, col, wob = () => 0, lean = 0) => {
    g.fillStyle = col; g.beginPath();
    for (let i = 0; i <= N; i++) { const u = i / N * head; const h = wob(u); g.lineTo(X(u) + h * lean, mid(u) + env(u) * a - h); }
    for (let i = N; i >= 0; i--) { const u = i / N * head; g.lineTo(X(u), mid(u) + env(u) * b); }
    g.fill();
  };
  const line = (o, col, w, wob = () => 0) => {
    g.strokeStyle = col; g.lineWidth = w; g.beginPath();
    for (let i = 0; i <= N; i++) { const u = i / N * head; g.lineTo(X(u), mid(u) + env(u) * o + wob(u)); }
    g.stroke();
  };
  g.lineCap = g.lineJoin = 'round'; g.setLineDash([]);
  if (el === 0) for (let i = 0; i < 64; i++) {
    const u = i / 64; if (u > head) break;
    const r = env(u) * (.22 + hash(i) * .5), y = mid(u) + (hash(i + 90) - .5) * env(u) * 1.5 + sin(t * 1.6 + i) * 4;
    g.save(); g.translate(X(u), y); g.rotate(hash(i + 40) * 6 + sin(t + i) * .08);
    g.fillStyle = ['#e0ab5c', '#9a6531', '#6b421f', '#f3cf8e'][i % 4]; g.beginPath();
    for (let k = 0; k < 5; k++) { const q = r * (.65 + hash(i * 7 + k) * .45); g.lineTo(Math.cos(k * 1.257) * q, sin(k * 1.257) * q); }
    g.fill(); g.restore();
  }
  if (el === 1) {
    const w = k => u => sin(u * 24 - t * 4 + k) * env(u) * .12;
    band(-1, 1, '#123f80', w(0)); band(-.72, .62, '#1f74ba', w(1)); band(-.3, .2, '#5cc4e6', w(2));
    [-.85, -.5, .1, .42, .8].forEach((o, k) => line(o, '#e8f7fb', k % 2 ? 2 : 3.5, w(k)));
    g.fillStyle = '#fff';
    for (let i = 0; i < 90; i++) {
      const u = (i / 90 + t * .03) % 1; if (u > head) continue;
      g.beginPath(); g.arc(X(u), mid(u) - env(u) * (1 + hash(i) * .35) - w(0)(u), 2 + hash(i + 5) * 6 * env(u) / (SH * .25), 0, 7); g.fill();
    }
  }
  if (el === 2) {
    const f = (k, h) => u => env(u) * h * (Math.pow(1 - Math.abs(sin(u * 21 - t * 2.2 + k)), 1.5) * .95 + Math.pow(1 - Math.abs(sin(u * 37 - t * 3.4 + k * 2)), 2) * .5 + .1);
    band(-.4, 1, '#a51d20', f(0, .9), .75); band(-.2, .85, '#f0452e', f(1, .8), .8); band(.1, .7, '#ff9438', f(2, .62), .8); band(.35, .58, '#ffe08a', f(3, .38), .8);
    g.fillStyle = '#ffb05c';
    for (let i = 0; i < 50; i++) { const u = hash(i), q = (hash(i + 9) + t * .5) % 1; if (u < head) g.fillRect(X(u) + q * 40, mid(u) - env(u) * .5 - q * SH * .34, 4 * (1 - q), 4 * (1 - q)); }
  }
  if (el === 3) for (let i = 0; i < 26; i++) {
    g.setLineDash([SW * (.1 + hash(i) * .35), SW * .06]); g.lineDashOffset = -t * (160 + hash(i + 3) * 260);
    line((i / 25 - .5) * 2.4, ['#e8fff4', '#8fe0bb', '#3f9c79'][i % 3], 1 + hash(i + 8) * 4, u => sin(u * 9 - t * 2 + i * .3) * env(u) * .22);
  }
  if (el === 4) {
    band(-1, 1, '#2a1670', u => sin(u * 18 - t * 3) * env(u) * .2); band(-.7, .7, '#5b35d6', u => sin(u * 22 - t * 4 + 1) * env(u) * .2); band(-.45, .45, '#07040f', u => sin(u * 20 - t * 3) * env(u) * .16);
    const s = Math.floor(t * 4);
    [0, 1, 2].forEach(k => line((k - 1) * .6, k === 1 ? '#fff' : '#cbb8ff', k === 1 ? 2.5 : 1.5, u => { const q = u * 46, i = Math.floor(q), a = hash(i + s * 13 + k * 70), b = hash(i + 1 + s * 13 + k * 70); return (a + (b - a) * (q - i) - .5) * env(u) * 1.2; }));
  }
}
new ResizeObserver(() => {
  const d = Math.min(devicePixelRatio || 1, 2);
  SW = sc.clientWidth; SH = sc.clientHeight; sc.width = SW * d; sc.height = SH * d; g.setTransform(d, 0, 0, d, 0, 0); drawSlash();
}).observe(sc);
new IntersectionObserver(e => { if (e[0].isIntersecting && !slashOn) t0 = performance.now(); slashOn = e[0].isIntersecting; }, { threshold: .3 }).observe(sc);
(function loop(n) { if (slashOn && root.dataset.still == null) drawSlash(n); requestAnimationFrame(loop); })(performance.now());

/* Motion starts paused when the visitor's device asks for less motion. Their choice here is remembered. */
const stillLabel = () => { $('#still').textContent = root.dataset.still == null ? ['Pause motion', '動きを止める'][ja()] : ['Play motion', '動きを再生'][ja()]; };
const endIntro = () => setTimeout(() => $('.intro')?.remove(), 2400);
if (root.dataset.still == null) endIntro();
$('#still').onclick = () => {
  const on = root.dataset.still == null;
  if (on) root.dataset.still = ''; else { delete root.dataset.still; endIntro(); }
  try { localStorage.setItem('motion', on ? 'off' : 'on'); } catch (e) {}
  stillLabel(); drawSlash();
};

/* Projects open one at a time */
let holding = 0;
['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, () => { holding++; }, { passive: true }));
$$('.scroll').forEach(a => a.querySelector('button').onclick = () => {
  const open = !a.classList.contains('open'), top = a.getBoundingClientRect().top, began = performance.now(), id = ++holding;
  $$('.scroll').forEach(o => { const on = o === a && open; o.classList.toggle('open', on); o.querySelector('button').setAttribute('aria-expanded', on); });
  (function hold() { // keep the clicked project in place while the one above it closes
    if (id !== holding) return;
    scrollBy({ top: a.getBoundingClientRect().top - top, behavior: 'instant' });
    if (performance.now() - began < 650) requestAnimationFrame(hold);
  })();
});

/* Headings are cut in when they arrive. The wrapper is watched because a clipped heading may not count as visible. */
$$('.cut').forEach(h => {
  const w = document.createElement('div'); h.replaceWith(w); w.append(h);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { h.classList.add('in'); o.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' }).observe(w);
});

/* Scroll: the katana is drawn, the sun rises, the ninja runs */
const run = $('.run'), katana = $('.katana'), dawn = $('.dawn'), clamp = v => Math.max(0, Math.min(1, v));
let lastY = scrollY, stop;
function onScroll() {
  const y = scrollY, vh = innerHeight, k = katana.getBoundingClientRect(), d = dawn.getBoundingClientRect();
  run.style.setProperty('--s', clamp(y / (root.scrollHeight - vh)));
  katana.style.setProperty('--p', clamp((vh * .8 - k.top - 130) / (k.height - 130)));
  dawn.style.setProperty('--p', clamp((vh - d.top) / d.height));
  $('.bar').classList.toggle('solid', y > vh * .6);
  if (y !== lastY) { run.classList.toggle('back', y < lastY); run.classList.add('go'); clearTimeout(stop); stop = setTimeout(() => run.classList.remove('go'), 140); }
  lastY = y;
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

/* Language */
function setLang(l) {
  root.lang = root.dataset.lang = l;
  document.title = l === 'ja' ? 'ナーガラージ・アーナンド | AI・Pythonバックエンドエンジニア' : 'Nagaraj Anand, AI and Python backend engineer';
  answer(); renderDemos(); showSkill(); stillLabel(); onScroll();
}
$('#lang').onclick = () => {
  const language = ja() ? 'en' : 'ja';
  const url = new URL(location.href);
  url.searchParams.set('lang', language);
  history.replaceState(history.state, '', url);
  try { localStorage.setItem('lang', language); } catch (e) {}
  setLang(language);
};
setLang(root.lang);


document.querySelectorAll('.metrics a').forEach(link => link.addEventListener('click', () => {
  const project = document.querySelector(link.hash);
  if (!project.classList.contains('open')) {
    project.querySelector('h3 button').click();
    holding++;
  }
  requestAnimationFrame(() => project.scrollIntoView({block:'start'}));
}));
