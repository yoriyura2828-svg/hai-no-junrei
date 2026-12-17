/* ===== レリック：名前・説明・効果（フック）=====
   1個のレリックを、ここの1項目にまとめる。効果は、全て h（フック）に書く。
   ・n=名前／d=説明／th=出身のテーマ（抽選の重み）／ev=出来事のレリック／bs=15階ボス専用／dp=裏限定／from=沈めた時に、このIDのレリックから変化
   ・h=効果のフック。値は「関数」か「{o:優先度, f:関数}」。優先度 o は小さいほど先（省略は50）。順序が結果に関わるフックだけ、数値を書く
     （10刻みで、あいだに挿入できる）。同じ優先度は、書いた順。明示した優先度が同じフックで重複すると、診断が警告する。
   ・engine / rules に、レリックごとの分岐（H の呼び出し）は書かない。所持の確認だけは owns(レリックID)（出来事の条件など）。
   ・読み込み順：data_world のあと、data_deep のまえ。効果の関数は、呼ばれたとき（戦闘中・入手時）に初めて動く。
   フック一覧（engine の rhook / rsum / rmul / rany / rcat / rhookK が、持っているレリックだけを、優先度順に呼ぶ）：
   ── 入手・戦闘の準備 ──
     onGain()               入手した時（そのレリックだけ）
     deckAdd()              戦闘開始時に山札へ加えるカードIDの配列を返す（最初のシャッフルの前）
     bossHp(tier)           ボスのHPに掛ける倍率を返す
     battleStart()          戦闘開始時（敵・山札の用意のあと）
   ── ターン開始 ──
     energy(first)          ターン開始時のエナジーに足す数を返す（first＝最初のターンか）
     drawBonus(first)       ターン開始時に引く枚数に足す数を返す
     turnStart(first)       ターン開始時（ブロックの加算の位置）
     turnStartLate()        ターン開始時（敵の onTurnStart のあと）
   ── 戦闘中 ──
     costFree(id)           真ならコスト0
     forceExhaust(id)       真ならそのカードは使用後に消滅
     firstHit()             攻撃カードの最初の1撃に足す数を返す
     hitMul()               カードの命中ダメージに掛ける倍率を返す
     blockBonus()           ブロックを得るカードに足す数を返す
     afterUse()             カードの効果を処理した直後（ブロック・エナジーの表示の前）
     afterPlay()            カードを使い終わったあと
     junkGained(n,own)      使用不可カードが加わった時（own＝自分のカードの効果か）
     afterAttack(e,tot,m)   敵の攻撃のあと（tot＝受けたダメージ）
   ── ターン終了 ──
     turnEndStart()         ターン終了処理の最初（次のターンの準備）
     turnEndFirst()         手札を捨てたあと（消滅など、あとの計算が数えるものを先に済ませる）
     turnEndBlock(nL,nR)    ターン終了時のブロック加算（nL＝残した手札、nR＝うち保持カード）
     turnEndHurt(nL)        ブロック表示のあと（HPを失う処理）
     turnEndAfter()         ターン終了時の、次のターンへの持ち越しの設定
     turnEndPre()           毒などの前（敵にダメージを与えうる。倒したら以降は呼ばれない）
   ── 計算・報酬 ──
     carry()                ブロックの持ち越しに足す数（1つで半分）
     winHeal() / winMul()   勝利時の回復に足す数／基本回復に掛ける倍率
     dazeNeed()             錯乱の必要枚数に足す数
     rewardCards()          カード報酬の枚数に足す数
     mapOpts()              道が分かれる階の選択肢数に足す数
     skipCard()             カード報酬を取らずに進んだ時 */
// 「使ったカード」の枚数を数える効果は、錯乱（daze）を数えない（util の played()）。
// 弟子の遺杖：毎ターン最初に使うカード（錯乱は数えない）
const wandFirst=id=>id!='daze'&&!played().length;
const RL={
seal:{n:'錆びた聖印',d:'戦闘開始時、ブロック8を得る。',
 h:{turnStart:first=>{if(first)B.blk+=8}}},
cup:{n:'血の杯',d:'戦闘に勝つたび、HPを追加で6回復する。',
 h:{winMul:()=>2}},
candle:{n:'亡者の燭台',d:'戦闘の最初のターン、エナジー+1。',
 h:{energy:first=>first?1:0}},
heart:{n:'黒い心臓',d:'最大HP+12。',
 h:{onGain:()=>{G.max+=12;G.hp+=12}}},
roster:{n:'古い名簿',d:'カード報酬が4枚から選べる。',
 h:{rewardCards:()=>1}},
bell:{n:'断食の鈴',d:'カード報酬を「何も取らない」と、HPが2回復する。',
 h:{skipCard:()=>{G.hp=Math.min(G.max,G.hp+2)}}},
wheel:{n:'黒ずんだ糸車',d:'戦闘中、カードを10枚使うごとに、カードを1枚引く。',
 h:{afterUse:()=>{if(B.pl[B.pl.length-1]=='daze')return;B.wc=(B.wc||0)+1;if(B.wc%10==0)draw(1)}}},
atlas:{n:'擦り切れた地図',d:'道が分かれる階の選択肢が1つ増える（固定の階を除く）。',
 h:{mapOpts:()=>1}},
whet:{n:'古い砥石',d:'手に入れたとき、カードを最大2枚まで選んで強化する。',
 h:{onGain:()=>{G.wp=2}}},
cutlery:{n:'骨のカトラリー',d:'戦闘の最初のターン、引く手札が2枚増える。',
 h:{drawBonus:first=>first?2:0}},
ember:{n:'燻る火種',d:'エナジーを1以上残してターンを終えると、次のターンのエナジー+1（重ならない）。',
 h:{turnEndStart:()=>{if(B.en>=1)B.ek=1}}},
shard:{n:'月光の欠片',d:'ターン終了時、ブロック2を得る。',
 h:{turnEndBlock:()=>{B.blk+=2}}},
tooth:{n:'蛇の牙',d:'戦闘開始時、筋力+1。',th:'mul',
 h:{battleStart:()=>{B.str+=1}}},
urn:{n:'毒壺',d:'戦闘開始時、敵に毒4を与える。',th:'poi',
 h:{battleStart:()=>{B.e.poi=4}}},
chain:{n:'苦行者の鎖',d:'ブロックの半分が次のターンに持ち越される。',th:'blk',
 h:{carry:()=>1}},
hourglass:{n:'月の砂時計',d:'ターン終了時、手札に残ったカード1枚につきブロック2（保持カードは3）。',th:'ret',
 h:{turnEndBlock:(nL,nR)=>{B.blk+=nL*2+nR}}},
quiver:{n:'月の矢筒',d:'1ターンに3枚以上使うと、次のターンの手札+1枚（5枚以上なら+2枚）。',th:'wane',
 h:{turnEndAfter:()=>{B.nd=B.pc>=5?2:B.pc>=3?1:0}}},
censer:{n:'灰の香炉',d:'戦闘開始時、山札に「残り火」を1枚加える。ターン終了時、そのターンに消滅したカード1枚につきブロック2。',th:'ash',
 h:{deckAdd:()=>['embers'],turnEndBlock:()=>{B.blk+=2*Math.max(0,B.ex.length-(B.exs||0))}}},
crucible:{n:'賢者の坩堝',d:'戦闘開始時、敵に脆弱1。ターン終了時、敵の状態異常（毒・衰弱・脆弱・赤・青）1種につき2ダメージ。',th:'rea',
 h:{battleStart:()=>{B.e.vuln=1},
   turnEndPre:{o:40,f:()=>{const e=B.e,k=[e.poi>0,e.weak>0,e.vuln>0,e.pr>0,e.pb>0].filter(Boolean).length;if(k)emit('crucible',k*2,{note:'状態異常'+k+'種'})}}}},
scar:{n:'傷だらけの護符',d:'HPが最大の60%以下の間、攻撃カードの最初の1撃のダメージ+3。',th:'self',
 h:{firstHit:()=>G.hp*5<=G.max*3?3:0}},
basket:{n:'背負い籠',d:'戦闘中、使用不可が山札・手札・捨て札に加わるたび、ブロック2を得る（敵が混ぜた分は次のターン開始時）。',th:'karma',
 h:{junkGained:(n,own)=>{if(own)B.blk+=2*n;else B.jq=(B.jq||0)+n}}},
brazier:{n:'贖いの火皿',d:'ターン終了時、そのターンに消滅したカード1枚につき敵に1ダメージ。使用不可は1枚につきさらに+2。',th:'atone',
 h:{turnEndPre:{o:60,f:()=>{const nx=Math.max(0,B.ex.length-(B.exs||0)),nj=B.bnt||0,d=nx+2*nj;if(d)emit('brazier',d,{note:'消滅'+nx+'枚'+(nj?'・うち使用不可'+nj+'枚':'')})}}}},
grail:{n:'欲深き杯',d:'毎ターンの手札+1枚。ただし2ターンに1回、ターン終了時にそのターン使ったカード1枚がランダムで消滅する（戦闘中のみ）。',ev:1,
 h:{drawBonus:()=>1,
   turnEndFirst:()=>{B.gt=(B.gt||0)+1;if(B.gt%2==0){const c=(B.pl||[]).filter(x=>x!='daze'&&B.disc.includes(x));if(c.length){const x=c[rnd(c.length)];exhaust('disc',B.disc.indexOf(x));if(B.pw.cloak)B.blk+=B.pw.cloak;B.rxl=(B.rxl||'')+`欲深き杯が「${C[x].n}」を呑み込んだ。`}}}}},
deed:{n:'命の証文',d:'最大HP+20。ただし最終ボスのHPが15%増える。',ev:1,
 h:{onGain:()=>{G.max+=20;G.hp+=20},bossHp:t=>t=='k'?1.15:1}},
note:{n:'巡礼の手記',d:'最終ボス戦の開始時にブロック12、ボスのゲージ上限+2。',ev:1,
 h:{battleStart:()=>{if(B.tier=='k'&&B.e.ocm)B.e.ocm+=2},turnStart:first=>{if(first&&B.tier=='k')B.blk+=12}}},
dice:{n:'骨のサイコロ',d:'戦闘開始時に1d6：1でHP-3、2〜3でブロック8、4〜5で筋力+1、6で最初のターンのエナジー+2。',ev:1,
 h:{battleStart:{o:5,f:()=>{const r6=B.d6=rnd(6)+1;if(r6==1)G.hp=Math.max(1,G.hp-3);else if(r6>=4&&r6<=5)B.str+=1;log+=` 骨のサイコロ：${r6}。`+['','HPを3失った。','ブロック8を得る。','ブロック8を得る。','筋力+1。','筋力+1。','最初のターンのエナジー+2。'][r6]}},
   turnStart:first=>{if(first&&B.d6>=2&&B.d6<=3)B.blk+=8},energy:first=>first&&B.d6==6?2:0}},
ashlamp:{n:'灰の燭台',d:'最大エナジー+1。ただし戦闘開始時、山札に灰の呪い2枚が混ざる。',ev:1,
 h:{deckAdd:()=>['ash','ash'],energy:()=>1}},
// ──────── 灰の底（裏面）────────
// 15階ボス専用：黒き王
usurp:{n:'玉座の簒奪',bs:1,d:'あなたが敵の攻撃を完全に防ぐたび（受けたダメージ0）、次のターンのエナジー+1、戦闘中の筋力+1（上限+5）。',
 h:{afterAttack:(e,tot)=>{if(tot==0){B.eu=(B.eu||0)+1;if((B.us||0)<5){B.us=(B.us||0)+1;B.str+=1}}}}},
shcrown:{n:'砕けた王冠',bs:1,d:'最大エナジー+1。ただし、戦闘開始時にHPを6失う（HPは1より下がらない）。',
 h:{battleStart:{o:10,f:()=>{G.hp=Math.max(1,G.hp-6);log+=' 砕けた王冠が、HPを削った。'}},energy:()=>1}},
kbell:{n:'弔いの鐘',bs:1,d:'敵の攻撃で受けたダメージ（ブロックを抜けた分）の半分を、敵にも与える（ブロック無視）。',
 h:{afterAttack:(e,tot)=>{if(tot>0)emit('toll',Math.floor(tot/2),{note:'受けた'+tot})}}},
// 15階ボス専用：竜
breath:{n:'燃え盛る一息',bs:1,d:'攻撃カードを1ターンに4枚以上使うと、ターン終了時に、そのターンにカードで与えたダメージをもう一度与える（ブロック無視）。',
 h:{turnEndPre:{o:20,f:()=>{const na=(B.pl||[]).filter(a=>C[a].t=='a').length;if(na>=4&&B.td>0)emit('breath',B.td,{note:'攻撃'+na+'枚'})}}}},
scale:{n:'竜の逆鱗',bs:1,d:'戦闘開始時、筋力+3。ただし、熱傷2枚が山札に混ざる。',
 h:{battleStart:()=>{B.str+=3;B.draw=shuf([...B.draw,'sear','sear']);log+=' 竜の逆鱗：筋力+3。熱傷が2枚、山札に混ざった。'}}},
embh:{n:'熾火の心臓',bs:1,d:'カードを8枚使うごとに、敵に12ダメージ（ブロック無視）。',
 h:{afterPlay:()=>{if(B.pl[B.pl.length-1]=='daze')return;B.nc=(B.nc||0)+1;if(B.nc%8==0)emit('embh',12,{note:'8枚目'})}}},
// 15階ボス専用：魔女
rite:{n:'月満ちの儀',bs:1,d:'カードを1枚も使わずにターンを終えると、次のターンのエナジー+4、引く枚数+3。',
 h:{turnEndStart:()=>{if(!played().length){B.eu=(B.eu||0)+4;B.rd=3}}}},
wand:{n:'弟子の遺杖',bs:1,d:'毎ターン最初に使うカードのコストが0になる。ただし、そのカードは消滅する（錯乱は数えない）。',
 h:{costFree:wandFirst,forceExhaust:wandFirst}},
moonneck:{n:'月の首飾り',bs:1,d:'奇数ターン：攻撃カードの最初の1撃+3。偶数ターン：ブロックを得るカード1枚につき、ブロック+3。',
 h:{firstHit:()=>B.tn%2==1?3:0,blockBonus:()=>B.tn%2==0?3:0}},
// 裏限定
rustpend:{n:'錆びた振り子',dp:1,d:'ターン終了時、手札が2枚以下ならブロック+12。3枚以上残すとHP-3。',
 h:{turnEndBlock:nL=>{if(nL<=2)B.blk+=12},turnEndHurt:nL=>{if(nL>=3)emit('rustp',3)}}},
stonecloak:{n:'石室の外套',dp:1,d:'最初のターンにブロック20。ブロックを持っている間、カードの命中ダメージ-25%。',
 h:{turnStart:first=>{if(first)B.blk+=20},hitMul:()=>B.blk>0?.75:1}},
needle:{n:'亡者の針',dp:1,d:'敵のHPが半分以下の間、毎ターン最初の攻撃カードの最初の1撃+8。自分のHPが半分以下の間（ターン開始時に判定）、最大エナジー-1。',
 h:{firstHit:()=>{const pr=(B.pl||[]).slice(0,-1);return B.e.hp*2<=B.e.max&&!pr.some(a=>C[a].t=='a')?8:0},energy:()=>G.hp*2<=G.max?-1:0}},
gearsq:{n:'軋む歯車',dp:1,d:'そのターンに使ったカードが5枚以上なら、ターン終了時にブロック+10。2枚以下ならHP-4。',
 h:{turnEndBlock:()=>{if(played().length>=5)B.blk+=10},turnEndHurt:()=>{if(played().length<=2)emit('gearl',4)}}},
bonebare:{n:'剥き出しの骨',dp:1,d:'戦闘開始時、デッキ全体が20枚以下なら筋力+3、21枚以上なら筋力-1。',
 h:{battleStart:()=>{const n=G.deck.length,v=n<=20?3:-1;B.str+=v;log+=` 剥き出しの骨：デッキ${n}枚で、筋力${v>0?'+':''}${v}。`}}},
madcrown:{n:'狂気の花冠',dp:1,d:'ターン開始時、あなたと敵が、それぞれ独立に、衰弱2・脆弱2・4ダメージのどれかをランダムに受ける（あなたのHPは1より下がらない）。',
 h:{turnStartLate:()=>{const e=B.e,a=rnd(3),b=rnd(3);
   if(a==0)B.weak=(B.weak||0)+2;else if(a==1)B.vuln+=2;else{const d=Math.min(4,G.hp-1);if(d>0)emit('madme',d)}
   if(b==0)e.weak=(e.weak||0)+2;else if(b==1)e.vuln=(e.vuln||0)+2;else emit('madE',4);
   log+=` 狂気の花冠：あなたは${['衰弱2','脆弱2','4ダメージ'][a]}、${e.n}は${['衰弱2','脆弱2','4ダメージ'][b]}。`;
   if(e.hp<=0)return win();phase(e)}}},
// 沈めた時に変化するレリック
deed2:{n:'灰に滲んだ証文',dp:1,from:'deed',d:'裏ボスのHPが15%増える。裏の戦闘に勝つたび、HPが5回復する。',
 h:{bossHp:t=>t=='k'?1.15:1,winHeal:()=>5}},
note2:{n:'灰の底の手記',dp:1,from:'note',d:'裏ボス戦の最初のターン、ブロック12。錯乱の必要枚数が2枚になる。',
 h:{turnStart:first=>{if(first&&B.tier=='k')B.blk+=12},dazeNeed:()=>-1}}
};

// 15階ボスごとの専用レリック（沈めた時に、この3つから1つ選ぶ）
const BOSS_RELICS={king:['usurp','shcrown','kbell'],dragon:['breath','scale','embh'],moon:['rite','wand','moonneck']};
(window.__loaded=window.__loaded||[]).push('data_relics');
