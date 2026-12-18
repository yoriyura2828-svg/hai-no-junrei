// 観測のマーク：いま使うと観測に触れるカード（戦闘中のみ）。説明は敵の eo から作る
const eyeMark=id=>view=='battle'&&B&&B.e&&B.e.eo&&!B.over&&eyeHit(id,0);
const eyeTip=()=>{const o=B.e.eo;return `観測：${o.prev?'このターンと前のターンに':'このターンに'}使ったカードと同名。使うと、${o.half?'与えるダメージが半分になり、':''}${o.chip}ダメージを受ける（ブロック無視）。`};
function cardHTML(id,oc,dis,hd,xa){hd=hd||0;const c=dv(C[id],hd);c.c=cc(id,hd);
 return `<button class="card ${c.t}${c.u?' up':''}${xa?xa.c:''}" ${xa?xa.s:''} ${dis?'disabled':`onclick="${oc}"`}><span class="co">${c.c}</span>${eyeMark(id)?`<span class="eye" data-tip="t:${eyeTip()}"></span>`:''}<div class="n">${c.n}</div><div class="d">${desc(c)}</div><div class="ty">${{a:'攻撃',s:'技',p:'力'}[c.t]}${tag(c)?'・'+((THEMEG[tag(c)]||{}).s||''):''}</div>${hd?`<span class="hb${hd>=3?' max':''}" data-tip="t:保持${Math.min(hd,3)}ターン${hd>=3?'（最大）':''}"><small>保持</small>${Math.min(hd,3)}</span>`:''}</button>`}

let info='',gl=0,glAll=0,infoView='';
function nowTerms(){const f=new Set(),e=B.e;
 B.hand.forEach(id=>{const c=C[id];if(!c)return;termsOf(c).forEach(g=>f.add(g))});
 if(e.poi>0)f.add('poi');if(e.vuln>0||B.vuln>0)f.add('vuln');if(e.weak>0||B.weak>0)f.add('weak');
 if(e.pr>0||e.pb>0){f.add('vial');f.add('rx')}
 if(e.str>0||B.str>0)f.add('str');if(e.eo)f.add('eye');if(e.tw>0)f.add('tangle');{const all=[...B.hand,...B.draw,...B.disc];if(all.some(id=>C[id]&&C[id].x))f.add('junk');if(all.includes('karma'))f.add('karma')}if(B.pw&&B.pw.amp)f.add('rx');
 return Object.keys(GLOSS).filter(k=>f.has(k))}
const GD=()=>view=='origin'?THEMEG:GLOSS;
function showInfo(k){if(_mouse)return;info=info==k?'':k;render()}
function togAll(){glAll=!glAll;info='';render()}
function togGl(){if(_mouse){if(view=='battle'){glAll=!glAll;tipRefresh()}return}gl=!gl;if(!gl&&info.startsWith('g:'))info='';render()}
function infoHTML(){let t='';if(info.startsWith('r:')&&RL[info.slice(2)]){const r=RL[info.slice(2)];t=`<b>${r.n}</b>${r.d}`}else if(info.startsWith('g:')&&GD()[info.slice(2)]){const g=GD()[info.slice(2)];t=`<b>${g.n}</b>${g.d}`}
 if(!gl&&!t)return '';
 const bt=view=='battle'&&B,ks=view=='origin'?Object.keys(THEMEG):bt&&!glAll?nowTerms():Object.keys(GLOSS);
 return `<div class="infow"><div class="infop">${gl?`<div class="chips">${ks.map(k=>`<button class="${info=='g:'+k?'on':''}" onclick="showInfo('g:${k}')">${GD()[k].n}</button>`).join('')}${bt?`<button onclick="togAll()">${glAll?'絞り込み':'すべて'}</button>`:''}</div>`:''}${t?`<div>${t}</div>`:gl?(ks.length?'<div>知りたい用語をタップ。</div>':'<div>今の場面に出てくる用語はありません。</div>'):''}</div></div>`}
function hud(){return `<div class="top"><span>${ORG[G.origin].n} ─ ${G.deep?'灰の底':E[G.boss].n}</span><span>HP <b>${G.hp}/${G.max}</b></span><span class="dk" data-tip="p:deck" data-ptap onclick="tipTap('p:deck')">デッキ <b>${G.deck.length}</b></span></div>
<div class="path">${G.deep?Array.from({length:DEEP_MAP.length},(_,i)=>`<i class="${i<G.di?'done':i==G.di?'cur':''}">${i==DEEP_MAP.length-1?'眼':'灰'+(i+1)}</i>`).join(''):Array.from({length:15},(_,i)=>`<i class="${i<G.i?'done':i==G.i?'cur':''}">${i==14?E[G.boss].k:i==7?'将':i+1}</i>`).join('')}</div>
${G.rel.length||view=='battle'?`<div class="rel">${G.rel.map(r=>`<button class="${info=='r:'+r?'on':''}${tkC(k=>k.relic==r)}" ${tkS(k=>k.relic==r)} data-tip="r:${r}" onclick="showInfo('r:${r}')">${RL[r].n}</button>`).join('')}${view=='battle'?`<button class="gl${gl?' on':''}" data-tip="gl" onclick="togGl()">？</button>`:''}</div>`:''}${infoHTML()}`}
function render(){let h='';if(infoView!==view){info='';gl=0;glAll=0;_sheet='';infoView=view}
 if(view=='title')h=`<h1>灰の巡礼</h1><p class="sub c">黒き王の塔は、いまも灰を降らせている。<br>道を選び、カードを研ぎ、十五の階を登れ。</p>
 <p class="sub c" style="font-size:.85rem">カードをタップして使用。エナジーは毎ターン3。敵の頭上の予告を読んで、攻めと守りを選ぶ。</p>
 <div class="row"><button class="btn red" onclick="newGame()">巡礼をはじめる</button></div>`;
 else if(view=='origin')h=`<h2>何者として塔に登る？</h2><div class="row" style="align-items:stretch">${Object.keys(ORG).map(k=>`<button class="node" onclick="newGame('${k}')"><b>${ORG[k].g}</b><span style="color:var(--bone);font-weight:600">${ORG[k].n}${deepCleared()[k]?` <small style="color:${ORG[k].mk.c}" title="${ORG[k].mk.n}（灰の底を踏破）">${ORG[k].mk.s}</small>`:''}</span><span>${ORG[k].d}</span></button>`).join('')}</div><div class="row"><button class="btn" data-tip="gl" onclick="togGl()">？</button></div>${infoHTML()}`;
 else if(view=='map')h=hud()+`<h2>${G.deep?DEEP_T[G.di]:G.i==14?'玉座の間':G.i==7?'鐘の鳴る聖堂':'道が分かれている'}</h2><div class="row">${G.opt.map((n,k)=>`<button class="node ${n.t}" onclick="go(${k})"><b>${n.g||GL[n.t]}</b><span>${n.id?E[n.id].n:LB[n.t]}</span></button>`).join('')}</div>`;
 else if(view=='battle'){const e=B.e,m=e.mv[e.i%e.mv.length],ib=m.tr?'変':({a:'攻',b:'防',s:'強',v:'呪',c:'穢',w:'溜',z:'隙',k:'吸',u:'衰',r:'巻'}[m.t]||'？');
  const it=m.t=='a'?`${atk(e,m)}${m.h?' × '+m.h:''}${m.pv?' ＋ 脆弱'+m.pv:''}${m.big&&e.p2?'　＜完全に防ぐと、もつれが全て解ける＞':''}`:m.t=='b'?`ブロック ${m.v}`:m.t=='s'?`筋力 +${m.v}`:m.t=='c'?`灰の呪い ×${m.v}`:m.t=='k'?`HP ${m.v}回復 ＋ 衰弱 ${m.w}`:m.t=='w'?(m.x||'動かない'):m.t=='z'?'隙だらけ':m.t=='u'?`衰弱 ${m.v}`:m.t=='r'?`巻き戻し（HP ${rwHeal(e,m,0)}回復／最大${m.cap}）`:`脆弱 ${m.v}`;
  const tg=[['blk',e.blk&&`ブロック ${e.blk}`],['vuln',e.vuln&&`脆弱 ${e.vuln}`],['weak',e.weak&&`衰弱 ${e.weak}`],
   ['poi',e.poi&&`毒 ${e.poi}${e.poi>=POI_MAX?'（上限）':''}${e.pdc>1?`（毎ターン-${e.pdc}）`:''}`],
   ['react',e.pr>0&&e.pb>0&&`ターン終了時に反応：${autoRx()}ダメージ`],['tangle',e.tw>0&&`時間もつれ ${e.tw}（実質HP ${Math.max(0,e.hp-e.tw)}）`],['tangle',e.tw>0&&`解放：${tangleIn(e)==1?'今ターン終了時':'あと'+tangleIn(e)+'ターン'}に半分（${Math.ceil(e.tw/2)}）`],['daze',e.dz>0&&(B.eyeOff?'観測 解除中（このターン）':`錯乱 ${B.dzn||0}/${dzNeed()}`)],['str',e.str&&`筋力 ${e.str}`]]
   .filter(x=>x[1]).map(([k,t])=>statSpan(k,t)).join('');
  const mt=[['vuln',B.vuln&&`脆弱 ${B.vuln}`],['weak',B.weak&&`衰弱 ${B.weak}`],['str',B.str&&`筋力 ${B.str}`]]
   .filter(x=>x[1]).map(([k,t])=>statSpan(k,t,1)).join(' ／ ');
  h=hud()+`<div class="stage${stageFx(e,m)[0]}"><div class="emblem ${B.tier}${flash?' hit':''}">${e.k}${e.pr>0||e.pb>0?`<div class="pvs">${e.pr>0?`<div class="pv r${e.pr>=VIAL_MAX?' max':''}${tkC(k=>k.pv)}" ${tkS(k=>k.pv)} data-tip="t:赤の薬品 ${e.pr}${e.pr>=VIAL_MAX?'（上限）':''}">${e.pr}</div>`:''}${e.pb>0?`<div class="pv b${e.pb>=VIAL_MAX?' max':''}${tkC(k=>k.pv)}" ${tkS(k=>k.pv)} data-tip="t:青の薬品 ${e.pb}${e.pb>=VIAL_MAX?'（上限）':''}">${e.pb}</div>`:''}</div>`:''}${B.pe?`<div class="pop">-${B.pe}</div>`:''}${tkPopHTML('e')}</div><div class="ename">${e.n}</div>
  <div class="bar"><div style="width:${Math.max(0,e.hp/e.max*100)}%"></div><em>${Math.max(0,e.hp)} / ${e.max}</em></div>
  ${stageFx(e,m)[1]}${e.ocn?`<div class="oc">${e.ocn}${Array.from({length:e.ocm},(_,i)=>`<b class="${i<e.oc?'on':''}"></b>`).join('')}</div><div class="pd">${e.ocd.replace('{n}',e.ocm)}</div>`:''}<div class="intent"><span class="ib">${ib}</span>${it}${e.p=='bell'&&(e.i+1)%3==0?'（鐘が鳴る）':''}</div><div class="tags">${tg}</div>${e.eo?`<div class="pd">観測中：${eyeList().map(b=>C[b].n).join('・')||'なし'}</div>`:''}${e.pd?`<div class="pd">${e.pd}</div>`:''}</div>
  <div class="log">${log}</div>
  <div class="pl"><div class="orb">${B.en}<small>気力</small>${tkPopHTML('orbE')}</div><div class="orb" style="border-color:var(--ash)">${B.blk}<small>守り</small>${tkPopHTML('orbB')}</div><div style="min-width:130px;position:relative"><div class="bar me"><div style="width:${Math.max(0,G.hp/G.max*100)}%"></div><em>${Math.max(0,G.hp)} / ${G.max}</em></div><div style="font-size:.8rem;color:var(--ash);text-align:center">${mt}</div>${B.pp?`<div class="pop me">-${B.pp}</div>`:''}${tkPopHTML('me')}</div><button class="btn red" style="padding:8px 14px" onclick="endTurn()">ターン終了</button></div>
  <div class="hand">${(dm=>B.hand.map((id,i)=>cardHTML(id,`play(${i})`,cc(id,B.hv[i]||0)>B.en||B.over,B.hv[i]||0,dm.get(i))).join(''))(drawMap())}</div>
  
  <div class="piles"><span data-tip="p:draw" data-ptap onclick="tipTap('p:draw')">山札 ${B.draw.length}</span> ／ <span data-tip="p:disc" data-ptap onclick="tipTap('p:disc')">捨て札 ${B.disc.length}</span> ／ <span data-tip="p:ex" data-ptap onclick="tipTap('p:ex')">消滅 ${B.ex.length}</span>${pwText()}${(()=>{const n=B.hand.filter(x=>x=='sear').length;return n?` ／ <b style="color:var(--blood)">終了時、熱傷で${n*3}ダメージ</b>`:''})()}</div>`;flash='';B.pe=0;B.pp=0}
 else if(view=='reward')h=hud()+`<h2>勝利。力を一つ授かる</h2>${msg?`<p class="sub c">${msg}</p>`:''}<div class="grid">${R.map(id=>cardHTML(id,`take('${id}')`)).join('')}</div><div class="row"><button class="btn" onclick="take()">何も取らない</button></div>`;
 else if(view=='fire')h=hud()+`<h2>篝火</h2><p class="sub c">灰の中で小さな火が揺れている。ひとつだけ選べる。</p><div class="row"><button class="btn" onclick="rest()">休む（HP ${restAmt()}回復）</button><button class="btn" onclick="pickMode('u',1)" ${G.deck.some(k=>!C[k].u&&!C[k].x)?'':'disabled'}>鍛える（カードを強化）</button><button class="btn" onclick="pickMode('p',1)" ${G.deck.length<=5?'disabled':''}>炎にくべる（カードを捨てる）</button></div>`;
 else if(view=='pick'){const PT={u:'どのカードを鍛える？',w:`どのカードを鍛える？（あと${G.wp}枚まで）`,c:'どのカードを複製する？',t:'どのカードを作り替える？',g:G.gk=='bal'||G.gk=='bal1'?`どのカードを手放す？（あと${G.gp}枚）`:`どのカードを手放す？（あと${G.gp}枚まで）`,p:'どのカードを捨てる？'},up=mode=='u'||mode=='w',cp=mode=='c'||mode=='t';
  h=hud()+`<h2>${PT[mode]||PT.p}</h2><div class="grid">${G.deck.map((id,i)=>(up&&(C[id].u||C[id].x))||(cp&&C[id].x)?'':cardHTML(id,`pk(${i})`)).join('')}</div>${pb?`<div class="row"><button class="btn" onclick="backFire()">戻る</button></div>`:''}${mode=='g'&&G.gp==1&&(!G.gk||G.gk=='tomb')?`<div class="row"><button class="btn" onclick="endGrave()">ここで終える</button></div>`:''}${mode=='w'&&G.wp==1?`<div class="row"><button class="btn" onclick="endWhet()">ここで終える</button></div>`:''}`}
 else if(view=='lib'&&LIBS){
  if(!LIBS.th)h=hud()+`<h2>どの流派の書を読む？</h2><p class="sub c">3つの流派のうち、ひとつを選ぶ。その流派のカード3枚から、2枚を得る。</p><div class="row" style="align-items:stretch">${LIBS.ths.map(t=>`<button class="node" onclick="libTheme('${t}')"><b>${[...THEMEG[t].s][0]}</b><span style="color:var(--bone);font-weight:600">${THEMEG[t].n}</span><span>${THEMEG[t].d}</span></button>`).join('')}</div>`;
  else h=hud()+`<h2>どの2枚を持ち帰る？（${LIBS.sel.length}/2）</h2><p class="sub c">${THEMEG[LIBS.th].n}の書。</p><div class="grid">${LIBS.cards.map(k=>cardHTML(k,`libTog('${k}')`,0,0,LIBS.sel.includes(k)?{c:' sel',s:''}:null)).join('')}</div><div class="row"><button class="btn red" onclick="libTake()" ${LIBS.sel.length==2?'':'disabled'}>この2枚を得る</button></div>`}
 else if(view=='ev')h=hud()+`<h2>${G.ev.t}</h2><p class="sub c">${G.ev.x}</p><div class="row" style="flex-direction:column;align-items:center">${G.ev.o.map((o,k)=>{if(o[3]&&!o[3]())return '';const off=o[2]&&o[2]();return `<button class="btn" ${off?'disabled':`onclick="ch(${k})"`}>${o[0]}${off?'（今は選べない）':''}</button>`}).join('')}</div>`;
 else if(view=='res')h=hud()+`<h2>${rt}</h2><p class="sub c">${msg}</p><div class="row"><button class="btn" onclick="adv()">先へ進む</button></div>`;
 else if(view=='win'){const st=`デッキ ${G.deck.length}枚、レリック ${G.rel.length}個、残りHP ${G.hp}。`,rc=`<button class="btn red" onclick="newGame()">もう一度巡礼する</button>`;
  if(G.fell)h=`<h1>灰</h1><h2>${E[G.boss].n}は倒れた</h2><p class="sub c">${ED[G.boss]}${ORG[G.origin].e}${st}</p><p class="sub c" style="font-size:.8rem">${DEEP_TXT.fell}</p><div class="row">${rc}</div>`;
  else if(G.deep)h=`<h1>灰</h1><h2>${E.deepboss.n}は倒れた</h2><p class="sub c">${DEEP_TXT.clear}${ORG[G.origin].e}${st}</p><div class="row">${rc}</div>`;
  else h=`<h1>灰</h1><h2>${E[G.boss].n}は倒れた</h2><p class="sub c">${ED[G.boss]}${ORG[G.origin].e}${st}</p><p class="sub c">${DEEP_CALL[G.boss]}</p><div class="row"><button class="btn red" onclick="descend()">${DEEP_TXT.dive}</button><button class="btn" onclick="newGame()">${DEEP_TXT.stay}</button></div>`}
 else if(view=='dgift')h=`<h1>灰の底</h1><p class="sub c">${DEEP_TXT.gift(E[G.boss].n)}</p><div class="row" style="align-items:stretch">${G.gift.map(k=>`<button class="node" onclick="giftPick('${k}')"><b style="font-size:1.35rem">${RL[k].n}</b><span style="color:var(--bone)">${RL[k].d}</span></button>`).join('')}</div>`;
 else if(view=='dive')h=`<h1>灰の底</h1><p class="sub c">${DEEP_TXT.arrive}</p>${G.gm?`<p class="sub c" style="font-size:.85rem">${G.gm}</p>`:''}<div class="row"><button class="btn red" onclick="diveGo()">先へ進む</button></div>`;
 else if(view=='dlose')h=`<h1>灰</h1><p class="sub c">${DEEP_TXT.fall(ORG[G.origin].n)}</p><div class="row"><button class="btn" onclick="fallEnd()">次へ</button></div>`;
 else h=`<h1>終</h1><h2>巡礼者は灰に還った</h2><p class="sub c">到達：${G.i+1}階</p><div class="row"><button class="btn red" onclick="newGame()">もう一度挑む</button></div>`;
 document.body.classList.toggle('deep',!!(G&&G.deep&&!G.fell&&view!='title'&&view!='origin'));
 const _o=$('.hand'),_sl=_o?_o.scrollLeft:0,_sy=window.scrollY,_nv=view!==lastView;lastView=view;$('#app').innerHTML=h;const _n=$('.hand');if(_n&&!_nv)_n.scrollLeft=_sl;window.scrollTo(0,_nv?0:_sy);popClear();tipRefresh()}
// ── ホバー表示（PC：カーソルを乗せると出て、離すと消える）／タップ表示（スマホ）──
// 表示したい要素には data-tip="種類:値" を付けるだけ。画面を作り直しても、カーソルの下の要素から自動で復元する。
//   r:レリック  g:用語  t:ただの文字  gl:今の場面の用語一覧  p:draw/disc/ex/deck(カードの一覧)
// スマホ：r/g は従来のタップ式パネル、p は画面下のシート（外をタップで閉じる）。
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PILE_N={draw:'山札',disc:'捨て札',ex:'消滅',deck:'デッキ'};
// 状態表示の1個分。key は「何の状態か」を表す識別子で、文言ではなくこのキーで結ぶ。
//   ・ツールチップ：STAT_G で用語集のIDに変換する（ブロックのように用語集に無いものは付けない）
//   ・ターン終了時の光る演出：fx.html の TKIND.stat と同じキーで一致を取る（own=1 は自分側の表示なので演出なし）
// 新しい状態を表示するとき：render() の配列に ['キー', '文言'] を足し、用語集があれば STAT_G にも1行足す。
const STAT_G={vuln:'vuln',weak:'weak',poi:'poi',str:'str',react:'rx',tangle:'tangle',daze:'daze'};
// 時間もつれの次の自然解放までのターン数（今ターンを含む）。解放は、敵の行動数 e.i が3の倍数になったターンの終わり（rules の tangle.onTurnEnd）。変貌の手番（e.pend）のあいだは行動数が数え直されるので4
const tangleIn=e=>e.pend?4:3-e.i%3;
function statSpan(key,txt,own){const g=STAT_G[key],tip=g?` data-tip="g:${g}" onclick="showInfo('g:${g}')"`:'';
 return own?`<span${tip}>${txt}</span>`:`<span class="${tkC(k=>k.stat===key)}" ${tkS(k=>k.stat===key)}${tip}>${txt}</span>`}
function pileHTML(k){
 const src=k=='deck'?(G&&G.deck):(B&&{draw:B.draw,disc:B.disc,ex:B.ex}[k]);
 if(!src)return null;
 const m={};src.forEach(id=>{if(C[id])m[id]=(m[id]||0)+1});
 const ty={a:0,s:1,p:2},ids=Object.keys(m).sort((x,y)=>(ty[C[x].t]-ty[C[y].t])||(C[x].c-C[y].c)||C[x].n.localeCompare(C[y].n,'ja'));
 return {h:`<div class="tp-h">${PILE_N[k]} ${src.length}枚${k=='draw'?'（順番は非公開）':''}${_sheet?'　外をタップで閉じる':''}</div>`+(ids.length?`<div class="tp-l">${ids.map(id=>{const c=C[id];return `<div class="tp-r ${c.t}"><i>${c.x||c.sear?'–':c.c}</i>${c.n}<em>×${m[id]}</em></div>`}).join('')}</div>`:'<div>なし</div>'),w:ids.length>9}}
function tipHTML(k){
 const i=k.indexOf(':'),p=i<0?k:k.slice(0,i),v=i<0?'':k.slice(i+1);
 if(p=='r'&&RL[v])return {h:`<b>${RL[v].n}</b>${RL[v].d}`};
 if(p=='g'&&GD()[v])return {h:`<b>${GD()[v].n}</b>${GD()[v].d}`};
 if(p=='t')return {h:esc(v)};
  if(p=='p'&&PILE_N[v])return pileHTML(v);
 if(p=='gl'){
  const bt=view=='battle'&&B,ks=view=='origin'?Object.keys(THEMEG):bt&&!glAll?nowTerms():Object.keys(GLOSS);
  const hd=bt?(glAll?'すべての用語（クリックで絞り込み）':'今の場面の用語（クリックで全用語）'):'';
  if(!ks.length)return {h:(hd?`<div class="tp-h">${hd}</div>`:'')+'今の場面に出てくる用語はありません。'};
  return {h:(hd?`<div class="tp-h">${hd}</div>`:'')+`<div class="tp-g">${ks.map(x=>`<div><b>${GD()[x].n}</b>${GD()[x].d}</div>`).join('')}</div>`,w:ks.length>2}}
 return null}
let _mx=-1,_my=-1,_mouse=false,_tk='',_sheet='';
const $tip=document.createElement('div');$tip.id='tip';document.body.appendChild($tip);
function tipPos(){
 if(_sheet){$tip.style.left=$tip.style.top='';return}
 const w=$tip.offsetWidth,h=$tip.offsetHeight,vw=innerWidth,vh=innerHeight;
 let x=_mx+16,y=_my+18;if(x+w>vw-8)x=_mx-w-14;if(y+h>vh-8)y=_my-h-14;
 $tip.style.left=Math.max(8,x)+'px';$tip.style.top=Math.max(8,y)+'px'}
function tipHide(){_tk='';$tip.className=''}
function tipSet(k){const q=tipHTML(k);if(!q){tipHide();return}
 $tip.innerHTML=q.h;$tip.className='on'+(q.w?' wide':'')+(_sheet?' sheet':'');_tk=k;tipPos()}
function tipRefresh(){
 if(_sheet){tipSet(_sheet);return}
 if(!_mouse||_mx<0){tipHide();return}
 const el=document.elementFromPoint(_mx,_my),t=el&&el.closest('[data-tip]');
 t?tipSet(t.dataset.tip):tipHide()}
function tipTap(k){if(_mouse)return;_sheet=_sheet==k?'':k;tipRefresh()}
document.addEventListener('pointermove',e=>{
 if(e.pointerType!='mouse')return;_mouse=true;_mx=e.clientX;_my=e.clientY;if(_sheet)return;
 const el=document.elementFromPoint(_mx,_my),t=el&&el.closest('[data-tip]');
 if(!t){if(_tk)tipHide();return}
 if(t.dataset.tip!=_tk)tipSet(t.dataset.tip);else tipPos()},{passive:true});
// 説明パネル（.infop）：タッチ操作のとき、パネル・それを開くボタン以外をタップしたら閉じる。
// render() は呼ばず、パネルだけ取り除く（pointerdown で画面を作り直すと、同じタップの click が消えてカードが使えなくなるため）。
// 開くボタン（レリック・状態表示・「？」）は、自分の onclick が開閉するのでここでは触らない。
const KEEP_INFO='.infop,.rel button,[data-tip][onclick]';
function closeInfo(t){
 if(!(info||gl))return;
 if(t&&t.closest&&t.closest(KEEP_INFO))return;
 info='';gl=0;
 document.querySelectorAll('.infow').forEach(n=>n.remove());
 document.querySelectorAll('.rel button.on,.btn.on').forEach(n=>n.classList.remove('on'))}
document.addEventListener('pointerdown',e=>{
 _mouse=e.pointerType=='mouse';
 if(_mouse){_mx=e.clientX;_my=e.clientY}
 else{_mx=-1;if(_sheet){if(!e.target.closest('#tip,[data-ptap]'))_sheet=''}else closeInfo(e.target)}
 tipRefresh()},true);
document.addEventListener('pointerout',e=>{if(e.pointerType=='mouse'&&!e.relatedTarget){_mx=-1;tipRefresh()}});
document.addEventListener('keydown',()=>{_mouse=false;_mx=-1;tipRefresh()},true);
addEventListener('scroll',()=>{if(_mouse)tipRefresh()},{passive:true,capture:true});
(window.__loaded=window.__loaded||[]).push('ui');
