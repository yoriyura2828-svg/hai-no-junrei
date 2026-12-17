// ── カード説明文の部品（配列の並び順＝説明文の並び順）──
// [条件, 文章を作る関数]。条件は、カードのキー名（その値が真なら表示）か、カードを受け取る関数。
// 3番目（省略可）＝用語。
//   この行が説明に出たとき、戦闘中の「？」に出す用語集のID。文字列／配列／カードを受け取って配列を返す関数。
//   （昔は glossary の GKEY が、カードのキー→用語を別に持っていた。今は説明文の行に付けるので、効果を足すとき一緒に書ける）
const DESC=[
 ['dmg',c=>c.dmg+'ダメージ'+(c.hits?'×'+c.hits:'')],
 ['bdmg',()=>'現在のブロックと同量のダメージ'],
 ['bdbl',()=>'ブロックを2倍にする'],
 ['blk',c=>'ブロック'+c.blk],
 ['unob',()=>`使うと錯乱が1つ溜まる（累計${dzNeed()}つで、観測を全て解除する。いま${(B&&B.dzn)||0}/${dzNeed()}）`,'daze'],
 ['poi',c=>'毒'+c.poi,'poi'],
 ['vuln',c=>'脆弱'+c.vuln,'vuln'],
 ['weak',c=>'衰弱'+c.weak,'weak'],
 ['pr',c=>`赤の薬品${c.pr}を与える`,'vial'],
 ['pb',c=>`青の薬品${c.pb}を与える`,'vial'],
 ['rx',c=>`敵の薬品を全て消費し、1個につき${c.rx}ダメージ（効果ダメージ）`,'rx'],
 ['brew',c=>`山札に「投擲瓶${c.u?'+':''}」と「霧薬${c.u?'+':''}」を1枚ずつ加えてシャッフルする`,'vial'],
 ['rxr',c=>`赤の薬品を全て消費し、1個につき衰弱${c.rxr}`,['weak','rx']],
 ['rxb',c=>`青の薬品を全て消費し、1個につきブロック${c.rxb}`,'rx'],
 ['bal',c=>`薬品の少ない方の色を+${c.bal}する（同数なら両方+1）`,'vial'],
 ['dist',c=>c.dist>1?'敵の毒の数だけHPを回復する（毒は減らない）':'敵の毒の半分を消費し、消費した数だけHPを回復する','poi'],
 ['smoke',c=>`敵の毒を最大3消費し、1消費につきブロック${c.smoke}`,'poi'],
 ['poix',c=>`敵がすでに毒状態なら、さらに毒+${c.poix}`,'poi'],
 ['harv',c=>`敵の毒の半分を消費し、消費した数×${c.harv}ダメージ`,'poi'],
 ['iso',c=>`薬品を全消費。赤青が同数なら1個${c.iso}、違えば1個${c.iso>>1}ダメージ`,'rx'],
 ['mix',c=>`ランダムな色の薬品を${c.mix}、もう片方を1与える`,'vial'],
 ['amp',c=>`戦闘中ずっと、ターン終了時の自動反応のダメージ+${c.amp}`,'rx'],
 ['pain',c=>`戦闘中ずっと、カードの効果でHPを失うたびブロック${c.pain}`],
 ['dl',()=>'HPが最大の半分以下なら、ダメージ2倍'],
 ['ld',c=>`HPが最大の半分以下なら、${c.ld}枚引き、エナジー+${c.le}`],
 ['thorn',c=>`このターン、攻撃を受けるたび敵に${c.thorn}ダメージ`],
 ['cleanse',()=>'自分の脆弱と衰弱を取り除く（無ければ1枚引く）',['vuln','weak']],
 ['vow',()=>'戦闘中ずっと、ブロックの50%を持ち越す（重複で最大75%）'],
 ['cloak',c=>`戦闘中ずっと、カードが消滅するたびブロック${c.cloak}`,'exh'],
 ['xd',c=>`消滅したカードが${c.xd}枚以上なら1枚引く`,'exh'],
 ['next',c=>`次のターン、手札に「${C[c.next].n}」を加える`],
 ['gdraw',c=>`保持1ターンごとに${c.gdraw}枚引く（最大3）。3ターン満ちたらエナジー+${c.gen}`,'hold'],
 ['canopy',c=>`戦闘中ずっと、ターン終了時に手札の保持カード1枚につきブロック${c.canopy}`,'hold'],
 ['age',()=>'手札の保持カードの保持ターンを+1する','hold'],
 ['pcb',c=>`このターンに使ったカード（これを含む）1枚につきブロック${c.pcb}`,'wane'],
 ['archer',c=>`戦闘中ずっと、ターンの3枚目を使うたびに${c.archer}枚引く`,'wane'],
 ['cpt',()=>'このターンに使ったカード1枚につきコスト-1','wane'],
 ['cycle',c=>`手札を全て捨て、同じ枚数引く。このターンの4枚目以降に使うなら、エナジー+${c.rf}`,'wane'],
 ['exd',c=>`消滅したカード1枚につき+${c.exd}`,'exh'],
 ['pcd',c=>`このターンに使ったカード1枚につき+${c.pcd}`,'wane'],
 ['pcx',()=>'このターンに使ったカードの数だけ追加攻撃','wane'],
 ['lost',c=>`失ったHP${c.lost}につき+1`],
 ['exb',c=>`消滅したカード1枚につきブロック${c.exb}`,'exh'],
 ['und',c=>`${c.dmg?'さらに':''}使用不可の総数×${c.und}ダメージ`,['junk','total']],
 ['bnd',c=>`この戦闘で消滅させた1枚につき+${c.bnd}`,['exh','junk']],
 ['unb',c=>`さらに使用不可の総数×${c.unb}ブロック`,['junk','total']],
 ['hjd',c=>`手札の使用不可1枚につき${c.hjd}ダメージ`,'junk'],
 ['hjb',c=>`手札の使用不可1枚につきブロック${c.hjb}`,'junk'],
 [c=>c.mkh&&!c.bx,c=>c.mkh>1?`罪業を手札に${c.mkh}枚加える`:'罪業を手札に加える','junk'],
 ['mkd',c=>`捨て札に罪業を${c.mkd}枚加える`,'junk'],
 ['mkr',c=>`山札に罪業を${c.mkr}枚混ぜる`,'junk'],
 [c=>c.bx||c.bxa,c=>{
  const pre=c.bx&&c.mkh?(c.mkh>1?`罪業を手札に${c.mkh}枚加える。`:'罪業を手札に加える。'):'';
  const tg=c.bxa?'全体の使用不可を全て':'手札の使用不可を'+(c.bx>=99?'全て':c.bx>1?'最大'+c.bx+'枚':'1枚');
  const n={same_of:'その数だけ',times:'その数×',draw:'その数だけ引く'};
  let post='させる';
  if(c.bxg)post='させ、'+n.same_of+'赦しの灰'+(c.u?'+':'')+'を加える';
  else if(c.bxd)post=`させ、${n.times}${c.bxd}ダメージ`;
  else if(c.bxa)post=`させ、${n.times}${c.bxa}ダメージ（最大${BXA_MAX}枚）`;
  else if(c.bxn)post='させ、'+n.draw+(c.bxn<99?`（最大${c.bxn}）`:'');
  else if(c.bxi)post=`させると、さらにブロック${c.bxi}`;
  return pre+tg+'消滅'+post},
  c=>c.bxa?['exh','junk','total']:['exh','junk']],
 ['bd',c=>`戦闘中ずっと、使用不可を引くたびブロック${c.bd}${c.bdd?'と敵に'+c.bdd+'ダメージ':''}`,'junk'],
 ['atn',c=>`戦闘中ずっと、使用不可を${c.atn}枚消滅させるごとに筋力+1（過去分も含む）`,['exh','junk']],
 ['burn',()=>'手札を1枚消滅させる','exh'],
 ['gr',c=>`保持1ターンごとに${c.dmg?'ダメージ':'ブロック'}+${c.gr}（最大3回）`,'hold'],
 ['cd',()=>'保持1ターンごとにコスト-1（最大3回）','hold'],
 ['draw',c=>c.draw+'枚引く'],
 ['l3d',c=>`このターンの3枚目以降に使うなら、さらに${c.l3d}枚引き、エナジー+${c.l3e}`,'wane'],
 ['en',c=>'エナジー+'+c.en],
 ['str',c=>'筋力+'+c.str,'str'],
 ['heal',c=>'HP'+c.heal+'回復'],
 ['self',c=>'HPを'+c.self+'失う'],
 ['sear',()=>'手札にあるままターンを終えると、ブロックを無視して3ダメージ','sear'],
 ['ret',()=>'保持','hold'],
 [c=>c.ex||c.t=='p',()=>'消滅','exh']
];
function desc(c){if(c.x)return '使えない。手札を塞ぐ。';
 return DESC.filter(([w])=>typeof w=='function'?w(c):c[w]).map(([,f])=>f(c)).join('。')+'。'}
// カード1枚が持つ用語のID（DESC の3番目の要素を集める）。ui の nowTerms が、戦闘中の「？」の絞り込みに使う。
function termsOf(c){const s=new Set();DESC.forEach(([w,,t])=>{if(!t||!(typeof w=='function'?w(c):c[w]))return;[].concat(typeof t=='function'?t(c):t).forEach(k=>s.add(k))});return s}
// ── 敵パッシブ表（敵データの p / fx の値 → その敵固有の挙動）──
// 敵固有の処理は、ここだけに書く。本体側は hook('フック名', 敵, ...) を呼ぶだけ。
// フック一覧:
//   数値を足す   atkAdd(攻撃力+) / hitSub(被ダメージ-) / energyPenalty(開始時の気力-) / drawPenalty(毎ターンの引く枚数-)
//   数値を掛ける atkMul(攻撃倍率) / hurtMul(被ダメージ倍率)
//   値を加工する preHit(e,生ダメージ)→新しい値 / capHit(e,確定ダメージ)→新しい値
//   値を加工する onDeal(e,ダメージ,種類)→HPに入る量（ダメージの窓口 dealE が呼ぶ。時間もつれ用）
//   出来事       onTurnStart / beforeCard('dead'を返すと敗北) / afterCard(e,c,x) / onSelfDamage(e,n) / onHit
//                onPlayerTurnEnd(e,手札枚数,保持枚数) / onNoPoison / onAdvance(行動を進めた直後) / afterAttack(e,与えたダメージ) / onTurnEnd
//                preEnd(ターン終了処理の最初。手札を捨てる前) / onSear(e,手札の熱傷の枚数)
// ★ 新しいフック名を足したら、main.html の validate() 内 HOOKS にも足すこと（綴り間違いの検出に使っている）。
//   見た目の更新 refresh（行動番号に応じた形態・説明の更新）
const PASSIVE={
 fam:{energyPenalty:e=>e.moon?0:1,atkMul:e=>e.moon?1:1.3,hurtMul:e=>e.moon?1.3:1,
  onPlayerTurnEnd:e=>{if(!e.moon)e.blk+=8},
  refresh:e=>{e.moon=Math.floor(e.i/2)%2;e.k=e.moon?'蝕':'使';e.pd=e.moon?'弦月：使い魔は受けるダメージが1.3倍。今が攻めどき。':'望月：使い魔の攻撃が1.3倍で、毎ターンブロック8を得る。あなたの気力は-1。'}},
 moon:{atkMul:e=>(e.moon?1:1.5)*(e.ocb?1.4:1),afterAttack:e=>{e.ocb=0},preEnd:e=>{const idle=B.en>0&&B.hand.some((x,i)=>!C[x].x&&cc(x,B.hv[i]||0)<=B.en);e.oc=Math.max(0,e.oc+(idle?1:-1));if(e.oc>=e.ocm){e.oc=0;e.ocb=1;B.rxl=(B.rxl||'')+hl(' 月蝕の刻。魔女の次の攻撃が1.4倍になる。')}},hurtMul:e=>e.moon?1.5:1,
  onPlayerTurnEnd:e=>{if(!e.moon)e.blk+=10},
  refresh:e=>{e.moon=Math.floor(e.i/2)%2;e.k=e.moon?'蝕':'月';e.pd=e.moon?'欠けの月（枯渇）：魔女は受けるダメージが1.5倍。ただし月の光を吸ってHPを回復し、あなたを衰弱・脆弱にしてくる。短期決戦を。':'満ちの月（充溢）：魔女の攻撃が1.5倍で、毎ターンブロック10を得る。守りを固めよ。'}},
 pray:{onTurnStart:()=>{const ids=shuf([...new Set(B.hand.filter(x=>!C[x].x&&x!='sear'))]).slice(0,2);B.cu=ids;if(ids.length)log+=` 祈りの炎が「${ids.map(x=>C[x].n).join('」「')}」のコストを+1した。`}},
 jest:{atkAdd:()=>ashN()*2},
 mirror:{preHit:(e,raw)=>{if(!B.hf&&raw>0){B.hf=1;return raw/2}return raw},
  beforeCard:()=>{if(B.pc>=3){G.hp-=2;B.pp+=2;if(G.hp<=0)return 'dead'}}},
 shadow:{hitSub:()=>1},
 iron:{capHit:(e,d)=>Math.min(d,12)},
 thorn:{onHit:()=>{G.hp-=2;B.pp+=2}},
 leech:{onSelfDamage:(e,n)=>{e.hp=Math.min(e.max,e.hp+n)},
  afterAttack:(e,tot)=>{const heal=Math.floor(tot/2);e.hp=Math.min(e.max,e.hp+heal);if(heal)log+=` ${e.n}は${heal}回復した。`}},
 devour:{afterCard:(e,c,x)=>{e.str+=B.ex.length-x.x0}},
 dragon:{onSear:(e,n)=>{e.oc+=n;if(e.oc>=e.ocm){e.oc-=e.ocm;e.str+=2;B.rxl=(B.rxl||'')+hl(' 熱傷の灰が竜を滾らせる。筋力+2。')}},afterCard:(e,c)=>{const m=e.mv[e.i%e.mv.length];if(c.t=='a'&&m.t=='w'&&!m.tr)B.bq=(B.bq||0)+(e.p2?2:1)}},
 king:{afterAttack:(e,tot)=>{e.oc=tot?Math.max(0,e.oc-1):e.oc+1;if(e.oc>=e.ocm){e.oc=0;const d=e.p2?16:12;G.hp-=d;B.pp+=d;log+=hl(` 王の一喝。覇気がブロックを貫き、${d}ダメージ。`)}}},
 dman:{refresh:e=>{const m=e.mv[e.i%e.mv.length];e.k=(m.t=='w'||m.t=='z'||m.rv)?'竜':'人'}},
 scorch:{onPlayerTurnEnd:()=>{B.blk=Math.max(0,B.blk-3)}},
 shackle:{onPlayerTurnEnd:(e,nL,nR)=>{const d=nL-nR+nR*2;G.hp-=d;B.pp+=d}},
 regen:{onNoPoison:e=>{if(e.hp<e.max)e.hp=Math.min(e.max,e.hp+2)}},
 bell:{onAdvance:e=>{if(e.i%3==0){e.vuln=0;e.poi>>=1;e.blk+=10}}},
 tick:{onTurnEnd:e=>{e.str+=1}},
 // ── 灰の底（裏面）の敵。数値は敵データ側（sw / eo）で持つ ──
 // 壁の囁き：3ターンに1度、開始時のエナジー-1。説明文に「次は何ターン後か」を出す（refresh は startTurn の直前に呼ばれ、同じ e.i を見る）
 hush:{energyPenalty:e=>e.i%3==2?1:0,
  refresh:e=>{const t=e.i%3;e.pd='静寂：3ターンに1度、そのターンのエナジーが1減る。'+(t==2?'（今ターンは減っている）':`（次は${2-t}ターン後）`)}},
 // 腐れた従者：最初の sw 回の行動は攻撃+3（敵データの sw が残り回数。攻撃でない行動も1回に数える）
 ambush:{atkAdd:e=>e.sw>0?3:0,onTurnEnd:e=>{if(e.sw>0)e.sw--}},
 // 這いずる遺骸：HPが半分以下の間、攻撃+4
 crawl:{atkAdd:e=>e.hp*2<=e.max?4:0},
 // 錆びた衛兵：行動のたびにブロック+5（次のあなたのターンのあいだ残る）
 rustm:{onTurnEnd:e=>{e.blk+=5}},
 // 無貌の信徒：2回行動するごとに筋力+1
 chant:{onTurnEnd:e=>{if(e.i%2==0)e.str+=1}},
 // 重たき屍：重圧。手札のコストが高い2種類（HPが半分以下で3種類）を、同名の全て（強化版を含む）コスト+1。コスト0のカードは対象外
 weight:{onTurnStart:e=>{const n=e.hp*2<=e.max?3:2,m={};B.hand.forEach(x=>{const c=C[x];if(c.x||x=='sear')return;const b=eyeBase(x);m[b]=Math.max(m[b]||0,c.c)});
  const bs=shuf(Object.keys(m).filter(b=>m[b]>0)).sort((a,b)=>m[b]-m[a]).slice(0,n);B.cu=bs.flatMap(b=>[b,b+'+']);
  if(bs.length)log+=` 重圧が「${bs.map(b=>C[b].n).join('」「')}」のコストを+1した。`}},
 // 凪ぐ屍：毎ターンの引く枚数-1
 calm:{drawPenalty:()=>1},
 // 観測（逆さ吊りの屍・のちに異天津の死者）：目玉のマークが付いたカードを使うと罰。数値は敵データの eo で持つ。
 //   eo.chip=ブロック無視のダメージ／eo.half=1なら、そのカードの与ダメージが半分（端数は切り上げ）／eo.prev=1なら、前のターンに使ったカードも対象
 eye:{beforeCard:e=>{const id=B.pl[B.pl.length-1];B.eyeNow=eyeHit(id,1)?1:0;
   if(B.eyeNow&&e.eo.chip){G.hp-=e.eo.chip;B.pp+=e.eo.chip;if(G.hp<=0)return 'dead'}},
  preHit:(e,raw)=>B.eyeNow&&e.eo.half?Math.ceil(raw/2):raw,
  onPlayerTurnEnd:e=>{B.eyeNow=0;if(e.eo.prev)B.eyp=B.eyeOff?[]:(B.pl||[]).map(eyeBase).filter(b=>b!='daze');B.eyeOff=0}},
 // 異天津の死者・第2形態：時間もつれ。HPを減らすダメージの半分を「もつれ」として保留し、3ターンに1度・大技を完全に防いだときにダメージへ変える。
 //   巻き戻し（t:'r'）は engine の endTurn。HPの履歴 e.hist は onAdvance（行動の直前）に記録する。解放は emit('tangle')（再変換されない）。
 tangle:{refresh:e=>{e.pd=e.pd0+(e.p2?TANGLE_PD:'')},
  onDeal:(e,n,kind)=>{if(!e.p2||kind=='tangle')return n;const t=Math.floor(n/2);e.tw+=t;return n-t},
  onAdvance:e=>{(e.hist=e.hist||[]).push(e.hp);if(e.hist.length>6)e.hist.shift()},
  afterAttack:(e,tot,m)=>{if(e.p2&&m&&m.big&&tot==0&&e.tw>0){const n=e.tw;e.tw=0;emit('tangle',n,{note:'大技を受け止めた'})}},
  onTurnEnd:e=>{if(e.p2&&!e.pend&&e.i%3==0&&e.tw>0){const n=Math.ceil(e.tw/2);e.tw-=n;emit('tangle',n,{note:'自然に解けた'})}}}
};
const TANGLE_PD=' 時間もつれ：与えるダメージの半分は、HPを減らさず「もつれ」として保留される。3ターンに1度、その半分が自然にダメージへ変わる。大技を完全に防ぐと、全てがダメージへ変わる。巻き戻しても、もつれは消えない。';
// 錯乱が観測を解除するのに必要な累計枚数（3。灰の底の手記などが、dazeNeed で増減する）
function dzNeed(){return 3+rsum('dazeNeed')}
// 観測：カード名の同一判定は、強化の有無を無視する（'strike+' も 'strike'）。
const eyeBase=id=>String(id).replace(/\+$/,'');
// このカードを使うと観測に触れるか。窓＝このターンに使ったカード（skipLast=1 なら、いま使うカード自身を除く）＋（eo.prev なら）前のターンに使ったカード
function eyeHit(id,skipLast){const e=B&&B.e;if(!e||!e.eo||B.eyeOff)return false;const b=eyeBase(id);if(b=='daze')return false;const cur=(B.pl||[]).slice(0,skipLast?-1:undefined).map(eyeBase);return cur.includes(b)||(!!e.eo.prev&&(B.eyp||[]).includes(b))}
// いま観測されているカード名の一覧（画面の「観測中」）
function eyeList(){const e=B&&B.e;if(!e||!e.eo||B.eyeOff)return [];const s=new Set((B.pl||[]).map(eyeBase));if(e.eo.prev)(B.eyp||[]).forEach(b=>s.add(b));s.delete('daze');return [...s]}
// 敵が持つパッシブ（fx → p の順）。呼び出し口はこの5つ。
const hooksOf=e=>[e.fx,e.p].map(k=>PASSIVE[k]).filter(Boolean);
const hook=(n,e,...a)=>{let r;hooksOf(e).forEach(h=>{if(h[n]){const v=h[n](e,...a);if(v!==undefined)r=v}});return r};
const hookSum=(n,e)=>hooksOf(e).reduce((s,h)=>s+(h[n]?h[n](e):0),0);
const hookMul=(n,e)=>hooksOf(e).reduce((s,h)=>s*(h[n]?h[n](e):1),1);
const hookPipe=(n,e,v)=>hooksOf(e).reduce((s,h)=>h[n]?h[n](e,s):s,v);
// ── カード使用時の効果表（配列の並び順＝効果の実行順）──
// ★ 順序を入れ替えると挙動が変わる。例: 「消滅数に応じた効果」は、使用中のカード自身が消滅置き場に入る前の枚数で計算される。
// [条件, 処理(c, x)]。条件はカードのキー名（値が真なら実行）か、(c, x) を受け取る関数。
// x は使用時点の文脈: e=敵 / hd=保持ターン数 / gv=保持ボーナス / pn=このターンに先に使った枚数 / x0=使用前の消滅数 / cl0・ar0=使用前の継続効果
const PLAY=[
 [c=>c.dmg!=null,(c,x)=>{for(let k=0;k<(c.hits||1)+(c.pcx?x.pn:0);k++)hurtE(c.dmg*(c.dl&&G.hp*2<=G.max?2:1)+x.gv+(c.exd||0)*B.ex.length+(c.und||0)*unN()+(c.hjd||0)*hjN()+(c.bnd||0)*(B.bn||0)+(c.pcd||0)*x.pn+(c.lost?Math.floor((G.max-G.hp)/c.lost):0)+B.str+(k==0?rsum('firstHit'):0))}],
 ['bdmg',()=>hurtE(B.blk)],
 ['bdbl',()=>{B.blk*=2}],
 [c=>c.blk||c.exb||c.unb||c.hjb,(c,x)=>{B.blk+=(c.blk||0)+(c.blk?rsum('blockBonus'):0)+(c.dmg?0:x.gv)+(c.exb||0)*B.ex.length+(c.unb||0)*unN()+(c.hjb||0)*hjN()}],
 ['unob',()=>{B.dzn=(B.dzn||0)+1;if(B.dzn>=dzNeed()){B.dzn=0;B.eyeOff=1;B.eyp=[];B.note=' 錯乱が重なり、観測が全て解除された。'}}],   // 錯乱：累計3枚で観測を全解除（そのターンの間）
 ['poi',(c,{e})=>{e.poi=Math.min(POI_MAX,e.poi+c.poi+(c.poix&&e.poi>0?c.poix:0))}],
 ['vuln',(c,{e})=>{e.vuln+=c.vuln}],
 ['weak',(c,{e})=>{e.weak=(e.weak||0)+c.weak}],
 ['pr',(c,{e})=>{e.pr=Math.min(VIAL_MAX,(e.pr||0)+c.pr)}],
 ['pb',(c,{e})=>{e.pb=Math.min(VIAL_MAX,(e.pb||0)+c.pb)}],
 ['rx',(c,{e})=>{const n=(e.pr||0)+(e.pb||0);e.pr=0;e.pb=0;if(n){dealE(n*c.rx,'rx')}}],
 ['brew',c=>{const q=c.u?'+':'';B.draw.push('flask'+q,'vapor'+q);B.draw=shuf(B.draw)}],
 ['rxr',(c,{e})=>{const n=e.pr||0;e.pr=0;if(n)e.weak=(e.weak||0)+n*c.rxr}],
 ['rxb',(c,{e})=>{const n=e.pb||0;e.pb=0;B.blk+=n*c.rxb}],
 ['bal',(c,{e})=>{const a=e.pr||0,b=e.pb||0;if(a<b)e.pr=Math.min(VIAL_MAX,a+c.bal);else if(b<a)e.pb=Math.min(VIAL_MAX,b+c.bal);else{e.pr=Math.min(VIAL_MAX,a+1);e.pb=Math.min(VIAL_MAX,b+1)}}],
 ['dist',(c,{e})=>{const n=c.dist>1?(e.poi||0):Math.floor((e.poi||0)/2);if(c.dist<2)e.poi-=n;G.hp=Math.min(G.max,G.hp+n)}],
 ['smoke',(c,{e})=>{const n=Math.min(3,e.poi||0);e.poi-=n;B.blk+=n*c.smoke}],
 ['burn',()=>{if(B.hand.length)exhaust('hand',rnd(B.hand.length))}],
 ['en',c=>{B.en+=c.en}],
 ['str',c=>{B.str+=c.str}],
 ['harv',(c,{e})=>{const n=(e.poi||0)>>1;e.poi-=n;if(n)hurtE(n*c.harv)}],
 ['iso',(c,{e})=>{const a=e.pr||0,b=e.pb||0,n=a+b;e.pr=0;e.pb=0;if(n){const d=n*(a==b?c.iso:c.iso>>1);dealE(d,'iso')}}],
 ['mix',(c,{e})=>{const r=rnd(2)?'pr':'pb',o=r=='pr'?'pb':'pr';e[r]=Math.min(VIAL_MAX,(e[r]||0)+c.mix);e[o]=Math.min(VIAL_MAX,(e[o]||0)+1)}],
 ['amp',c=>{B.pw.amp=(B.pw.amp||0)+c.amp}],
 ['pain',c=>{B.pw.pain=(B.pw.pain||0)+c.pain}],
 ['thorn',c=>{B.th=(B.th||0)+c.thorn}],
 ['cleanse',()=>{if(B.vuln||B.weak){B.vuln=0;B.weak=0}else draw(1)}],
 ['vow',()=>{B.pw.vow=(B.pw.vow||0)+1}],
 ['cloak',c=>{B.pw.cloak=(B.pw.cloak||0)+c.cloak}],
 ['next',c=>{B.nx.push(c.next)}],
 ['gdraw',(c,x)=>{const m=Math.min(x.hd,3);if(m)draw(m*c.gdraw);if(c.gen&&x.hd>=3)B.en+=c.gen}],
 ['canopy',c=>{B.pw.canopy=(B.pw.canopy||0)+c.canopy}],
 ['archer',c=>{B.pw.archer=(B.pw.archer||0)+c.archer}],
 ['pcb',c=>{B.blk+=c.pcb*B.pc}],
 ['age',()=>{B.hv=B.hv.map((v,k)=>C[B.hand[k]].ret?v+1:v)}],
 ['cycle',c=>{const n=B.hand.length;B.disc.push(...B.hand);B.hand=[];B.hv=[];draw(n);if(c.rf&&B.pc>=4)B.en+=c.rf}],
 ['l3d',c=>{if(B.pc>=3){draw(c.l3d);B.en+=c.l3e||0}}],
 ['heal',c=>{G.hp=Math.min(G.max,G.hp+c.heal)}],
 ['self',(c,{e})=>{G.hp-=c.self;B.pp+=c.self;hook('onSelfDamage',e,c.self);if(B.pw.pain)B.blk+=B.pw.pain}],
 // 灰の罪人：作る（mk*）→ 数える（und/unb/hjb/hjd/bnd）→ 消滅させる（bx*）。bx より後ろの bx* は、消滅させた枚数 x.bn を使う（順序注意）
 ['mkh',c=>gainJunk('hand','karma',c.mkh,1)],
 ['bdd',c=>{B.pw.bdd=(B.pw.bdd||0)+c.bdd}],
 ['mkd',c=>gainJunk('disc','karma',c.mkd,1)],
 ['mkr',c=>gainJunk('draw','karma',c.mkr,1)],
 ['bd',c=>{B.pw.bd=(B.pw.bd||0)+c.bd}],
 ['atn',c=>{B.pw.atn=Math.min(B.pw.atn||99,c.atn);atoneTick()}],
 ['bx',(c,x)=>{x.bn=burnJunk(c.bx,['hand'])}],
 ['bxi',(c,x)=>{if(x.bn)B.blk+=c.bxi}],
 ['bxd',(c,x)=>{if(x.bn)hurtE(x.bn*c.bxd+B.str)}],
 ['bxg',(c,x)=>{for(let k=0;k<x.bn;k++){B.hand.push('forgive'+(c.u?'+':''));B.hv.push(0)}noteDraw(x.bn)}],
 ['bxa',(c,x)=>{const n=burnJunk(999,['hand','draw','disc']);x.bn=n;if(n)hurtE(Math.min(n,BXA_MAX)*c.bxa+B.str)}]
];
// 使用後に、手札を引く効果（捨て札へ移したあとに実行する）
// ※ 例外：gdraw（月読み）・l3d（引き絞る）・cleanse（祓いの構え）・cycle（月の巡り）は PLAY の中で引く。
//   使用中のカードが捨て札に入る前なので、山札切れの再シャッフルにそのカードは含まれない（現状はこの挙動を仕様としている）。
const PLAY2=[
 ['draw',c=>draw(c.draw)],
 ['bxn',(c,x)=>draw(Math.min(x.bn||0,c.bxn))],
 ['xd',c=>{if(B.ex.length>=c.xd)draw(1)}],
 [(c,x)=>x.ar0&&B.pc==3,(c,x)=>draw(x.ar0)],
 [c=>c.ld||c.le,c=>{if(G.hp*2<=G.max){if(c.ld)draw(c.ld);if(c.le)B.en+=c.le}}]
];
const runFx=(T,c,x)=>T.forEach(([w,f])=>(typeof w=='function'?w(c,x):c[w])&&f(c,x));
(window.__loaded=window.__loaded||[]).push('rules');
