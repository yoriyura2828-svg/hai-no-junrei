/* ===== 自動検査（npm run check）=====
   GitHub Actions が、push のたびに実行する。手元でも `npm run check` で同じ検査ができる。
   やること：
     ① index.html を、ブラウザ代わり（jsdom）で実際に読み込み、main.js のデータ診断（validate）の結果を受け取る。
     ② js/ のソース全体を走査し、ブラウザの診断では見えない「コードの書き方」の問題を拾う。
   問題が1件でもあれば終了コード1で終わる（Actions が赤くなり、公開されない）。 */
const fs = require('fs');
const path = require('path');
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom');

const root = path.join(__dirname, '..');
const jsDir = path.join(root, 'js');
const problems = [];
const add = m => problems.push(m);

// 外部（Googleフォントなど）は読みに行かない。ローカルのファイルだけ読む。
class LocalOnly extends ResourceLoader {
  fetch(url, o) { return url.startsWith('file:') ? super.fetch(url, o) : null; }
}

const vc = new VirtualConsole();
vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) add('実行エラー: ' + e.message); });

JSDOM.fromFile(path.join(root, 'index.html'), {
  runScripts: 'dangerously', resources: new LocalOnly(), pretendToBeVisual: true, virtualConsole: vc
}).then(dom => new Promise(res => {
  const w = dom.window, done = () => res(w);
  if (w.document.readyState === 'complete') done(); else w.addEventListener('load', () => setTimeout(done, 50));
  setTimeout(done, 15000);
})).then(w => {
  // ① ブラウザの診断の結果
  (w.__fatal || []).forEach(m => add('起動できません: ' + m));
  (w.__warn || []).forEach(m => add('データ診断: ' + m));
  if (!w.__fatal) add('main.js が結果（__fatal）を出していません（読み込めていない可能性）');

  // ② コードの走査
  const files = fs.readdirSync(jsDir).filter(f => f.endsWith('.js')).sort();
  const code = files.map(f => fs.readFileSync(path.join(jsDir, f), 'utf8')).join('\n');
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  let RL = {}, TKIND = {};
  try { RL = w.eval('RL'); TKIND = w.eval('TKIND'); } catch (e) { add('RL / TKIND を読めません: ' + e.message); }
  const lists = w.__lists || null;
  let m, re;

  // 消滅の迂回：消滅置き場への直接 push は、共通口 exhaust() の中の1か所だけ
  const nx = (code.match(/B\.ex\.push\(/g) || []).length;
  if (nx !== 1) add(`消滅置き場への直接 push が ${nx} か所あります（exhaust() の1か所だけのはず。他は exhaust() を使う）`);

  // 敵HPの直接書き込み：ダメージは dealE() の1か所だけで引く
  const nh = (code.match(/\be\.hp\s*-=/g) || []).length;
  if (nh !== 1) add(`敵HPの直接書き込み（減算の代入）が ${nh} か所あります（dealE() の1か所だけのはず。他は dealE() を使う）`);
  const nh2 = (code.match(/\be\.hp\s*=[^;]*\be\.hp\s*-/g) || []).length;
  if (nh2) add(`敵HPを「自分の値から引いて代入」している箇所が ${nh2} か所あります（dealE() を使う）`);

  // emit('種類') が TKIND にあるか：無いと emit は何もせず戻る
  re = /\bemit\('(\w+)'/g;
  while ((m = re.exec(code))) if (!has(TKIND, m[1])) add(`emit('${m[1]}') の種類が TKIND にありません`);

  // レリックのフック名：呼び出し側の綴り（無いフック名は、エラーも出ずに何も起きない）
  if (lists && lists.RHOOKS) {
    re = /\b(?:rhook|rhookK|rsum|rmul|rany|rcat)\('(\w+)'/g;
    while ((m = re.exec(code))) if (!lists.RHOOKS.includes(m[1])) add(`レリックのフック '${m[1]}' の呼び出しが、main.js の RHOOKS にありません（綴り間違い？）`);
    re = /\brown\(\w+,\s*'(\w+)'/g;
    while ((m = re.exec(code))) if (!lists.RHOOKS.includes(m[1])) add(`レリックのフック '${m[1]}'（rown）が、main.js の RHOOKS にありません`);
  } else add('RHOOKS を取得できませんでした（データ診断が途中で止まった可能性）');

  // 敵パッシブのフック名：呼び出し側の綴り
  if (lists && lists.HOOKS) {
    re = /\b(?:hook|hookSum|hookMul|hookPipe)\('(\w+)'/g;
    while ((m = re.exec(code))) if (!lists.HOOKS.includes(m[1])) add(`敵パッシブのフック '${m[1]}' の呼び出しが、main.js の HOOKS にありません（綴り間違い？）`);
  } else add('HOOKS を取得できませんでした（データ診断が途中で止まった可能性）');

  // レリックID：H('…') owns('…') rel.includes('…') give('…') が RL にあるか／h に移行済みなのに H() が残っていないか
  [[/\bowns\('(\w+)'\)/g, 'owns'], [/\bH\('(\w+)'\)/g, 'H'], [/\brel\.includes\('(\w+)'\)/g, 'rel.includes'], [/\bgive\('(\w+)'\)/g, 'give']]
    .forEach(([r, name]) => { while ((m = r.exec(code))) if (!has(RL, m[1])) add(`${name}('${m[1]}') のレリックIDが RL にありません`); });
  Object.keys(RL).forEach(r => {
    if (new RegExp("\\bH\\('" + r + "'\\)").test(code)) add(`レリック ${r} は h に移行済みなのに、コードに H(...) の分岐が残っています（効果が二重になります）`);
  });

  // 結果
  if (problems.length) {
    console.error(`\n✗ 検査で ${problems.length} 件の問題が見つかりました\n` + problems.map(p => '  ・' + p).join('\n') + '\n');
    process.exit(1);
  }
  console.log(`✓ 検査OK（js ${files.length}ファイル・データ診断・コード走査）`);
  process.exit(0);
}).catch(e => { console.error('検査スクリプトが失敗しました:', e); process.exit(2); });
