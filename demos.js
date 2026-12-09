// Interactive project examples. All data here is made up. Text pairs are [English, Japanese].
(() => {
  const T = a => Array.isArray(a) ? a[document.documentElement.lang === 'ja' ? 1 : 0] : a;
  const rnd = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
  const opts = (k, list, v, side) => `<div class="qs${side ? ' side' : ''}">${list.map((t, i) => `<button type="button" data-k="${k}" data-v="${i}" aria-pressed="${i === v}">${T(t)}</button>`).join('')}</div>`;
  const select = (k, label, list, v) => `<label>${T(label)}<select name="${k}">${list.map((t, i) => `<option value="${i}"${i === v ? ' selected' : ''}>${T(t)}</option>`).join('')}</select></label>`;
  const num = v => Math.round(v).toLocaleString('en-US');

  // A line chart. Each series is { name, color, vals, from, dash }. Point at it to read values.
  function chart(o) {
    const W = 400, H = 190, n = o.n, all = o.series.flatMap(s => s.vals).concat(o.band ? o.band.flatMap(b => [b[1], b[2]]) : []);
    const lo = o.lo ?? Math.min(...all), hi = o.hi ?? Math.max(...all), X = i => i / (n - 1) * W, Y = v => H - 8 - (v - lo) / (hi - lo) * (H - 16);
    const path = p => 'M' + p.map(([a, b]) => X(a).toFixed(1) + ' ' + Y(b).toFixed(1)).join('L');
    const shade = (o.shade || []).map(([a, b]) => `<rect x="${X(a)}" width="${X(b) - X(a)}" height="${H}" fill="#f0452e" opacity=".28"/>`).join('');
    const band = o.band ? `<path fill="#d97a1e" opacity=".22" d="${path(o.band.map(b => [b[0], b[1]]).concat(o.band.map(b => [b[0], b[2]]).reverse()))}Z"/>` : '';
    const lines = o.series.map(s => `<path fill="none" stroke="${s.color}" stroke-width="${s.w || 2}" stroke-linejoin="round"${s.dash ? ' stroke-dasharray="7 5"' : ''} d="${path(s.vals.map((v, i) => [i + (s.from || 0), v]))}"/>`).join('');
    return `<div class="plot"><span style="top:0">${num(hi)}</span><span style="bottom:0;left:auto;right:0">${num(lo)}</span><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label}"><path stroke="#2a3c6e" d="M0 8H${W}M0 ${H / 2}H${W}M0 ${H - 8}H${W}"/>${shade}${band}${lines}<path class="x" stroke="#fff" d=""/></svg></div>` +
      `<p class="key">${o.series.map(s => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join('')}${o.extra || ''}</p><p class="read">${o.text}</p>`;
  }

  const places = [['Hebbal', 'ヘッバル'], ['Indiranagar', 'インディラナガル'], ['Koramangala', 'コラマンガラ'], ['Whitefield', 'ホワイトフィールド'], ['Electronic City', 'エレクトロニックシティ']];
  const drivers = [['Asha', 495, [0, 1, 2, 4]], ['Ravi', 520, [3, 1, 2]], ['Meera', 540, [0, 1, 3]], ['Kenji', 560, [3, 2, 4]], ['Farah', 510, [2, 1, 0]], ['Arjun', 550, [4, 2, 1, 0]], ['Yuki', 535, [1, 3, 4]]];
  const clock = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');

  const docs = [
    { q: ['The press is getting too hot. What should I do?', 'プレス機が熱くなりすぎています。どうすればいいですか？'],
      hits: [[['Press manual, page 42', 'プレス機マニュアル 42ページ'], ['If the temperature rises, stop the machine and check the coolant.', '温度が上昇した場合は、機械を停止し、冷却液を確認する。'], 94],
        [['Maintenance guide, page 8', '保守ガイド 8ページ'], ['Low coolant is the most common cause of overheating.', '過熱の最も多い原因は冷却液不足である。'], 81],
        [['Safety rules, page 3', '安全規則 3ページ'], ['Keep clear of hot surfaces.', '高温部に近づかないこと。'], 52]],
      a: ['Stop the press and check the coolant. Low coolant is the most common cause.', 'プレス機を停止し、冷却液を確認してください。最も多い原因は冷却液不足です。'] },
    { q: ['When do I need a new filter?', 'フィルターはいつ交換しますか？'],
      hits: [[['Maintenance guide, page 15', '保守ガイド 15ページ'], ['Replace the air filter every 500 operating hours.', 'エアフィルターは稼働500時間ごとに交換する。'], 96],
        [['Parts list, page 2', '部品表 2ページ'], ['Air filter, stored on shelf B4.', 'エアフィルターの保管場所は棚B4。'], 73],
        [['Press manual, page 11', 'プレス機マニュアル 11ページ'], ['Check the airflow before starting.', '始動前に空気の流れを確認する。'], 49]],
      a: ['Every 500 operating hours. New filters are on shelf B4.', '稼働500時間ごとです。新しいフィルターは棚B4にあります。'] }
  ];
  const bank = [
    [['len([1, 2, 3])', ['2', '3', '4'], 1], ['"5" + "5"', ['10', '"55"', ['Error', 'エラー']], 1], ['10 // 3', ['3', '3.33', '1'], 0], ['[1, 2, 3][-1]', ['1', '2', '3'], 2], ['bool("")', ['True', 'False', 'None'], 1]],
    [[['Which keyword filters rows?', '行を絞り込むのは？'], ['WHERE', 'ORDER BY', 'JOIN'], 0], [['Which keyword sorts results?', '結果を並べ替えるのは？'], ['GROUP BY', 'ORDER BY', 'LIMIT'], 1], [['Which function counts rows?', '行数を数える関数は？'], ['SUM()', 'MAX()', 'COUNT()'], 2], [['Which keyword combines tables?', '表を結合するのは？'], ['JOIN', 'WHERE', 'SELECT'], 0], [['Which keyword removes duplicates?', '重複を除くのは？'], ['UNION ALL', 'HAVING', 'DISTINCT'], 2]]
  ];

  // Nikkei: a made-up index with one unstable stretch
  const days = 160, price = [36200];
  for (let i = 1; i < days; i++) price.push(price[i - 1] + (rnd(i) - .5) * (i > 78 && i < 104 ? 1500 : 430) + (i > 104 ? 62 : i > 78 ? -70 : 30));
  // Forecast: a made-up price with a trend and a 15-day cycle
  const past = 90, cycle = i => 100 + i * .28 + 9 * Math.sin(i / 15 * 2 * Math.PI), hist = Array.from({ length: past }, (_, i) => cycle(i) + (rnd(i + 400) - .5) * 5);

  const teams = [['Tigers', 'タイガース'], ['Falcons', 'ファルコンズ'], ['Sharks', 'シャークス'], ['Wolves', 'ウルブズ']];
  const stats = [[[9, 6, 8, 5], [172, 158, 166, 149], [6.4, 5.8, 6.1, 5.2]], [[7, 10, 6, 5], [164, 181, 155, 152], [5.9, 6.9, 5.5, 5.6]], [[6, 8, 4, 10], [160, 170, 148, 184], [5.6, 6.2, 5.1, 7.1]]];

  // Document extraction: two made-up scans, what OCR read, and what each mode extracted.
  const F = [['Type', '書類種別'], ['Number', '書類番号'], ['Issued', '発行日'], ['Due', '支払期限'], ['Vendor', '発行元'], ['Reg. no.', '登録番号'], ['Customer', '宛先'], ['Subtotal', '小計'], ['Tax', '消費税'], ['Total', '合計']];
  const papers = [
    { name: ['Invoice', '請求書'], ocr: '請 求 書\n請求書番号: INV-202611-687\n発行日 令和8年11月18日\n株式会社中央システム 御中\n株式会社北斗精工 登録番号: T5419283276483\n小計 ¥550,300\n消 費 祝 (10%) 55.030\n合計 ¥605,330-\nお支払期限 令和8年12月31日',
      truth: ['請求書', 'INV-202611-687', '2026-11-18', '2026-12-31', '株式会社北斗精工', 'T5419283276483', '株式会社中央システム', '¥550,300', '¥55,030', '¥605,330'],
      rules: { 3: null, 8: null }, llm: {},
      check: [[['Subtotal + tax does not equal the total: the tax was not read.', '小計＋消費税が合計と一致しません（消費税を読み取れていません）。'], ['Subtotal + tax = total. Ready to approve.', '小計＋消費税＝合計。承認できます。']]] },
    { name: ['Quotation', '見積書'], ocr: '御 見 積 書\n見積番号 Q-202610-112\nR8.10.5\n株式会社さくら物流 様\n株式会社みなと電機\n登録番号 T7020001077782\n小計 186,000\n消費税 18,600\n合計金額 ¥204,600\n有効期限 2026年11月4日',
      truth: ['見積書', 'Q-202610-112', '2026-10-05', '2026-11-04', '株式会社みなと電機', 'T7020001077752', '株式会社さくら物流', '¥186,000', '¥18,600', '¥204,600'],
      rules: { 3: null, 5: 'T7020001077782' }, llm: { 5: 'T7020001077782' },
      check: [[['Registration number check digit does not match: OCR misread a digit. Flagged for review.', '登録番号のチェックディジットが一致しません。OCRの読み違いのため、確認が必要です。'], ['Registration number check digit does not match: OCR misread a digit. Flagged for review.', '登録番号のチェックディジットが一致しません。OCRの読み違いのため、確認が必要です。']]] }
  ];


  // Paddy MRV: three made-up fields. Day 0 = June 1. Radar passes: [day, flooded?].
  const md = n => { const m = n < 30 ? 6 : 7, dd = n < 30 ? n + 1 : n - 29; return document.documentElement.lang === 'ja' ? `${m}月${dd}日` : `${['', '', '', '', '', '', 'Jun', 'Jul'][m]} ${dd}`; };
  const fields = [
    { id: 'N-01', ha: 2.4, dec: [17, 31], obs: [[1, 1], [7, 1], [13, 1], [19, 0], [25, 0], [31, 0], [37, 1], [43, 1]], st: 0,
      photo: [['Photo on Jun 24: inside the field, inside the period.', '6月24日の写真：圃場内・期間内です。'], 1] },
    { id: 'N-02', ha: 1.8, dec: [14, 32], obs: [[1, 1], [7, 1], [13, 1], [19, 1], [25, 1], [31, 1], [37, 1], [43, 1]], st: 1,
      photo: [['Photo GPS is 180 m outside the field.', '写真のGPS位置が圃場から180m外れています。'], 0] },
    { id: 'N-03', ha: 0.6, dec: [16, 30], obs: [[7, 1], [37, 1]], st: 2,
      photo: [['Photo has no GPS data, so it cannot be checked.', '写真にGPS情報がないため、確認できません。'], 2] }
  ];
  const ST = [['Verified', '検証済み', '#8fe0bb'], ['Suspicious', '要確認', '#f0452e'], ['Insufficient data', 'データ不足', '#d9a441']];

  const demos = {
    doc: { live: 1, s: { d: 0, m: 1 },
      ui: s => opts('d', papers.map(p => p.name), s.d, 1) + opts('m', [['Rules only', 'ルールのみ'], ['LLM (tool calling)', 'LLM（Tool Calling）']], s.m, 1),
      out: s => {
        const p = papers[s.d], over = s.m ? p.llm : p.rules, got = p.truth.map((v, i) => i in over ? over[i] : v), ok = got.filter((v, i) => v === p.truth[i]).length;
        return `<p class="call">${T(['What OCR read from the scan:', 'OCRで読み取った文字:'])}</p><pre class="ocrtext">${p.ocr}</pre>` +
          `<p class="answer">${T([`${ok} of 10 fields correct`, `10項目中${ok}項目が正解`])}</p>` +
          `<div class="fx">${F.map((f, i) => `<span>${T(f)}</span><span>${got[i] ?? '—'}</span><b class="${got[i] === p.truth[i] ? 'good' : 'bad'}">${got[i] === p.truth[i] ? '✓' : '✗'}</b>`).join('')}</div>` +
          `<p class="call">${T(p.check[0][s.m])}</p>`;
      } },
    mrv: { live: 1, s: { f: 0 },
      ui: s => opts('f', fields.map(f => f.id), s.f, 1),
      out: s => {
        const f = fields[s.f], W = 400, X = n => 8 + n / 45 * (W - 16), st = ST[f.st];
        const svg = `<svg viewBox="0 0 ${W} 74" role="img" aria-label="${T(['Declared drainage and radar observations', '申告された中干し期間と衛星レーダー観測'])}">` +
          `<rect x="${X(f.dec[0])}" y="6" width="${X(f.dec[1]) - X(f.dec[0])}" height="38" fill="#d97a1e" opacity=".25"/>` +
          `<path stroke="#2a3c6e" d="M8 25H${W - 8}"/>` +
          f.obs.map(([n, w]) => `<circle cx="${X(n)}" cy="25" r="7" fill="${w ? '#3987e5' : '#c9a36b'}"/>`).join('') +
          [0, 14, 30, 44].map(n => `<text x="${X(n)}" y="66" fill="#9aa6c8" font-size="12" text-anchor="middle">${md(n)}</text>`).join('') + '</svg>';
        const days = f.dec[1] - f.dec[0] + 1, t = 1.30 * f.ha * (days - 7) * 28 / 1000;
        const why = [
          [`Radar shows the field dry from ${md(19)} to ${md(31)}, matching the declared dates.`, `衛星レーダーで${md(19)}〜${md(31)}の落水を確認し、申告日程と一致しました。`],
          [`Radar shows the field flooded on ${md(19)}, ${md(25)} and ${md(31)}, inside the declared drainage period.`, `申告された中干し期間中の${md(19)}・${md(25)}・${md(31)}に、衛星レーダーで湛水を検出しました。`],
          ['Only 2 valid radar passes: the field is too small for reliable readings.', '有効な観測が2回のみです。圃場が小さく、十分な判定ができません。']][f.st];
        return svg + `<p class="key"><span><i style="background:#d97a1e;opacity:.5"></i>${T(['Declared drainage', '申告された中干し'])}</span><span><i style="background:#3987e5"></i>${T(['Radar: flooded', 'レーダー：湛水'])}</span><span><i style="background:#c9a36b"></i>${T(['Radar: dry', 'レーダー：落水'])}</span></p>` +
          `<p class="answer"><b style="color:${st[2]}">${T(st)}</b> · ${f.ha} ha · ${T([`${days} days declared`, `申告${days}日間`])}</p>` +
          `<p class="call">${T(why)}</p><p class="call">${T(f.photo[0])}</p>` +
          (f.st ? `<p class="read">${T(['Left out of the report until the aggregator reviews it.', '事業者が確認するまで、レポートには含めません。'])}</p>`
                : `<p class="read">${T([`Estimated reduction: ${t.toFixed(2)} t CO₂e (range ${(t * .76).toFixed(2)}–${(t * 1.39).toFixed(2)}) against a 7-day usual drainage.`, `推計削減量：${t.toFixed(2)} t-CO₂e（範囲 ${(t * .76).toFixed(2)}〜${(t * 1.39).toFixed(2)}）。通常の中干し7日間との比較です。`])}</p>`);
      } },
    rag: { live: 1, s: { q: 0, off: 0 },
      ui: s => opts('q', docs.map(d => d.q), s.q) + `<label><input type="checkbox" name="off"${s.off ? ' checked' : ''}>${T(['Turn off the first AI provider', '1つ目のAIサービスを停止する'])}</label>`,
      out: s => { const d = docs[s.q]; return `<p class="answer" style="margin-top:16px">${T(d.a)}</p><p class="call">${s.off ? T(['Groq is unavailable, so Gemini wrote this answer.', 'Groqが停止中のため、Geminiが回答しました。']) : T(['Groq wrote this answer from the passages below.', '以下の内容をもとに、Groqが回答しました。'])}</p><div>${d.hits.map((h, i) => `<p class="hit-text${i ? '' : ' best'}">${T(h[1])}<small><span>${T(h[0])}</span><span>${h[2]}% ${T(['match', '一致'])}</span></small></p>`).join('')}</div>`; } },
    exam: { s: { topic: 0, set: 0, a: {} },
      ui: s => opts('topic', ['Python', 'SQL'], s.topic, 1),
      out: s => {
        const q = [0, 1, 2].map(i => bank[s.topic][(i * 2 + s.set) % 5]), done = [0, 1, 2].every(i => s.a[i] != null), score = q.filter((x, i) => s.a[i] === x[2]).length;
        return q.map((x, i) => `<p><b>${T(x[0])}</b></p><div class="qs side">${x[1].map((o, n) => `<button type="button" data-k="a${i}" data-v="${n}" aria-pressed="${s.a[i] === n}"${done ? ` disabled class="${n === x[2] ? 'right' : s.a[i] === n ? 'wrong' : ''}"` : ''}>${T(o)}</button>`).join('')}</div>`).join('') +
          `<p class="answer" role="status">${done ? T([`Score: ${score} out of 3`, `自動採点：3問中${score}問正解`]) : T(['Answer all three questions to see your score.', '3問すべて答えると採点されます。'])}</p>` + (done ? `<div class="qs"><button type="button" data-k="next" data-v="1">${T(['Create a new exam', '新しい試験を作成'])}</button></div>` : '');
      },
      set: (s, k, v) => { if (k === 'next') { s.set++; s.a = {}; } else if (k === 'topic') { s.topic = v; s.a = {}; } else s.a[k.slice(1)] = v; } },
    ride: { live: 1, s: { from: 0, to: 2, at: 1 },
      ui: s => `<div class="fields">${select('from', ['From', '出発地'], places, s.from)}${select('to', ['To', '目的地'], places, s.to)}</div>` + opts('at', ['8:00', '8:30', '9:00', '9:30'], s.at, 1),
      out: s => {
        if (s.from === s.to) return `<p class="answer">${T(['Choose two different places.', '異なる場所を選んでください。'])}</p>`;
        const t = 480 + s.at * 30, way = drivers.filter(d => { const a = d[2].indexOf(s.from), b = d[2].indexOf(s.to); return a >= 0 && b > a; }).sort((a, b) => Math.abs(a[1] - t) - Math.abs(b[1] - t)), ok = way.filter(d => Math.abs(d[1] - t) <= 30), show = ok.length ? ok : way;
        const head = ok.length ? T([ok.length === 1 ? '1 matching driver found.' : `${ok.length} matching drivers found.`, `同じ方向の運転者が${ok.length}人います。`]) : way.length ? T(['No departures within 30 minutes. Closest options:', '30分以内の便はありませんが、近い時間の候補があります。']) : T(['No drivers available on this route. Please select another.', 'この経路の運転者はまだいません。別の経路をお試しください。']);
        return `<p class="answer">${head}</p>` + show.map(d => { const a = d[2].indexOf(s.from), b = d[2].indexOf(s.to); return `<div class="ride"><p><span>${d[0]}</span><span>${clock(d[1])}</span></p><div class="stops">${d[2].map((p, i) => `<span${i >= a && i <= b ? ' class="on"' : ''}>${T(places[p])}</span>`).join('')}</div></div>`; }).join('');
      } },
    nikkei: { s: { w: 20 },
      ui: s => `<label style="margin-top:12px">${T(['Days to average', '平均する日数'])}<input type="range" name="w" min="3" max="40" value="${s.w}"></label>`,
      out(s) {
        const avg = price.slice(s.w - 1).map((_, i) => price.slice(i, i + s.w).reduce((a, b) => a + b) / s.w), up = avg[avg.length - 1] > avg[avg.length - 11];
        this.read = i => T([`Day ${i + 1}: price ${num(price[i])}`, `${i + 1}日目：価格 ${num(price[i])}`]) + (i >= s.w - 1 ? T([`, average ${num(avg[i - s.w + 1])}`, `、平均 ${num(avg[i - s.w + 1])}`]) : '');
        this.n = days;
        return chart({ n: days, lo: Math.min(...price), hi: Math.max(...price), label: T(['Price with its moving average', '価格と移動平均']), shade: [[79, 104]],
          series: [{ name: T(['Daily price', '日々の価格']), color: '#3987e5', vals: price, w: 1.3 }, { name: T([`${s.w}-day average`, `${s.w}日平均`]), color: '#d97a1e', vals: avg, from: s.w - 1, w: 3 }],
          extra: `<span><i style="background:#6b2b3c;height:12px;vertical-align:-1px"></i>${T(['Unstable period', '変動が激しい時期'])}</span>`,
          text: up ? T([`Averaged over ${s.w} days, the market is rising.`, `${s.w}日平均で見ると、市場は上昇しています。`]) : T([`Averaged over ${s.w} days, the market is falling.`, `${s.w}日平均で見ると、市場は下落しています。`]) });
      } },
    ipl: { live: 1, s: { y: 2, m: 0 },
      ui: s => opts('y', ['2022', '2023', '2024'], s.y, 1) + opts('m', [['Wins', '勝利数'], ['Runs per match', '平均得点'], ['Wickets per match', '平均ウィケット']], s.m, 1),
      out: s => { const v = stats[s.y][s.m], best = v.indexOf(Math.max(...v)), max = [12, 220, 8][s.m]; return `<p class="answer">${T([`${teams[best][0]} led in ${2022 + s.y}.`, `${2022 + s.y}年は${teams[best][1]}が1位でした。`])}</p>` + v.map((n, i) => `<div class="row${i === best ? ' hit' : ''}"><span>${T(teams[i])}</span><b style="width:${n / max * 100}%"></b><span>${n}</span></div>`).join(''); } },
    fore: { s: { m: 1, h: 20 },
      ui: s => opts('m', ['ARIMA', 'SARIMA'], s.m, 1) + `<label>${T(['Days to forecast', '予測する日数'])}<input type="range" name="h" min="5" max="30" value="${s.h}"></label>`,
      out(s) {
        const last = hist[past - 1], f = [last], band = [[past - 1, last, last]];
        for (let i = 1; i <= s.h; i++) { const t = past - 1 + i, v = s.m ? cycle(t) : last + (100 + t * .28 - last) * (1 - Math.pow(.75, i)), e = (s.m ? 2 : 5) + Math.sqrt(i) * (s.m ? 1.1 : 1.7); f.push(v); band.push([t, v + e, v - e]); }
        this.read = i => i < past ? T([`Day ${i + 1}: actual price ${num(hist[i])}`, `${i + 1}日目：実際の価格 ${num(hist[i])}`]) : i < past + s.h ? T([`Day ${i + 1}: forecast ${num(f[i - past + 1])}, likely between ${num(band[i - past + 1][2])} and ${num(band[i - past + 1][1])}`, `${i + 1}日目：予測 ${num(f[i - past + 1])}（範囲 ${num(band[i - past + 1][2])}〜${num(band[i - past + 1][1])}）`]) : '';
        this.n = past + 30;
        return chart({ n: past + 30, lo: 85, hi: 155, label: T(['Past price and forecast', '過去の価格と予測']), band,
          series: [{ name: T(['Past price', '過去の価格']), color: '#3987e5', vals: hist }, { name: T(['Forecast', '予測']), color: '#d97a1e', vals: f, from: past - 1, w: 3, dash: 1 }],
          extra: `<span><i style="background:#4d3833;height:12px;vertical-align:-1px"></i>${T(['Likely range', '予測範囲'])}</span>`,
          text: s.m ? T(['SARIMA models both the trend and the seasonal pattern.', 'SARIMAは、トレンドと周期的な動きの両方を予測します。']) : T(['ARIMA models the overall trend but not the seasonal pattern.', 'ARIMAはトレンドを予測しますが、周期的な動きは捉えられません。']) });
      } }
  };

  document.querySelectorAll('[data-demo]').forEach(host => {
    const d = demos[host.dataset.demo], ui = host.querySelector('.ui');
    d.draw = () => { ui.querySelector('.out').innerHTML = d.out(d.s); };
    d.build = () => { ui.innerHTML = d.ui(d.s) + `<div class="out"${d.live ? ' aria-live="polite"' : ''}></div>`; d.draw(); };
    ui.addEventListener('click', e => {
      const b = e.target.closest('[data-k]'); if (!b) return;
      const { k, v } = b.dataset, inOut = !!b.closest('.out');
      if (d.set) d.set(d.s, k, +v); else d.s[k] = +v;
      b.parentElement.querySelectorAll('[data-k]').forEach(o => o.setAttribute('aria-pressed', o === b));
      d.draw();
      if (inOut) (ui.querySelector(`.out [data-k="${k}"][data-v="${v}"]:not(:disabled)`) || ui.querySelector('.out button:not(:disabled)'))?.focus({ preventScroll: true });
    });
    ui.addEventListener('input', e => { if (e.target.name) { d.s[e.target.name] = e.target.type === 'checkbox' ? +e.target.checked : +e.target.value; d.draw(); } });
    ui.addEventListener('pointermove', e => {
      const svg = e.target.closest('.plot svg'); if (!svg) return;
      const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(d.n - 1, Math.round((e.clientX - r.left) / r.width * (d.n - 1)))), text = d.read(i);
      svg.querySelector('.x').setAttribute('d', text ? `M${i / (d.n - 1) * 400} 0V190` : '');
      if (text) ui.querySelector('.read').textContent = text;
    });
    ui.addEventListener('pointerout', e => { if (e.target.closest('.plot') && !e.relatedTarget?.closest?.('.plot')) d.draw(); });
  });
  window.renderDemos = () => Object.values(demos).forEach(d => d.build && d.build());
})();
