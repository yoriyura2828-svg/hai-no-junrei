const $=s=>document.querySelector(s),rnd=n=>Math.floor(Math.random()*n);
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const H=r=>G.rel.includes(r),owns=H,pool=()=>Object.keys(C).filter(k=>!C[k].u&&!C[k].x&&!C[k].sear&&!C[k].bt&&!C[k].nr&&!C[k].starter);
const hl=t=>B&&B.tier=='k'?`<span class="bl">${t}</span>`:t;
// そのターンに使ったカード（錯乱は数えない）。枚数を数えるレリック・効果は、B.pl を直接見ずにこれを使う
const played=()=>((B&&B.pl)||[]).filter(a=>a!='daze');
const RX_BASE=8,TK_STAG=.55,TK_DUR=1.2;
// 上限値：PLAY・DESC・UI・用語集がすべてここを参照する（数値を変えるときはここだけ）
const POI_MAX=15,VIAL_MAX=5,BXA_MAX=12;
// 抽選の重み（own=出身のテーマ／gen=汎用／oth=他のテーマ）。レリックは gain()、カードは drawCards() が参照する。1個・1枚あたりの重み。
const RLW={own:8,gen:2,oth:1},CARDW={own:6,gen:2,oth:1};
// 灰の底の踏破の印（出身ごとに保存。localStorage が使えない環境では、黙って何もしない）
const DEEP_KEY='hai_pilgrim_deep_clear';
const deepCleared=()=>{try{return JSON.parse(localStorage.getItem(DEEP_KEY))||{}}catch(e){return{}}};
const markDeepClear=o=>{try{const m=deepCleared();m[o]=1;localStorage.setItem(DEEP_KEY,JSON.stringify(m))}catch(e){}};
(window.__loaded=window.__loaded||[]).push('util');
