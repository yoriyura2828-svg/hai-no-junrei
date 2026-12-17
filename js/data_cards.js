const C={
// ── 汎用：出自を問わず使う基本カードと、特定の出自に属さない共通の罠・特殊カード ──
strike:{n:'斬撃',c:1,t:'a',dmg:6,starter:1},
guard:{n:'守りの構え',c:1,t:'s',blk:5,starter:1},
heavy:{n:'重撃',c:2,t:'a',dmg:14},
reap:{n:'死神の鎌',c:3,t:'a',dmg:22,ex:1},
pact:{n:'闇の契約',c:0,t:'s',self:4,en:2},
whisper:{n:'亡者の囁き',c:1,t:'s',draw:2},
brew:{n:'調合',c:1,t:'s',brew:1,nr:1},
flask:{n:'投擲瓶',c:1,t:'a',dmg:4,pr:2,ex:1,bt:1},
vapor:{n:'霧薬',c:1,t:'s',blk:3,pb:2,ex:1,bt:1},
ash:{n:'灰の呪い',c:9,t:'s',x:1},
sear:{n:'熱傷',c:1,t:'s',ex:1,sear:1},
// ── 兵士：連撃・筋力 ──
twin:{n:'双牙',c:1,t:'a',dmg:4,hits:2},
flurry:{n:'乱舞',c:1,t:'a',dmg:3,hits:3},
smite:{n:'裂傷',c:1,t:'a',dmg:7,vuln:1},
sin:{n:'断罪',c:2,t:'a',dmg:9,vuln:2},
mark:{n:'死の刻印',c:0,t:'s',vuln:2},
rage:{n:'狂戦士の血',c:1,t:'p',str:2},
thousand:{n:'千の刃',c:2,t:'a',dmg:2,hits:6},
expose:{n:'弱点看破',c:1,t:'s',vuln:3,draw:1},
// ── 兵士：捨て身 ──
blood:{n:'血染めの刃',c:0,t:'a',dmg:8,self:3},
frenzy:{n:'狂乱',c:2,t:'p',str:3,self:5},
berserk:{n:'捨て身の突撃',c:1,t:'a',dmg:14,self:6},
bloodoath:{n:'血の誓約',c:1,t:'p',str:3,self:5},
revenge:{n:'報復',c:1,t:'a',dmg:6,lost:3},
last:{n:'瀕死の覚悟',c:1,t:'s',ld:2,le:1},
pain:{n:'痛みの糧',c:1,t:'p',pain:6},
deadline:{n:'死線',c:1,t:'a',dmg:8,dl:1},
// ── 薬師：呪毒 ──
fang:{n:'毒牙',c:1,t:'a',dmg:3,poi:4},
erode:{n:'蝕む刃',c:1,t:'a',dmg:4,poi:2,poix:5},
rot:{n:'疫病',c:2,t:'s',poi:7},
miasma:{n:'瘴気',c:1,t:'s',poi:3,weak:2},
sedate:{n:'鎮静薬',c:1,t:'s',blk:5,weak:2},
harvest:{n:'毒の収穫',c:2,t:'a',harv:4},
distill:{n:'毒の蒸留',c:1,t:'s',dist:1,tg:'poi'},
smoke:{n:'毒煙',c:1,t:'s',smoke:3,tg:'poi'},
// ── 薬師：反応 ──
fullreact:{n:'完全なる反応',c:1,t:'a',rx:7,tg:'rea'},
bloodburst:{n:'血肉の暴発',c:1,t:'s',rxr:1,tg:'rea'},
moonguard:{n:'月魔の守護',c:1,t:'s',rxb:5,tg:'rea'},
critical:{n:'劇薬臨界',c:2,t:'s',pr:2,pb:2,ex:1,tg:'rea'},
reagent:{n:'試薬調整',c:1,t:'s',bal:2,ex:1,tg:'rea'},
amp:{n:'反応増幅',c:2,t:'p',amp:6},
iso:{n:'同位連結反応',c:2,t:'a',iso:8},
bigvial:{n:'混色の大瓶',c:2,t:'s',mix:3,ex:1},
// ── 墓守：守り ──
oath:{n:'鉄の誓い',c:2,t:'s',blk:12},
ward:{n:'亡霊の護り',c:1,t:'s',blk:8,draw:1},
feast:{n:'屍肉喰らい',c:1,t:'s',blk:4,heal:4,ex:1},
bash:{n:'城壁砕き',c:1,t:'a',bdmg:1},
fort:{n:'不動の構え',c:1,t:'s',bdbl:1,ex:1},
thornshield:{n:'棘の盾',c:1,t:'s',blk:6,thorn:2},
purge:{n:'祓いの構え',c:1,t:'s',blk:6,cleanse:1},
vow:{n:'堅牢の誓い',c:2,t:'p',vow:1},
// ── 墓守：灰（消滅）。dull→ashrem→ashgrand は next で連鎖するカード ──
drain:{n:'吸血',c:2,t:'a',dmg:7,heal:4,ex:1},
ashblade:{n:'灰刃',c:1,t:'a',dmg:5,exd:2},
cremate:{n:'火葬',c:1,t:'s',blk:10,burn:1},
embers:{n:'残り火',c:0,t:'s',en:1,draw:1,ex:1},
requiem:{n:'鎮魂歌',c:2,t:'s',exb:3,ex:1},
cloak:{n:'灰の外套',c:1,t:'p',cloak:3},
dull:{n:'灰の鈍ら刃',c:1,t:'a',dmg:5,ex:1,next:'ashrem'},
ashrem:{n:'灰火の遺刃',c:2,t:'a',dmg:10,ex:1,next:'ashgrand',nr:1,tg:'ash'},
ashgrand:{n:'灰炎の豪刃',c:1,t:'a',dmg:15,xd:4,nr:1,tg:'ash'},
funeral:{n:'灰の葬列',c:2,t:'a',dmg:10,exd:4},
// ── 弟子：望月 ──
lumen:{n:'月光の矢',c:2,t:'a',dmg:10,ret:1,gr:4},
moonward:{n:'月影の護り',c:1,t:'s',blk:5,ret:1,gr:3},
tide:{n:'満ち潮',c:3,t:'a',dmg:20,ret:1,cd:1},
fullmoon:{n:'満月の裁き',c:3,t:'a',dmg:22,ret:1,gr:5},
moonblade:{n:'月の刃',c:1,t:'a',dmg:7,ret:1,gr:3},
moonread:{n:'月読み',c:1,t:'s',ret:1,gdraw:1,gen:1},
canopy:{n:'月光の天蓋',c:2,t:'p',canopy:4},
pace:{n:'月の歩み',c:1,t:'s',ex:1,age:1,draw:1},
// ── 弟子：弦月 ──
vigil:{n:'不眠の誓い',c:0,t:'s',blk:4,draw:1},
sliver:{n:'欠片',c:0,t:'a',dmg:3,pcd:2},
surge:{n:'月蝕の連弾',c:1,t:'a',dmg:5,pcx:1,tg:'wane'},
drawn:{n:'引き絞る',c:1,t:'s',draw:1,l3d:1,l3e:2},
bowstance:{n:'弦月の構え',c:1,t:'s',pcb:3},
archer:{n:'射手の呼吸',c:1,t:'p',archer:1},
lastarrow:{n:'欠け月の終矢',c:5,t:'a',dmg:30,cpt:1},
cycle:{n:'月の巡り',c:2,t:'s',cycle:1,rf:2},
// ── 灰の罪人・罪業：使用不可カードを作って数える ──
karma:{n:'罪業',c:9,t:'s',x:1},
imprint:{n:'罪の刻印',c:1,t:'a',dmg:10,mkd:2},
fillk:{n:'罪業を積む',c:0,t:'s',blk:10,mkr:3},
flood:{n:'罪業の奔流',c:2,t:'a',dmg:16,mkr:4},
kcloak:{n:'罪業の外套',c:1,t:'s',blk:4,unb:1},
blade:{n:'罪業の刃',c:1,t:'a',dmg:6,und:1},
kstrike:{n:'重荷の一撃',c:2,t:'a',dmg:0,und:4},
ashpile:{n:'積もる灰',c:0,t:'s',hjb:6},
wrath:{n:'重荷の怒り',c:1,t:'a',dmg:0,hjd:7},
burden:{n:'重荷を負う',c:2,t:'p',bd:4,bdd:3},
// ── 灰の罪人・贖い：使用不可を消滅させて力に変える ──
forgive:{n:'赦しの灰',c:0,t:'a',dmg:7,ex:1,bt:1},
redeem:{n:'贖い',c:1,t:'s',blk:6,bx:1,bxi:5},
confess:{n:'告解',c:0,t:'s',blk:6,mkh:2},
pyre:{n:'浄火',c:1,t:'a',mkh:1,bx:99,bxd:7},
baptism:{n:'洗礼',c:1,t:'s',blk:5,mkh:1,bx:99,bxn:99},
rebirth:{n:'罪の転生',c:1,t:'s',mkh:1,bx:2,bxg:1},
ashrain:{n:'聖灰の雨',c:2,t:'a',dmg:8,bnd:4},
atoneoath:{n:'贖罪の誓い',c:2,t:'p',atn:3},
purify:{n:'大浄化',c:3,t:'a',bxa:4,ex:1}
};
// ── カードのテーマ分類（ここが唯一の基準。カードを足すときは、必ずどれかに入れる）──
const THEME={
 poi:['fang','erode','rot','miasma','sedate','harvest','distill','smoke'],// 呪毒
 rea:['fullreact','bloodburst','moonguard','critical','reagent','amp','iso','bigvial'],// 反応
 mul:['twin','flurry','smite','sin','mark','rage','thousand','expose'],// 連撃・筋力（脆弱を含む）
 self:['blood','frenzy','berserk','bloodoath','revenge','last','pain','deadline'],// 捨て身
 blk:['oath','ward','feast','bash','fort','thornshield','purge','vow'],// 守り
 ash:['drain','ashblade','cremate','embers','requiem','cloak','dull','funeral'],// 灰
 ret:['lumen','moonward','tide','fullmoon','moonblade','moonread','canopy','pace'],// 望月
 wane:['vigil','sliver','surge','drawn','bowstance','archer','lastarrow','cycle'],// 弦月
 karma:['imprint', 'fillk', 'flood', 'kcloak', 'blade', 'kstrike', 'ashpile', 'wrath', 'burden'],// 罪業
 atone:['redeem', 'confess', 'pyre', 'baptism', 'rebirth', 'ashrain', 'atoneoath', 'purify'],// 贖い
 '-':['strike','guard','heavy','reap','pact','whisper','brew']// 汎用
};
Object.keys(THEME).forEach(t=>THEME[t].forEach(k=>{if(C[k])C[k].tg=t}));
// ── 強化ルール（強化版の数値は、ここだけで決まる）──
// UP_ADD: 強化で加算する項目。値が関数なら、元のカードを受け取って加算量を返す。
const UP_ADD={dmg:c=>c.hits?1:3,blk:3,poi:2,vuln:1,draw:1,str:1,heal:2,weak:1,gr:1,rx:3,rxr:1,rxb:2,smoke:1,poix:2,harv:1,amp:2,iso:2,mix:1,ld:1,pain:2,thorn:1,cloak:1,gen:1,canopy:1,pcb:1,bal:1,exd:1,exb:1,pcd:1,und:1,bnd:1,bd:2,bxd:2,bxa:1,hjd:2,hjb:2,bdd:2};
// UP_SET: カード別の例外。強化でその値に置き換える（UP_ADD のあとに適用）。関数なら元のカードを受け取って値を返す。
const UP_SET={
 vow:{c:1},archer:{c:0},cycle:{c:1},critical:{c:1},// コスト変更
 bash:{c:c=>Math.max(0,c.c-1)},fort:{c:c=>Math.max(0,c.c-1)},// ブロック参照系はコスト-1
 pact:{self:2},distill:{dist:2},// 自傷を減らす／蒸留を強化版に
 flask:{dmg:c=>c.dmg,pr:3},vapor:{blk:c=>c.blk,pb:3},// 生成カードは数値でなく薬品量が増える
 atoneoath:{atn:2},rebirth:{bx:3},blade:{und:c=>c.und}// 灰の罪人：atoneoath=必要枚数 / rebirth=消滅させる枚数 / blade=und は強化で増やさない（ダメージだけ増える）
};
Object.keys(C).forEach(k=>{const c=C[k],u={...c,n:c.n+'+',u:1};
 for(const f in UP_ADD)if(c[f]){const a=UP_ADD[f];u[f]+=typeof a=='function'?a(c):a}
 if(c.next)u.next=c.next+'+';// 連鎖カードは、次のカードも強化版にする
 const s=UP_SET[k];if(s)for(const f in s)u[f]=typeof s[f]=='function'?s[f](c):s[f];
 C[k+'+']=u});
(window.__loaded=window.__loaded||[]).push('data_cards');
