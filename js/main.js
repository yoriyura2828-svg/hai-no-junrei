/* ===== 起動処理：① 読み込み確認 → ② データ検証 → ③ 起動 =====
   ・各ファイルは末尾で window.__loaded に自分の名前を登録する。構文エラーや途中のエラーで止まると登録されないので、
     「どのファイルが壊れたか」がここで分かる。
   ・致命的な問題（読み込み失敗・実行エラー）があるときは、ゲームを起動せず画面に理由を出す。
   ・データの不整合（登録漏れ・綴り間違い）は警告。通常はコンソールにだけ出し、URLに ?debug=1 を付けたときは画面にも出す。
   ・ここで行うのはデータの検証。コード全体の走査（直接 push・フック名・レリックIDの綴りなど）は tools/check.js が行う。
   ・新しい種類のデータを足したら、validate() に1行足す。 */
(function(){
  var DEBUG = !!window.__DEBUG;
  var EXPECT = ['util','data_cards','data_world','data_relics','data_deep','glossary','rules','engine','fx','ui'];

  function panel(title, lines, fatal){
    var el = document.getElementById('__diag');
    if(!el){
      el = document.createElement('div'); el.id = '__diag';
      el.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;max-height:45vh;overflow:auto;z-index:99999;padding:10px 12px;'
        + 'background:#1b0d0e;border:1px solid #b02a30;color:#e8ddcc;font:12px/1.6 monospace;white-space:pre-wrap;';
      document.body.appendChild(el);
    }
    el.textContent = title + '\n' + lines.map(function(l){ return '・' + l; }).join('\n');
    el.style.borderColor = fatal ? '#b02a30' : '#b8924d';
  }

  // ---- ② データ検証（problems に文字列を足していく）----
  function validate(problems){
    var has = function(o,k){ return Object.prototype.hasOwnProperty.call(o,k); };
    var add = function(m){ problems.push(m); };

    // 必須の関数・データが存在するか（include 漏れ・順序の取り違えの検出）
    var T = {C:typeof C,THEME:typeof THEME,UP_ADD:typeof UP_ADD,UP_SET:typeof UP_SET,
      RL:typeof RL,E:typeof E,GL:typeof GL,DEEP_MAP:typeof DEEP_MAP,DEEP_POOL:typeof DEEP_POOL,DEEP_T:typeof DEEP_T,DEEP_TXT:typeof DEEP_TXT,DEEP_CALL:typeof DEEP_CALL,EVD:typeof EVD,BOSS_RELICS:typeof BOSS_RELICS,RLH:typeof RLH,rhook:typeof rhook,rsum:typeof rsum,rmul:typeof rmul,rany:typeof rany,rcat:typeof rcat,rown:typeof rown,rhookK:typeof rhookK,gainDeep:typeof gainDeep,giftPick:typeof giftPick,deepOpts:typeof deepOpts,descend:typeof descend,MID:typeof MID,ED:typeof ED,EE:typeof EE,EL:typeof EL,ORG:typeof ORG,EV:typeof EV,
      TKIND:typeof TKIND,STAT_G:typeof STAT_G,statSpan:typeof statSpan,POI_MAX:typeof POI_MAX,VIAL_MAX:typeof VIAL_MAX,BXA_MAX:typeof BXA_MAX,GLOSS:typeof GLOSS,THEMEG:typeof THEMEG,termsOf:typeof termsOf,
      DESC:typeof DESC,PLAY:typeof PLAY,PLAY2:typeof PLAY2,PASSIVE:typeof PASSIVE,hook:typeof hook,
      startBattle:typeof startBattle,exhaust:typeof exhaust,play:typeof play,endTurn:typeof endTurn,emit:typeof emit,
      render:typeof render,cardHTML:typeof cardHTML};
    Object.keys(T).forEach(function(k){ if(T[k]==='undefined') add('未定義: ' + k + '（そのファイルが読み込まれていない可能性）'); });
    if(problems.length) return;                       // 土台が無いと以降の検証が意味を持たないので打ち切る
    if(!document.getElementById('app')) add('index.html に <div id="app"> がありません');

    // カード
    var inTheme = {};
    Object.keys(THEME).forEach(function(t){
      THEME[t].forEach(function(k){
        if(!has(C,k)) add('THEME.' + t + ' に存在しないカード: ' + k);
        if(inTheme[k]) add('カード ' + k + ' が複数のテーマに入っています（' + inTheme[k] + ' / ' + t + '）');
        inTheme[k] = t;
      });
    });
    pool().forEach(function(k){ if(!C[k].tg) add('カード ' + k + '（' + C[k].n + '）が THEME に未登録'); });
    Object.keys(C).forEach(function(k){ if(C[k].next && !has(C,C[k].next)) add('カード ' + k + ' の next が存在しません: ' + C[k].next); });

    // 出身（ORG）・レリック（RL）
    Object.keys(ORG).forEach(function(o){
      (ORG[o].th||[]).forEach(function(t){ if(!has(THEME,t)) add('ORG.' + o + '.th の未知のテーマ: ' + t); });
      (ORG[o].deck||[]).forEach(function(k){ if(!has(C,k)) add('ORG.' + o + ' の初期デッキに存在しないカード: ' + k); });
      ['n','g','d','e'].forEach(function(f){ if(!ORG[o][f]) add('ORG.' + o + ' に ' + f + ' が無い'); });
      if(!ORG[o].mk || !ORG[o].mk.s || !ORG[o].mk.n || !ORG[o].mk.c) add('ORG.' + o + ' の mk（踏破の印）が不完全');
    });
    Object.keys(RL).forEach(function(r){ if(RL[r].th && !has(THEME,RL[r].th)) add('RL.' + r + '.th の未知のテーマ: ' + RL[r].th); });

    // 敵・ボス
    Object.keys(E).forEach(function(k){
      ['p','fx'].forEach(function(f){ if(E[k][f] && !has(PASSIVE,E[k][f])) add('敵 ' + k + '.' + f + ' が PASSIVE にありません: ' + E[k][f]); });
      if(!Array.isArray(E[k].mv) || !E[k].mv.length) add('敵 ' + k + ' の行動(mv)がありません');
    });
    // 敵の行動（mv / ph）：未知の t は endTurn の最後の else（脆弱）に落ちて、NaN になるだけでエラーが出ない。ここで拾う。
    // 新しい行動タイプを足したら、MT に「必須の数値フィールド」を足す。
    var MT = {a:['v'], b:['v'], s:['v'], v:['v'], u:['v'], r:['n','cap'], c:['v'], k:['v','w'], w:[], z:[]};
    Object.keys(E).forEach(function(k){
      ['mv','ph'].forEach(function(f){
        var L = E[k][f];
        if(L === undefined) return;                   // mv の有無は上で確認済み。ph は任意
        if(!Array.isArray(L) || !L.length){ add('敵 ' + k + '.' + f + ' が空、または配列ではありません'); return; }
        L.forEach(function(m,i){
          var w = '敵 ' + k + '.' + f + '[' + i + ']';
          if(!m || !has(MT,m.t)){ add(w + ' の行動タイプが未知: ' + (m && m.t)); return; }
          MT[m.t].forEach(function(p){ if(typeof m[p] !== 'number' || isNaN(m[p])) add(w + '（' + m.t + '）に数値の ' + p + ' がありません'); });
          if(m.t==='a' && m.h!==undefined && !(m.h>=1)) add(w + ' の h（ヒット数）が不正: ' + m.h);
        });
      });
      if(E[k].ph && typeof E[k].hp === 'number' && E[k].ps !== undefined && typeof E[k].ps !== 'number') add('敵 ' + k + '.ps が数値ではありません');
      // 時間もつれ・錯乱・巻き戻し・大技：必要なフィールドと組み合わせの確認
      if(E[k].fx==='tangle'){
        if(typeof E[k].pd0 !== 'string') add('敵 ' + k + ' は時間もつれ（tangle）なのに、説明の元文 pd0 がありません');
        if(typeof E[k].tw !== 'number') add('敵 ' + k + ' は時間もつれ（tangle）なのに、tw（初期値0）がありません');
        if(!E[k].ph) add('敵 ' + k + ' は時間もつれ（tangle）なのに、第2形態の ph がありません（もつれは第2形態から働く）');
      }
      if((E[k].dz || E[k].dz2) && !has(C,'daze')) add('敵 ' + k + ' は錯乱を加えるのに、C に daze がありません');
      ['mv','ph'].forEach(function(f){ (E[k][f]||[]).forEach(function(m,i){
        if(m && m.t==='r' && E[k].fx!=='tangle') add('敵 ' + k + '.' + f + '[' + i + '] は巻き戻し（r）なのに、fx が tangle ではありません（HPの履歴が取れない）');
        if(m && m.big && m.t!=='a') add('敵 ' + k + '.' + f + '[' + i + '] の big は攻撃（a）だけに付けます');
      }); });
      // 灰の底の敵の数値フィールド：パッシブが読む値が無いと、無言で働かない
      if(E[k].p==='eye' && (!E[k].eo || typeof E[k].eo.chip !== 'number')) add('敵 ' + k + ' は観測（eye）なのに、eo.chip（罰のダメージ）がありません');
      if(E[k].p==='ambush' && !(E[k].sw > 0)) add('敵 ' + k + ' は奇襲（ambush）なのに、sw（残り回数）がありません');
      if(E[k].ocn && (typeof E[k].ocm !== 'number' || !E[k].ocd)) add('敵 ' + k + ' はゲージ名(ocn)があるのに、上限(ocm)か説明(ocd)がありません');
      // 変貌の手（pm）：ph（第2形態）が無いと使われない。キーの綴り間違いと、数値でない値を拾う。新しい効果を足したら PM にも足す。
      var PM = ['blk','cure','heal','junk','str','sear'];
      if(E[k].pm){
        if(!E[k].ph) add('敵 ' + k + ' に pm があるのに ph がありません（使われません）');
        Object.keys(E[k].pm).forEach(function(p){
          if(PM.indexOf(p) < 0) add('敵 ' + k + '.pm に未知のキー: ' + p);
          else if(typeof E[k].pm[p] !== 'number') add('敵 ' + k + '.pm.' + p + ' が数値ではありません');
        });
        if(E[k].pm.heal !== undefined && !(E[k].pm.heal > 0 && E[k].pm.heal <= 1)) add('敵 ' + k + '.pm.heal は最大HPに対する割合（0〜1）で書きます: ' + E[k].pm.heal);
      }
    });
    Object.keys(ED).forEach(function(b){
      if(!has(E,b)) add('ボス ' + b + ' が E にありません');
      if(!MID[b]) add('ボス ' + b + ' の中ボス(MID)がありません');
      if(!EL[b]) add('ボス ' + b + ' の強敵(EL)がありません');
    });
    [].concat(EE, Object.keys(MID).reduce(function(a,b){ return a.concat(MID[b]); }, []),
              Object.keys(EL).reduce(function(a,b){ return a.concat(EL[b]); }, []))
      .forEach(function(k){ if(!has(E,k)) add('敵リストに、E に無い敵: ' + k); });

    // 灰の底のレリック：専用（bs）・裏限定（dp）・変化後（from）。フラグが無いと、通常の抽選に混ざる
    var inBoss = {};
    Object.keys(BOSS_RELICS).forEach(function(b){
      if(!has(ED,b)) add('BOSS_RELICS に、ED に無いボス: ' + b);
      if(BOSS_RELICS[b].length !== 3) add('BOSS_RELICS.' + b + ' は3つのはずです（3択）');
      BOSS_RELICS[b].forEach(function(r){ inBoss[r] = 1; if(!has(RL,r)) add('BOSS_RELICS.' + b + ' に、RL に無いレリック: ' + r); else if(!RL[r].bs) add('RL.' + r + ' はボス専用なのに bs がありません（通常の抽選に混ざります）'); });
    });
    Object.keys(ED).forEach(function(b){ if(!BOSS_RELICS[b]) add('BOSS_RELICS に、ボス ' + b + ' の専用レリックがありません'); });
    Object.keys(RL).forEach(function(r){
      var d = RL[r];
      if(d.bs && !inBoss[r]) add('RL.' + r + ' は bs なのに、BOSS_RELICS のどこにも入っていません');
      if(d.from && !has(RL,d.from)) add('RL.' + r + '.from が RL にありません: ' + d.from);
      if(d.from && !d.dp) add('RL.' + r + ' は from があるのに dp がありません（通常の抽選に混ざります）');
    });
    if(!Object.keys(RL).some(function(r){ return RL[r].dp && !RL[r].from; })) add('裏限定レリック（dp。from なし）が1つもありません');
    // 灰の底（裏面）：階の構成・敵プール・文章
    if(DEEP_T.length !== DEEP_MAP.length) add('DEEP_T（階の見出し）の数が DEEP_MAP と違います');
    DEEP_MAP.forEach(function(f,i){
      if(!Array.isArray(f.n) || !f.n.length){ add('DEEP_MAP[' + i + '] に道（n）がありません'); return; }
      var need = {};
      f.n.forEach(function(n,j){
        var w = 'DEEP_MAP[' + i + '].n[' + j + ']';
        if(!has(GL,n.t)) add(w + ' の種類が GL にありません: ' + n.t);
        if(n.id && !has(E,n.id)) add(w + ' の敵が E にありません: ' + n.id);
        if(n.p){ if(!has(DEEP_POOL,n.p)) add(w + ' の敵プールが DEEP_POOL にありません: ' + n.p); else need[n.p] = (need[n.p]||0) + 1; }
        if((n.t==='b'||n.t==='e'||n.t==='k'||n.t==='m') && !n.id && !n.p) add(w + ' は戦闘なのに、敵（id か p）がありません');
      });
      Object.keys(need).forEach(function(p){ if(DEEP_POOL[p].length < need[p]) add('DEEP_MAP[' + i + '] は ' + p + ' を ' + need[p] + ' 体引くのに、プールの敵が足りません'); });
    });
    var dl = DEEP_MAP[DEEP_MAP.length-1];
    if(!dl || dl.n.length !== 1 || dl.n[0].t !== 'k') add('DEEP_MAP の最後は、ボス（k）1つのはずです');
    Object.keys(DEEP_POOL).forEach(function(p){ DEEP_POOL[p].forEach(function(k){ if(!has(E,k)) add('DEEP_POOL.' + p + ' に、E に無い敵: ' + k); }); });
    ['dive','stay','arrive','clear','fell'].forEach(function(k){ if(typeof DEEP_TXT[k] !== 'string') add('DEEP_TXT.' + k + ' がありません'); });
    if(typeof DEEP_TXT.fall !== 'function') add('DEEP_TXT.fall が関数ではありません（出身名を受け取る）');
    Object.keys(ED).forEach(function(b){ if(!DEEP_CALL[b]) add('DEEP_CALL に、ボス ' + b + ' の誘いの文がありません'); });
    if(!has(E,'deepboss')) add('E に deepboss（裏ボス）がありません');

    // 出来事（EV）・効果表（DESC / PLAY / PLAY2）・用語集
    [].concat(EV,EVD).forEach(function(v,i){
      if(!v.t || !Array.isArray(v.o) || !v.o.length) { add('EV[' + i + '] の形が不正（t / o）'); return; }
      v.o.forEach(function(o,j){ if(typeof o[0]!=='string' || typeof o[1]!=='function') add('EV「' + v.t + '」の選択肢' + j + ' が [文字列, 関数] ではありません');
        if(o[2]!=null && typeof o[2]!=='function') add('EV「' + v.t + '」の選択肢' + j + ' の無効条件（3番目）が関数ではありません');
        if(o[3]!=null && typeof o[3]!=='function') add('EV「' + v.t + '」の選択肢' + j + ' の見える条件（4番目）が関数ではありません'); });
    });
    [['DESC',DESC],['PLAY',PLAY],['PLAY2',PLAY2]].forEach(function(p){
      p[1].forEach(function(r,i){ if(!Array.isArray(r) || typeof r[1]!=='function') add(p[0] + '[' + i + '] が [条件, 関数] ではありません'); });
    });
    // 戦闘中の「？」の用語（DESC の3番目の要素）：文字列・配列は直接、関数は全カードに当てて、GLOSS に無い用語を拾う
    DESC.forEach(function(r,i){ var t = r[2]; if(t === undefined || typeof t === 'function') return;
      [].concat(t).forEach(function(k){ if(!has(GLOSS,k)) add('DESC[' + i + '] の用語が GLOSS にありません: ' + k); }); });
    Object.keys(C).forEach(function(k){ termsOf(C[k]).forEach(function(g){ if(!has(GLOSS,g)) add('カード ' + k + ' の用語が GLOSS にありません: ' + g); }); });
    Object.keys(THEME).forEach(function(t){
      if(t==='-') return;
      if(!has(THEMEG,t)) add('THEME の ' + t + ' が THEMEG（用語集）にありません');
      else if(!THEMEG[t].s) add('THEMEG.' + t + ' に短縮名 s がありません（カードの種別欄に出る）');
    });
    // 戦闘中の「？」の絞り込み（ui の nowTerms）が直接参照する用語ID
    ['poi','vuln','weak','vial','rx','str','junk','karma','eye','tangle'].forEach(function(k){ if(!has(GLOSS,k)) add('nowTerms が使う用語が GLOSS にありません: ' + k); });

    // ターン終了演出（TKIND）：光らせる状態表示のキー・レリックの参照切れを拾う
    Object.keys(TKIND).forEach(function(k){
      var d = TKIND[k];
      if(d.stat && !has(STAT_G, d.stat)) add('TKIND.' + k + '.stat が STAT_G にありません: ' + d.stat);
      if(d.relic && !has(RL, d.relic)) add('TKIND.' + k + '.relic が RL にありません: ' + d.relic);
    });

    Object.keys(UP_SET).forEach(function(k){ if(!has(C,k)) add('UP_SET に存在しないカード: ' + k); });
    Object.keys(TKIND).forEach(function(k){
      if(['e','me','orbE','orbB'].indexOf(TKIND[k].side) < 0) add('TKIND.' + k + '.side が不正: ' + TKIND[k].side);
    });

    // 敵パッシブのフック名：綴り間違いは「エラーも出ずに発動しない」だけになるのでここで拾う。新しいフックを足したらこの一覧にも足す。
    var HOOKS = ['atkAdd','hitSub','energyPenalty','atkMul','hurtMul','preHit','capHit',
      'onTurnStart','beforeCard','afterCard','onSelfDamage','onHit','onPlayerTurnEnd','onNoPoison','onAdvance','afterAttack','onTurnEnd',
      'preEnd','onSear','refresh','drawPenalty','onDeal'];
    Object.keys(PASSIVE).forEach(function(p){
      Object.keys(PASSIVE[p]).forEach(function(h){ if(HOOKS.indexOf(h) < 0) add('PASSIVE.' + p + ' に未知のフック名: ' + h); });
    });

    // カードのプロパティ名：DESC / PLAY / PLAY2 のどこにも無いキーは、効果が無言で消えるので拾う。
    // 下の配列は「説明文や効果表のキーにならない付随項目」。新しい付随項目を足したときだけ、ここに足す。
    var KNOWN = ['n','c','t','tg','u','starter','x','nr','bt','hits','ex','le','l3e','rf','gen'];
    [DESC, PLAY, PLAY2].forEach(function(tb){ tb.forEach(function(r){ if(typeof r[0] === 'string') KNOWN.push(r[0]); }); });
    Object.keys(C).forEach(function(k){
      Object.keys(C[k]).forEach(function(f){ if(KNOWN.indexOf(f) < 0) add('カード ' + k + ' に未知のプロパティ: ' + f); });
    });

    // ※ コード全体を走査する検査（直接 push・敵HPの直接書き込み・emit/フック名/レリックIDの綴り）は、ブラウザではなく tools/check.js（CIで自動実行）が行う。
    // レリックの効果（data_relics の h）：フック名・形・優先度の重複、移行済みのレリックに残った H() の分岐（二重になる）
    var RHOOKS = ['battleStart','energy','turnStart','turnStartLate','turnEndStart','turnEndPre','turnEndBlock','turnEndHurt','afterAttack','afterPlay',
      'firstHit','hitMul','blockBonus','costFree','forceExhaust','winHeal','bossHp','dazeNeed',
      'onGain','deckAdd','drawBonus','afterUse','junkGained','turnEndFirst','turnEndAfter','carry','winMul','rewardCards','mapOpts','skipCard'];
    window.__lists = {HOOKS: HOOKS, RHOOKS: RHOOKS};   // tools/check.js が、コード中のフック名の綴りを照合するのに使う
    var usedO = {};
    Object.keys(RL).forEach(function(r){
      var h = RL[r].h;
      if(!h){ add('RL.' + r + ' に効果（h）がありません（効果のないレリックなら h:{} と書く）'); return; }
      Object.keys(h).forEach(function(n){
        var v = h[n], f = (typeof v === 'function') ? v : (v && v.f), o = (v && typeof v === 'object') ? v.o : undefined;
        if(RHOOKS.indexOf(n) < 0) add('RL.' + r + '.h に未知のフック名: ' + n);
        if(typeof f !== 'function') add('RL.' + r + '.h.' + n + ' が、関数でも {o, f} でもありません');
        if(o !== undefined){
          if(typeof o !== 'number' || isNaN(o)) add('RL.' + r + '.h.' + n + ' の優先度 o が数値ではありません');
          else { var ok = n + ':' + o; if(usedO[ok]) add('フック ' + n + ' で、優先度 ' + o + ' が重複しています（' + usedO[ok] + ' と ' + r + '）'); else usedO[ok] = r; }
        }
      });
    });
  }

  // ---- ① 読み込み確認 → ② データ検証 ----
  var fatal = [], warn = [];
  window.__fatal = fatal; window.__warn = warn;     // tools/check.js が結果を読む
  var got = window.__loaded || [];
  EXPECT.forEach(function(f){ if(got.indexOf(f) < 0) fatal.push('読み込み失敗: ' + f + '.html（構文エラー／途中で実行エラー／index.html の include 漏れ）'); });
  (window.__errors||[]).forEach(function(m){ fatal.push('実行エラー: ' + m); });
  if(!fatal.length){
    try{ validate(warn); }catch(e){ warn.push('診断の実行中にエラー: ' + e.message); }
  }

  // ---- ③ 起動 ----
  if(fatal.length){
    console.error('[灰の巡礼] 起動できません\n' + fatal.join('\n'));
    panel('起動できませんでした。作業中のファイルを確認してください。', fatal, true);
    return;
  }
  render();
  if(warn.length){
    console.warn('[灰の巡礼] データ診断: ' + warn.length + '件\n' + warn.join('\n'));
    if(DEBUG) panel('データ診断: ' + warn.length + '件（?debug=1 のときだけ画面に出ます）', warn, false);
  }else{
    console.info('[灰の巡礼] 起動OK：' + EXPECT.length + 'ファイル読み込み済み・データ診断に問題なし');
  }
  // 起動後に起きた実行エラーも、デバッグ時は画面に出す
  if(DEBUG) window.addEventListener('error', function(e){ panel('実行エラー', [e.message||'error'], true); });
})();
(window.__loaded=window.__loaded||[]).push('main');
