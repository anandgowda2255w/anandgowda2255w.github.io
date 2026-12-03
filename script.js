// Sample data for the "Ask the factory" example. Each text is [English, Japanese].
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
const root = document.documentElement, qs = document.getElementById('qs'), out = document.getElementById('out');
let current = 0;

function answer() {
  const i = root.lang === 'ja' ? 1 : 0, d = demo[current];
  [...qs.children].forEach((b, n) => { b.textContent = demo[n].q[i]; b.setAttribute('aria-pressed', n === current); });
  out.innerHTML = `<p class="call">${['The AI runs', 'AIが実行する処理'][i]} <code>${d.call}</code></p><p class="answer">${d.a[i]}</p>` +
    d.rows.map(([name, v], n) => `<div class="row${n ? '' : ' hit'}"><span>${name[i]}</span><b style="width:${v / d.max * 100}%"></b><span>${v}${d.unit[i]}</span></div>`).join('');
}
function setLang(l) {
  root.lang = root.dataset.lang = l;
  document.title = l === 'ja' ? 'ナーグラージ・アーナンド | AI・Pythonバックエンドエンジニア' : 'Nagraj Anand, AI and Python backend engineer';
  answer();
}
demo.forEach((_, n) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.onclick = () => { current = n; answer(); };
  qs.append(b);
});
document.getElementById('lang').onclick = () => {
  const l = root.lang === 'ja' ? 'en' : 'ja';
  try { localStorage.setItem('lang', l); } catch (e) {}
  setLang(l);
};
setLang(root.lang);
