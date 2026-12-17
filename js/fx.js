/* ===== ターン終了時効果の共通窓口 =====
   ターン終了時に起きる効果は、HPを直接いじらず emit(種類, 数値, {note}) を通すこと。
   新しい効果を足すとき：TKIND に1行足し、発動箇所で emit() を呼ぶだけ。
   side:'e'=敵に与える／'me'=自分が受ける。stat/pv/relic = 同時に光らせる表示。
   stat は ui.html の状態表示のキー（statSpan の第1引数）。文言ではなくキーで結ぶので、表示文言を変えても光る演出は外れない。 */
const TKIND={
poison:{n:'毒',c:'#8fd17a',side:'e',stat:'poi'},
crucible:{n:'賢者の坩堝',c:'#e6c36a',side:'e',relic:'crucible'},
brazier:{n:'贖いの火皿',c:'#e69a5a',side:'e',relic:'brazier'},
react:{n:'反応',c:'#f0a0c8',side:'e',pv:1,stat:'react'},
sear:{n:'熱傷（自分）',c:'#ff9a5a',side:'me'},
toll:{n:'弔いの鐘',c:'#c9b27a',side:'e',relic:'kbell'},
breath:{n:'燃え盛る一息',c:'#e0763a',side:'e',relic:'breath'},
embh:{n:'熾火の心臓',c:'#e0763a',side:'e',relic:'embh'},
rustp:{n:'錆びた振り子',c:'#ff9a5a',side:'me'},
gearl:{n:'軋む歯車',c:'#ff9a5a',side:'me'},
madE:{n:'狂気の花冠',c:'#c98fd1',side:'e',relic:'madcrown'},
madme:{n:'狂気の花冠',c:'#c98fd1',side:'me'},
tangle:{n:'時間もつれ',c:'#b79adf',side:'e',stat:'tangle'},
thorn:{n:'棘',c:'#c9a27a',side:'e'},
burden:{n:'重荷',c:'#b79adf',side:'e'},
/* bare:1 = 数値・名前を出さず「+」だけ表示 */
/* gain:1 = HPは動かさず数字だけ出す（side は表示位置：orbE=気力 / orbB=守り）。新しい表示位置を足すときは ui に tkPopHTML('位置') を置き、main の validate の許可リストにも足す。pos:1 = +表記 */
blk:{n:'守り',c:'#a9c4de',side:'orbB',gain:1,pos:1,bare:1},
en:{n:'気力',c:'#e6c36a',side:'orbE',gain:1,pos:1}
};
const autoRx=()=>RX_BASE+((B&&B.pw&&B.pw.amp)||0);
function emit(kind,n,o){const k=TKIND[kind];if(!k||!(n>0))return;const now=Date.now(),at=Math.max(now,(B.tqLast||0)+TK_STAG*1000);B.tqLast=at;B.tq=(B.tq||[]).filter(q=>q.at+TK_DUR*1000>now);B.tq.push({kind,n,at});if(k.gain)return;let a=n;if(k.side=='me'){G.hp-=n;flash=1}else a=dealE(n,kind,{pe:0});(B.tl=B.tl||[]).push({kind,n,a,note:(o&&o.note)||''})}
function gainFx(g){const db=B.blk-g.b,de=B.en-g.e;if(db>0)emit('blk',db);if(de>0)emit('en',de)}
function tkLog(){const L=B.tl||[];if(!L.length)return '';const sum=L.filter(x=>TKIND[x.kind].side!='me').reduce((a,x)=>a+x.a,0);return 'ターン終了時：'+L.map(x=>TKIND[x.kind].n+x.n+(x.note?'（'+x.note+'）':'')).join('、')+(sum?'。敵に計'+sum+'ダメージ':'')+'。'}
function tkPopHTML(side){if(!B||!B.tq)return '';const now=Date.now(),L=B.tq.map(q=>({q,d:(q.at-now)/1000})).filter(x=>TKIND[x.q.kind].side==side&&x.d+TK_DUR>0);return L.map((x,j)=>{const k=TKIND[x.q.kind];return `<div class="pop tk${side=='me'?' me':''}${k.gain?' g':''}" style="color:${k.c};animation-delay:${x.d.toFixed(2)}s;--i:${j};--n:${L.length}">${k.bare?'+':`${k.pos?'+':'-'}${x.q.n}<small>${k.n}</small>`}</div>`}).join('')}
function tkD(f){if(!B||!B.tq)return null;const q=B.tq.find(q=>f(TKIND[q.kind]));if(!q)return null;const d=(q.at-Date.now())/1000;return d+.9>0?d:null}
/* 「動きを減らす」設定のときは数字がアニメで消えないので、一定時間後にタイマーで消す */
let _popGen=0;
function popClear(){if(typeof matchMedia!='function'||!matchMedia('(prefers-reduced-motion:reduce)').matches)return;const g=++_popGen;setTimeout(()=>{if(g==_popGen)document.querySelectorAll('.pop').forEach(n=>n.remove())},2500)}
const tkC=f=>tkD(f)!==null?' tkg':'';
const tkS=f=>{const d=tkD(f);return d!==null?`style="animation-delay:${d.toFixed(2)}s"`:''};
(window.__loaded=window.__loaded||[]).push('fx');
