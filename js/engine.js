let G,B,R=[],view='title',flash='',log='',msg='',rt='',mode='',pb=0,lastView='',LIBS=null;

function tag(c){return c.sear||c.bt||c.tg==='-'?'':(c.tg||'')}
function cr(){const n=rsum('carry')+(B.pw.vow||0);return n?Math.min(.75,.25+.25*n):0}
function pwText(){const t=[];if(B.pw.amp)t.push('自動反応ダメージ+'+B.pw.amp);if(B.pw.pain)t.push('HPを失うたびブロック'+B.pw.pain);if(B.pw.cloak)t.push('消滅するたびブロック'+B.pw.cloak);if(B.pw.vow)t.push('ブロック持ち越し'+Math.round(cr()*100)+'%');if(B.pw.canopy)t.push('保持1枚につきブロック'+B.pw.canopy);if(B.pw.archer)t.push('3枚目で'+B.pw.archer+'枚引く');if(B.pw.bd)t.push('使用不可を引くたびブロック'+B.pw.bd);if(B.pw.bdd)t.push('使用不可を引くたび敵に'+B.pw.bdd+'ダメージ');if(B.pw.atn)t.push('使用不可を'+B.pw.atn+'枚消滅させるごとに筋力+1');return t.length?' ／ <b style="color:var(--gold)">継続：'+t.join('、')+'</b>':''}
// 重み付き・非復元抽選でカードを n 枚選ぶ（報酬・灰の商人・骨の細工師の共通口）。重みは util の CARDW。excl=除外するカードID
function drawCards(n,excl){const w=CARDW,a=pool().filter(k=>!(excl||[]).includes(k)).map(k=>{const t=tag(C[k]);return [k,ORG[G.origin].th.includes(t)?w.own:t===''?w.gen:w.oth]}),o=[];
 while(o.length<n&&a.length){let r=Math.random()*a.reduce((x,y)=>x+y[1],0),i=0;while(i<a.length-1&&r>=a[i][1]){r-=a[i][1];i++}o.push(a[i][0]);a.splice(i,1)}
 return o}
function rewards(){return drawCards(3+rsum('rewardCards'))}
// ── レリックの効果（data_relics の h）──
// フックごとに、{優先度,関数} を優先度順（同じなら定義順）に並べておく。呼ぶときは、持っているレリックだけ。
const RLH=(()=>{const t={};Object.keys(RL).forEach((id,i)=>{const h=RL[id].h;if(!h)return;Object.keys(h).forEach(n=>{const v=h[n],f=typeof v=='function'?v:v.f,o=typeof v=='function'||v.o===undefined?50:v.o;(t[n]=t[n]||[]).push({id,i,o,f})})});
 Object.keys(t).forEach(n=>t[n].sort((a,b)=>a.o-b.o||a.i-b.i));return t})();
const rl=n=>(RLH[n]||[]).filter(x=>H(x.id));
function rhook(n,...a){for(const x of rl(n))x.f(...a)}                                   // 状態を書き換える種類
function rsum(n,...a){return rl(n).reduce((s,x)=>s+(x.f(...a)||0),0)}                   // 数を足す種類
function rmul(n,...a){return rl(n).reduce((s,x)=>{const v=x.f(...a);return s*(v===undefined?1:v)},1)}   // 倍率を掛ける種類
function rany(n,...a){return rl(n).some(x=>x.f(...a))}                                  // どれかが真なら真
function rcat(n,...a){return rl(n).flatMap(x=>x.f(...a)||[])}                           // 配列をつなげる種類
function rown(id,n,...a){const x=(RLH[n]||[]).find(x=>x.id==id);if(x)x.f(...a)}         // そのレリックだけのフック（入手時）
// 敵を倒しうるフック用：1個ごとに、敵のHPを見て、倒したら残りを呼ばずに true を返す（呼び出し側が win() する）。倒していなければ、第2形態の判定をする
function rhookK(n,...a){for(const x of rl(n)){x.f(...a);if(B.e.hp<=0)return true;phase(B.e)}return false}
function cc(id,h){h=Math.min(h,3);const c=C[id];if(view=='battle'&&B&&rany('costFree',id))return 0;return Math.max(0,c.c-(c.cd?h:0)-(c.cpt&&view=='battle'&&B?B.pc:0))+(view=='battle'&&B&&B.cu&&B.cu.includes(id)?1:0)}
function dv(c,h){h=Math.min(h,3);return {...c,dmg:c.dmg&&c.dmg+(c.gr||0)*h,blk:c.blk&&c.blk+(c.dmg?0:(c.gr||0)*h)}}
function opts(i){if(i==14)return[{t:'k',id:G.boss}];if(i==7)return[{t:'m',id:MID[G.boss][rnd(3)]}];if(i==6||i==13)return[{t:'f'},{t:'r'}];
 const p=i<3?['b','b','b','q']:i==4?['e','b','q','r']:i==10?['e','f','b','r']:['b','b','e','f','r','q','q'];
 const easy=['skel','crow','spider'],hard=['ghost','wolf','witch','golem','spider'],o=[],used=[];
 // 同じ階では、同じ敵を並べない（足りなければ重複を許す）
 const pick=a=>{const f=a.filter(k=>!used.includes(k)),b=f.length?f:a,k=b[rnd(b.length)];used.push(k);return k};
 while(o.length<(i==0?2:3)+rsum('mapOpts')){const t=p[rnd(p.length)];o.push(t=='b'?{t,id:pick(i<4?easy:hard)}:t=='e'?{t,id:pick(i<7?EE:EL[G.boss])}:{t})}
 return o}
function newGame(o){if(!o){view='origin';render();return}startRun(o)}
function startRun(o){G={origin:o,boss:['king','dragon','moon'][rnd(3)],hp:75,max:75,i:0,rel:[],deck:[...ORG[o].deck]};G.opt=opts(0);view='map';render()}
function adv(){if(G.wp>0){if(G.deck.some(k=>!C[k].u&&!C[k].x)){pickMode('w');return}G.wp=0}   // 古い砥石：手に入れたあとの最初の画面遷移で、強化の選択に入る
 if(G.deep){G.di++;G.opt=deepOpts(G.di);view='map';render();return}   // 灰の底：階は G.di（0〜6）で数える。G.i は15階のまま動かさない
 G.i++;G.opt=opts(G.i);view='map';render()}
function go(k){const n=G.opt[k];
 if(n.t=='b'||n.t=='e'||n.t=='k'||n.t=='m')startBattle(n.id,n.t);
 else if(n.t=='f')view='fire';
 else if(n.t=='r'){rt='宝箱';msg=gain();view='res'}
 else{G.ev=pickEv();view='ev'}
 render()}
function pickEv(){const ok=(G.deep?EVD:EV).filter(v=>!v.if||v.if()),sp=ok.filter(v=>v.sp),fr=ok.filter(v=>!v.sp&&!(G.seen||[]).includes(v.t)),nm=fr.length?fr:ok.filter(v=>!v.sp),u=sp.length&&(G.sp||0)<2&&Math.random()<.25,a=u?sp:nm,v=a[rnd(a.length)];if(u)G.sp=(G.sp||0)+1;else(G.seen=G.seen||[]).push(v.t);return v}
function ch(k){const o=G.ev.o[k];if(o[2]&&o[2]())return;const r=o[1]();if(typeof r=='function'){r();render();return}msg=r;rt=G.ev.t;view='res';render()}
function give(k){G.rel.push(k);rown(k,'onGain');return `レリック「${RL[k].n}」を得た。${RL[k].d}`}
function gain(){const a=Object.keys(RL).filter(k=>!H(k)&&!RL[k].ev&&!RL[k].dp&&!RL[k].bs);
 if(!a.length){G.hp=Math.min(G.max,G.hp+10);return 'HPが10回復した。'}
 const w=a.map(k=>{const t=RL[k].th;return t?(ORG[G.origin].th.includes(t)?RLW.own:RLW.oth):RLW.gen});
 let r=Math.random()*w.reduce((x,y)=>x+y,0),i=0;while(i<a.length-1&&r>=w[i]){r-=w[i];i++}
 return give(a[i])}

function startBattle(id,t){if(G.deep&&t=='e')(G.dEl=G.dEl||[]).push(id);const d=E[id],L=G.i>=8&&!G.deep&&(t=='b'||t=='e')&&!d.ns?1:0,M=t=='m'?1:0,hp=Math.round((L||M?d.hp*1.3:d.hp)*rmul('bossHp',t));
 B={tier:t,e:{...d,hp,max:hp,blk:0,vuln:0,str:(L?2:M?1:0),poi:0,i:0},draw:shuf([...G.deck,...rcat('deckAdd')]),hand:[],disc:[],ex:[],en:3,blk:0,str:0,vuln:0,over:0,pe:0,pp:0,hv:[],bq:0,pw:{},nx:[]};
 log=d.in||'戦いが始まる。';for(let i=0;i<(d.dz||0);i++)B.disc.push('daze');rhook('battleStart');view='battle';enemyRefresh(B.e);startTurn(1)}
function startTurn(f){B.tn=(B.tn||0)+1;B.td=0;B.exs=B.ex.length;B.pc=0;B.pl=[];B.hf=0;B.blk=Math.floor(B.blk*cr());B.bnt=0;if(B.jq){B.blk+=2*B.jq;B.jq=0}B.th=0;rhook('turnStart',f);
 B.en=3+(B.ek?1:0)-hookSum('energyPenalty',B.e)+rsum('energy',f)+(B.eu||0);B.eu=0;if(B.ek){B.ek=0;emit('en',1)}draw(Math.max(0,5+(B.nd||0)+(B.rd||0)+rsum('drawBonus',f)-hookSum('drawPenalty',B.e)-B.hand.length));B.nd=0;B.rd=0;if(B.bq){for(let k=0;k<B.bq;k++){B.hand.push('sear');B.hv.push(0)}log+=hl(` 熱傷が${B.bq}枚、手札に加わった。`);B.bq=0}if(B.nx.length){B.nx.forEach(x=>{B.hand.push(x);B.hv.push(0)});log+=` 「${B.nx.map(x=>C[x].n).join('」「')}」が手札に加わった。`;B.nx=[]}B.cu=null;hook('onTurnStart',B.e);rhook('turnStartLate')}
function stageFx(e,m){
 if(e.p=='moon'||e.p=='fam'){const w=e.moon;return [w?' w':' f',`<div class="moon ${w?'w':'f'}"><i></i>${w?'欠けの月':'満ちの月'}<small>（あと${2-e.i%2}回の行動）</small></div>`]}
 if(e.fx=='king'){const b=e.p2;return [b?' kb':' ka',`<div class="crown${b?' b':''}"><i></i>${b?'王冠は砕けた':'王冠'}<small>${b?'（真の姿）':`（HPが半分で砕ける。あと${Math.max(0,e.hp-Math.floor(e.max/2))}）`}</small></div>`]}
 if(e.fx=='dragon'||e.fx=='dman'){const br=m.t=='a'&&(m.v>=26||m.rv),z=m.t=='z',tr=!!m.tr,N=e.mv.filter(x=>x.t=='w').length||1,n=br?3:z?0:tr?0:m.t=='w'?Math.round(3*((e.ch||0)+1)/(N+1)):0,c=br?' db':z?' dz':tr?' dz':m.t=='w'?' dc':'';
  const lb=br?'吐息が来る！':z?'力尽きた（隙・脆弱）':tr?'竜の身体が変貌していく…':m.t=='w'?`灰を溜めている（${(e.ch||0)+1}/${N}）`:(e.fx=='dman'?'人の姿で畳みかける':'灰を撒き散らす');
  return [c,`<div class="heat">${[0,1,2].map(i=>`<b class="${i<n?'on':''}"></b>`).join('')}${lb}${e.fx=='dragon'&&m.t=='w'&&!tr?`<small>攻撃カード1枚につき、次のターンに熱傷${e.p2?2:1}枚${B.bq?`（予定 ${B.bq}枚）`:''}</small>`:''}</div>`]}
 return ['','']}
function ashN(){return [...B.draw,...B.disc,...B.hand].filter(x=>x=='ash').length}
// ── 使用不可カード（灰の呪い・罪業など、x:1 のカード）──
function isJunk(id){return !!(C[id]&&C[id].x)}
function hjN(){return B.hand.filter(isJunk).length}
function unN(){return [...B.draw,...B.disc,...B.hand].filter(isJunk).length}
// 使用不可カードを山札／捨て札に加える。own=自分のカードの効果（背負い籠のブロックを即時に得る）。敵が混ぜた分は次のターン開始時に得る。
function gainJunk(z,id,n,own){if(!(n>0))return;const a=Array(n).fill(id);if(z=='draw'){B.draw.push(...a);B.draw=shuf(B.draw)}else if(z=='hand'){B.hand.push(...a);B.hv.push(...a.map(()=>0));noteDraw(n)}else B.disc.push(...a);
 rhook('junkGained',n,own)}
// 使用不可カードを消滅させる。灰の呪いを優先して消す。戻り値＝消滅させた枚数
// ── 消滅の共通口：カードを「消滅」させる処理は、必ずここを通す（main の validate が、ここ以外での直接 push を検出する）──
// ここで使用不可の消滅を数える（B.bn=戦闘中の総数 / B.bnt=このターンの数）ので、贖罪の誓い・贖いの火皿が漏れなく反応する。
// 灰の外套・灰の香炉・敵の消滅反応は、消滅置き場の増加量で数える別方式（afterUse の cl0 / endTurn の B.exs）なので、ここでは触れない。
// 使用後の「自分自身の消滅」（afterUse）だけは例外で、使用中のカードが捨て札側へ行く流れの一部として直接移す。
function exhaust(z,j){const a=B[z];if(!a||j<0||j>=a.length)return null;const id=a.splice(j,1)[0];if(z=='hand')B.hv.splice(j,1);B.ex.push(id);
 if(isJunk(id)){B.bn=(B.bn||0)+1;B.bnt=(B.bnt||0)+1;atoneTick()}
 return id}
function burnJunk(n,zones){let k=0;
 for(const z of zones){while(k<n){const a=B[z];let j=a.indexOf('ash');if(j<0)j=a.findIndex(isJunk);if(j<0)break;exhaust(z,j);k++}}
 return k}
// 贖罪の誓い：消滅させた使用不可カードが一定枚数たまるごとに筋力+1
function atoneTick(){if(!B.pw.atn)return;const t=Math.floor((B.bn||0)/B.pw.atn);if(t>(B.atg||0)){B.str+=t-(B.atg||0);B.atg=t}}
function atk(e,m){return Math.floor((m.v+e.str+hookSum('atkAdd',e))*(B.vuln>0?1.5:1)*hookMul('atkMul',e)*(e.weak>0?.75:1))}
function enemyRefresh(e){hook('refresh',e)}
// ── 第2形態への移行 ──
// 敵データに pm（変貌の手）があれば、HPが半分を切った瞬間に攻撃パターンを「変貌中」の1手に差し替える（予告もすぐ変わる）。
// その手が実行されたあと、endTurn の e.pend で ph に切り替わる。pm が無い敵は従来どおり（旧パターンを1手実行してから ph）。
// pm の中身（数値は全部データ側で調整する。どれも省略可）:
//   blk=敵のブロック / cure=受けた状態異常を払う（脆弱・衰弱・薬品を消し、毒を半分に） / heal=最大HPの割合で回復
//   junk=灰の呪いを捨て札へ / sear=熱傷を次のターンの手札へ / str=筋力
// 変身の文は、ターン終了処理の途中で発動しても敵行動のログに上書きされないよう、B.rxl（行動ログの前置き）にも積む。
// B.late=行動ログの前置きを流し終えたあと（そのあとの発動は、画面のログにだけ出せば足りる）。
function pmText(p){const t=[];if(p.blk)t.push('ブロック'+p.blk);if(p.cure)t.push('状態異常を払う');if(p.heal)t.push('HP回復');if(p.sear)t.push('熱傷'+p.sear+'枚');if(p.junk)t.push('灰の呪い'+p.junk+'枚');if(p.str)t.push('筋力+'+p.str);return t.join('・')}
// 巻き戻しで回復する量。exec=1：行動の最中（履歴に今回の行動前のHPが入っている）／0：予告の表示用
function rwHeal(e,m,exec){const h=e.hist||[],i=exec?h.length-1-m.n:h.length-m.n,t=h.length?h[Math.max(0,i)]:e.hp;return Math.max(0,Math.min(m.cap,t-e.hp,e.max-e.hp))}
function phase(e){if(e.ph&&!e.p2&&e.hp>0&&e.hp<=e.max/2){e.p2=1;if(e.k2)e.k=e.k2;e.str+=e.ps===undefined?3:e.ps;e.pend=1;e.blk=0;flash=1;
 const msg=(e.pl||' 黒き王の王冠が砕けた。王は真の姿を現す。')+(e.dz2?` 錯乱が${e.dz2}枚、捨て札に加わった。`:'');for(let i=0;i<(e.dz2||0);i++)B.disc.push('daze');log+=hl(msg);
 if(e.pm){const t=pmText(e.pm);e.mv=[{...e.pm,t:'w',tr:1,x:'変貌中…'+(t?'（'+t+'）':''),l:msg.trim()}];e.i=0;e.ch=0}
 else if(!B.late)B.rxl=(B.rxl||'')+hl(msg)}}
function draw(n){const h0=B.hand.length;for(let i=0;i<n;i++){if(!B.draw.length){if(!B.disc.length)break;B.draw=shuf(B.disc);B.disc=[]}{const id=B.draw.pop();B.hand.push(id);B.hv.push(0);if(B.pw&&isJunk(id)){if(B.pw.bd)B.blk+=B.pw.bd;if(B.pw.bdd)emit('burden',B.pw.bdd)}}}noteDraw(B.hand.length-h0)}
/* ドロー演出：引いた「枚数」と時刻だけ記録し、描画時に手札の末尾からその枚数ぶんを新規カードとして扱う */
const DQ_MS=800,DR_STAG=.05;
function noteDraw(d){if(!(d>0))return;const now=Date.now();B.dq=(B.dq||[]).filter(q=>q.at+DQ_MS>now);B.dq.push({n:d,at:now})}
function drawMap(){const m=new Map;if(!B||!B.dq)return m;const now=Date.now();let idx=B.hand.length-1;for(let b=B.dq.length-1;b>=0;b--){const q=B.dq[b];for(let j=q.n-1;j>=0&&idx>=0;j--,idx--){const d=(q.at-now)/1000+j*DR_STAG;if(d+.3>0)m.set(idx,{c:' dr',s:`style="animation-delay:${d.toFixed(2)}s"`})}}return m}
function hurtE(raw){const e=B.e;raw=hookPipe('preHit',e,raw);const d0=Math.floor(Math.max(0,raw-hookSum('hitSub',e))*(B.weak>0?.75:1)*(e.vuln>0?1.5:1)*rmul('hitMul')*hookMul('hurtMul',e)),d=hookPipe('capHit',e,d0),a=Math.min(e.blk,d);e.blk-=a;dealE(d-a,'card');if(d>0){flash=1;hook('onHit',e)}}
// 敵のHPを減らす唯一の口。戻り値＝実際にHPから引いた量（時間もつれで保留された分は含まない）。ダメージは必ずここを通す（直接引くと、全ダメージに効く仕組みから漏れる。診断が検出する）。
// kind：'card'（hurtE＝カードの命中）／'rx'（反応カード）／'iso'（同位連結反応）／emit の種類（poison・crucible・brazier・react・thorn・burden…）。
// o.pe===0 のときは、頭上の合計ダメージ表示（B.pe）に足さない（emit は自前の数字を出すため）。
function dealE(n,kind,o){if(!(n>0))return 0;if(kind=='card'||kind=='rx'||kind=='iso')B.td=(B.td||0)+n;const e=B.e,r=hook('onDeal',e,n,kind);if(r!==undefined)n=r;if(!(n>0))return 0;e.hp-=n;if(!(o&&o.pe===0))B.pe+=n;flash=1;return n}
// 使用後の処理（捨て札/消滅への移動 → 消滅に反応する効果 → 敵パッシブの反応）
function afterUse(c,id,x){const e=x.e;
 (c.ex||c.t=='p'||x.wf?B.ex:B.disc).push(id);
 if(x.cl0)B.blk+=x.cl0*(B.ex.length-x.x0);
 hook('afterCard',e,c,x)}
function play(i){const id=B.hand[i],c=C[id],hd=B.hv[i]||0,cst=c?cc(id,hd):0;if(!c||c.x||cst>B.en||B.over)return;const wf=rany('forceExhaust',id);if(id!='daze')B.pc++;B.late=0;(B.pl=B.pl||[]).push(id);if(hook('beforeCard',B.e)=='dead')return lose()
 B.en-=cst;B.hand.splice(i,1);B.hv.splice(i,1);const g0={b:B.blk,e:B.en};
 const e=B.e,x={e,hd,gv:(c.gr||0)*Math.min(hd,3),pn:B.pc-1,x0:B.ex.length,wf,cl0:B.pw.cloak||0,ar0:B.pw.archer||0};
 runFx(PLAY,c,x);afterUse(c,id,x);runFx(PLAY2,c,x);rhook('afterUse');gainFx(g0);
 rhook('afterPlay');log=c.n+'を使った。'+(B.note||'');B.note='';phase(e);
 if(e.hp<=0)return win();if(G.hp<=0)return lose();render()}
function endTurn(){if(B.over)return;B.late=0;B.tq=[];B.tl=[];B.tqLast=0;B.dq=[];B.ek=0;rhook('turnEndStart');hook('preEnd',B.e);const nS=B.hand.filter(x=>x=='sear').length;if(nS){emit('sear',nS*3,{note:nS+'枚'});hook('onSear',B.e,nS);if(G.hp<=0)return lose()}const nL=B.hand.length,nR=B.hand.filter(x=>C[x].ret).length,kp=[],kv=[];B.hand.forEach((x,i)=>{if(C[x].ret){kp.push(x);kv.push((B.hv[i]||0)+1)}else B.disc.push(x)});B.hand=kp;B.hv=kv;const vOld=B.vuln;B.weak=Math.max(0,(B.weak||0)-1);const bk0=B.blk;
 /* 欲深き杯など：消滅を先に済ませる（香炉・火皿・外套が、その消滅も同じように数えるため）。turnEndFirst で行う */
 rhook('turnEndFirst');
 if(B.pw.canopy&&nR)B.blk+=B.pw.canopy*nR;rhook('turnEndBlock',nL,nR);if(B.blk>bk0)emit('blk',B.blk-bk0);rhook('turnEndHurt',nL);if(G.hp<=0)return lose();B.nd=0;rhook('turnEndAfter');
 const e=B.e;e.blk=0;hook('onPlayerTurnEnd',e,nL,nR);if(rhookK('turnEndPre'))return win();
 if(e.poi>0){const pd=e.poi;e.poi=Math.max(0,e.poi-(e.pdc||1));emit('poison',pd,{note:e.poi>0?'残り'+e.poi:'毒が尽きた'});if(e.hp<=0)return win();phase(e)}else hook('onNoPoison',e);
 if(e.pr>0&&e.pb>0){const rd=autoRx();e.pr--;e.pb--;emit('react',rd,{note:'薬品は赤'+e.pr+'・青'+e.pb});if(e.hp<=0)return win();phase(e)}const m=e.mv[e.i%e.mv.length];e.i++;hook('onAdvance',e);if(m.t=='w')e.ch=(e.ch||0)+1;else e.ch=0;
 if(m.t=='a'){let tot=0;for(let h=0;h<(m.h||1);h++){const d=atk(e,m),a=Math.min(B.blk,d);B.blk-=a;G.hp-=d-a;tot+=d-a;if(B.th)emit('thorn',B.th)}
  B.pp+=tot;log=`${e.n}の攻撃。${tot}ダメージを受けた。`;if(m.pv){B.vuln+=m.pv;log+=hl(' 脆弱'+m.pv+'を受けた。')}if(m.rv){e.vuln+=m.rv;log+=hl(' 竜は吐息を吐き尽くし、動きを止めた。')}if(m.ash){gainJunk('disc','ash',m.ash);log+=' 灰の呪いが捨て札に混ざった。'}rhook('afterAttack',e,tot,m);hook('afterAttack',e,tot,m)}
 else if(m.t=='b'){e.blk+=m.v;log=`${e.n}は身を固めた。`}
 else if(m.t=='s'){e.str+=m.v;log=`${e.n}の力が増していく。`}
 else if(m.t=='c'){gainJunk('disc','ash',m.v);log=`${e.n}の呪い。捨て札に灰の呪いが混ざった。`}
 else if(m.t=='k'){e.hp=Math.min(e.max,e.hp+m.v);B.weak=(B.weak||0)+m.w;log=`${e.n}は月の光を吸い上げた。HPを${m.v}回復し、あなたは衰弱${m.w}を受けた。`}
 else if(m.t=='w'){log=m.l||`${e.n}は動かない。`;const n=[];   // 変貌の手（pm）の効果。熱傷は startTurn が「手札に加わった」とログに出す
  if(m.blk){e.blk+=m.blk;n.push(`ブロック${m.blk}を得た。`)}
  if(m.cure){e.vuln=0;e.weak=0;e.poi>>=1;e.pr=0;e.pb=0;n.push('受けた状態異常を振り払った。')}
  if(m.heal){const h=Math.max(0,Math.min(e.max-e.hp,Math.floor(e.max*m.heal)));e.hp+=h;n.push(`HPを${h}回復した。`)}
  if(m.str){e.str+=m.str;n.push('力が増した。')}
  if(m.junk){gainJunk('disc','ash',m.junk);n.push('灰の呪いが捨て札に混ざった。')}
  if(m.sear)B.bq=(B.bq||0)+m.sear;
  if(n.length)log+=hl(' '+n.join(' '))}
 else if(m.t=='z'){log=`${e.n}は力尽きて動けない。`;if(m.gs){e.str+=m.gs;log+=' 灰が体を蝕み、力が増していく。'}}
 else if(m.t=='r'){const h=rwHeal(e,m,1);e.hp+=h;log=`${e.n}は時間を巻き戻した。HPが${h}回復した。`}   // 巻き戻し：m.n回前の行動の直前のHPまで戻る（最大 m.cap）。もつれは消えない
 else if(m.t=='u'){B.weak=(B.weak||0)+m.v;log=`${e.n}の呪詛。衰弱${m.v}を受けた。`}   // 衰弱を与える行動（腐れた従者）
 else{B.vuln+=m.v;log=`${e.n}の呪詛。脆弱${m.v}を受けた。`}
 e.vuln=Math.max(0,e.vuln-1);if(e.weak>0)e.weak--;if(vOld>0)B.vuln--;hook('onTurnEnd',e);if(e.pend){e.mv=e.ph;e.i=0;e.ch=0;e.pend=0}if(B.rxl){log=B.rxl+' '+log;B.rxl=''}B.late=1;{const tl=tkLog();if(tl)log=tl+' '+log}
 if(B.e.hp<=0)return win();if(G.hp<=0)return lose();
 phase(B.e);enemyRefresh(B.e);startTurn();if(B.pw.bdd){phase(B.e);enemyRefresh(B.e)}if(B.e.hp<=0)return win();render()}
// 勝利：倒した瞬間に操作を止め（B.over）、ターン終了時の数字が出終わるまで少し待ってから報酬・勝利画面へ進む。
function win(){if(B.won)return;B.won=1;B.over=1;const e=B.e,now=Date.now(),
 qEnd=(B.tq||[]).filter(q=>TKIND[q.kind]&&!TKIND[q.kind].gain).reduce((m,q)=>Math.max(m,q.at+TK_DUR*1000),0),
 pre=Math.max(600,qEnd-now+250);
 log=`${e.n}は倒れた。`;setTimeout(()=>proceed(B),pre);render()}
function proceed(b){if(!B||B!==b||view!='battle')return;G.hp=Math.max(1,Math.min(G.max,G.hp+winHeal()));
 if(B.tier=='k'){if(G.deep)markDeepClear(G.origin);view='win'}
 else{msg=B.tier=='e'||B.tier=='m'?(G.deep?gainDeep():gain()):'';R=rewards();view='reward'}render()}
function lose(){B.over=1;view=G.deep?'dlose':'lose';render()}
// ── 灰の底（裏面）の進行。データは data_deep。状態：G.deep=降りた／G.di=灰の階（0〜6）／G.fell=灰の底で力尽きた ──
// 階の道を作る。p（敵プール）は、同じ階で重複なしに引く。
function deepOpts(di){const used=[],done=G.dEl||[];return DEEP_MAP[di].n.map(n=>{const o={t:n.t};if(n.g)o.g=n.g;if(n.id)o.id=n.id;else if(n.p){const a=DEEP_POOL[n.p].filter(k=>!used.includes(k)&&!done.includes(k));o.id=a[rnd(a.length)];used.push(o.id)}return o})}
// 「灰に身を沈める」：HPを最大の半分まで回復（すでに超えていれば据え置き）して、入口の画面へ。
function descend(){G.deep=1;G.di=0;G.hp=Math.max(G.hp,Math.ceil(G.max/2));G.gm='';
 // 証文・手記などは、裏用のレリックに変わる（RL の from で結ぶ）
 G.rel=G.rel.map(k=>{const n=Object.keys(RL).find(r=>RL[r].from===k);if(!n)return k;G.gm+=`「${RL[k].n}」が、灰に滲んで「${RL[n].n}」に変わった。`;return n});
 G.gift=BOSS_RELICS[G.boss].slice();view='dgift';render()}
function diveGo(){G.opt=deepOpts(0);view='map';render()}
// 灰の底で力尽きた：「灰に還った」の文 → 「次へ」→ 15階クリアの結末（win 画面。G.fell で表示を切り替える）
function fallEnd(){G.fell=1;view='win';render()}
// ── 灰の底のレリック ──
// 精鋭の報酬：裏限定レリック（dp。変化後の from つきは除く）からランダムに1個。尽きていたらHP10回復。
function gainDeep(){const a=Object.keys(RL).filter(k=>RL[k].dp&&!RL[k].from&&!H(k));if(!a.length){G.hp=Math.min(G.max,G.hp+10);return 'HPが10回復した。'}return give(a[rnd(a.length)])}
// 沈めた時に選ぶ専用レリック
function giftPick(k){if(!G.gift||!G.gift.includes(k))return;G.gm=(G.gm||'')+give(k);G.gift=null;view='dive';render()}
function take(id){if(id){G.deck.push(id);for(let k=0;k<(G.mc||0);k++)G.deck.push('ash')}else if(!G.mc)rhook('skipCard');G.mc=0;adv()}
function rest(){G.hp=Math.min(G.max,G.hp+restAmt());adv()}
function pickMode(m,b){mode=m;pb=b?1:0;view='pick';render()}
function backFire(){view='fire';render()}
// カード選択の共通口。mode：u=強化 w=強化（古い砥石・最大2枚） c=複製（写し身の鏡） t=変換（骨の細工師） g=手放す（墓所の残火） p=捨てる（篝火）
// デッキ5枚以下の下限が効くのは、減らすモード（g/p）だけ。
function pk(i){const id=G.deck[i];if(!id)return;
 if((mode=='g'||mode=='p')&&G.deck.length<=5)return;
 if((mode=='u'||mode=='w')&&(C[id].u||C[id].x))return;
 if((mode=='c'||mode=='t')&&C[id].x)return;
 if(mode=='u'){G.deck[i]+='+';adv()}
 else if(mode=='w'){G.deck[i]+='+';G.wp--;if(G.wp>0&&G.deck.some(k=>!C[k].u&&!C[k].x)){render();return}G.wp=0;adv()}
 else if(mode=='c'){G.deck.push(id);adv()}
 else if(mode=='t')transform(i)
 else if(mode=='g'){G.deck.splice(i,1);G.gp--;if(G.gp>0&&G.deck.length>5){render();return}endGrave()}
 else{G.deck.splice(i,1);adv()}}
// G.gk：手放す選択の種類。空＝墓所の残火（最大2枚・灰の呪い1枚）／tomb＝墓標（最大2枚・最大HP+8）／bal＝天秤（ちょうど2枚・レリック）／bal1＝天秤（1枚・HP15回復）
function endGrave(){const k=G.gk;G.gp=0;G.gk='';
 if(k=='tomb'){G.max+=8;G.hp+=8;msg='墓標を立てた。最大HPが8増えた。';rt=G.ev.t;view='res';render();return}
 if(k=='bal'){msg='天秤が、静かに傾いた。'+(G.deep?gainDeep():gain());rt=G.ev.t;view='res';render();return}
 if(k=='bal1'){G.hp=Math.min(G.max,G.hp+15);msg='皿が軽くなった。HPが15回復した。';rt=G.ev.t;view='res';render();return}
 G.deck.push('ash');adv()}
function endWhet(){G.wp=0;adv()}
// 骨の細工師：変換先は選べない。報酬と同じ重みで1枚（元のカードは除く）。強化は引き継がない。
function transform(i){const old=G.deck[i],k=drawCards(1,[old.replace(/\+$/,'')])[0];if(!k){adv();return}
 G.deck[i]=k;msg=`「${C[old].n}」は「${C[k].n}」に作り替えられた。`;rt='骨の細工師';view='res';render()}
// 朽ちた書庫：①他流派（出身のテーマ以外）から3つ提示 → ②選んだ流派のランダムな3枚（均等抽選）から2枚を得る
function libOpen(){const o=ORG[G.origin].th;LIBS={ths:shuf(Object.keys(THEME).filter(t=>t!=='-'&&!o.includes(t))).slice(0,3),th:'',cards:[],sel:[]};view='lib';render()}
function libTheme(t){if(!LIBS||LIBS.th)return;LIBS.th=t;LIBS.cards=shuf(pool().filter(k=>tag(C[k])===t)).slice(0,3);LIBS.sel=[];render()}
function libTog(k){if(!LIBS)return;const s=LIBS.sel,i=s.indexOf(k);if(i>=0)s.splice(i,1);else if(s.length<2)s.push(k);render()}
function libTake(){if(!LIBS||LIBS.sel.length!=2)return;LIBS.sel.forEach(k=>G.deck.push(k));msg=`「${LIBS.sel.map(k=>C[k].n).join('」「')}」がデッキに加わった。`;rt='朽ちた書庫';LIBS=null;view='res';render()}

function winHeal(){return 6*rmul('winMul')+rsum('winHeal')}
function restAmt(){return Math.ceil(G.max*.3)}
(window.__loaded=window.__loaded||[]).push('engine');
