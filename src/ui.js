/* ちえの もり ―― 画面（ui.js・古い Safari で動く書き方だけ） */
(function (global) {
  'use strict';
  var CM = global.CM, doc = global.document, AG = global.AGAIN;   /* AG＝まちがえたとき の 共通部品（again.js） */
  var S = CM.loadState();          /* きろく */
  var G = null;                    /* いま あそんでいる 1まわり */
  var T = null;                    /* てんせん の 手もと */
  var screen = 'home';

  function el(id) { return doc.getElementById(id); }
  function setText(node, text) { if (node) { node.textContent = text; } }
  function show(id) {
    var ids = ['scr-home', 'scr-play', 'scr-result', 'scr-zukan', 'scr-grown'], i;
    for (i = 0; i < ids.length; i++) { el(ids[i]).style.display = (ids[i] === 'scr-' + id) ? 'block' : 'none'; }
    screen = id;
    if (id === 'home') { checkUpdate(); reloadIfIdle(); }
    global.scrollTo(0, 0);
  }
  function on(id, fn) { var n = el(id); if (n) { n.addEventListener('click', fn, false); } }
  function sizeCanvas(c, w, h) { c.style.width = w + 'px'; c.style.height = h + 'px'; c.setAttribute('width', String(w)); c.setAttribute('height', String(h)); }

  /* ================= あそびの タイルの 絵（v14・字が 読めなくても 絵で えらべる。白い 線の 絵） ================= */
  var GS = 'fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"';
  var GF = 'fill="#fff"';
  var GICON = {
    ten: '<path ' + GS + ' d="M10 38L10 10L24 24L38 10L38 38"/><circle ' + GF + ' cx="10" cy="10" r="4"/><circle ' + GF + ' cx="38" cy="10" r="4"/><circle ' + GF + ' cx="24" cy="24" r="4"/><circle ' + GF + ' cx="10" cy="38" r="4"/><circle ' + GF + ' cx="38" cy="38" r="4"/><circle ' + GF + ' cx="24" cy="10" r="2.5" opacity="0.6"/><circle ' + GF + ' cx="24" cy="38" r="2.5" opacity="0.6"/><circle ' + GF + ' cx="10" cy="24" r="2.5" opacity="0.6"/><circle ' + GF + ' cx="38" cy="24" r="2.5" opacity="0.6"/>',
    kagami: '<path ' + GS + ' stroke-dasharray="4 5" d="M24 5v38"/><path ' + GF + ' d="M19 12v24H6z"/><path ' + GS + ' d="M29 12v24h13z"/>',
    kazoe: '<circle ' + GF + ' cx="13" cy="14" r="7"/><path ' + GF + ' d="M35 6l8 14H27z"/><rect ' + GF + ' x="6" y="28" width="13" height="13" rx="2"/><circle ' + GS + ' cx="35" cy="34" r="7"/>',
    shiso: '<path ' + GF + ' d="M24 30l8 12H16z"/><path ' + GS + ' stroke-width="4" d="M5 34L43 22"/><circle ' + GF + ' cx="11" cy="24" r="7"/><rect ' + GS + ' x="32" y="9" width="10" height="10" rx="2"/>',
    tonneru: '<path ' + GF + ' d="M8 42V24a16 16 0 0 1 32 0v18h-9V25a7 7 0 0 0-14 0v17z"/><path ' + GS + ' d="M2 14h8M6 10l4 4-4 4"/><circle ' + GF + ' cx="24" cy="36" r="4"/>',
    onaji: '<rect ' + GF + ' x="4" y="8" width="8" height="8" rx="1.5"/><rect ' + GF + ' x="4" y="18" width="8" height="8" rx="1.5"/><rect ' + GF + ' x="14" y="18" width="8" height="8" rx="1.5"/><rect ' + GF + ' x="26" y="22" width="8" height="8" rx="1.5"/><rect ' + GF + ' x="26" y="32" width="8" height="8" rx="1.5"/><rect ' + GF + ' x="36" y="32" width="8" height="8" rx="1.5"/><path ' + GS + ' d="M30 8h10M30 14h10"/>',
    kasane: '<rect ' + GS + ' x="6" y="6" width="24" height="24" rx="4"/><rect ' + GF + ' opacity="0.85" x="18" y="18" width="24" height="24" rx="4"/>',
    kisetsu: '<circle ' + GF + ' cx="24" cy="12" r="7"/><circle ' + GF + ' cx="12" cy="21" r="7"/><circle ' + GF + ' cx="36" cy="21" r="7"/><circle ' + GF + ' cx="17" cy="35" r="7"/><circle ' + GF + ' cx="31" cy="35" r="7"/><circle fill="#ffd33d" cx="24" cy="24" r="6"/>',
    kotoba: '<path ' + GF + ' d="M8 6h32a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H22l-10 9v-9H8a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z"/><circle fill="#d9912a" cx="14" cy="20" r="3.5"/><circle fill="#d9912a" cx="24" cy="20" r="3.5"/><circle fill="#d9912a" cx="34" cy="20" r="3.5"/>',
    ohanashi: '<path ' + GF + ' d="M24 12C19 8 11 7 4 9v28c7-2 15-1 20 3z"/><path ' + GS + ' d="M24 12c5-4 13-5 20-3v28c-7-2-15-1-20 3z"/>',
    mix: '<circle ' + GF + ' cx="13" cy="13" r="8"/><rect ' + GF + ' x="27" y="5" width="16" height="16" rx="3"/><path ' + GF + ' d="M13 27l9 16H4z"/><path ' + GF + ' d="M35 26l2.8 6 6.5.9-4.7 4.5 1.1 6.4L35 40.8l-5.700 3 1.1-6.4-4.7-4.5 6.5-.9z"/>'
  };
  function gIcon(id) { return '<span class="gi"><svg viewBox="0 0 48 48" aria-hidden="true">' + (GICON[id] || '') + '</svg></span>'; }
  function lvDots(level) { var i, t = '<span class="lv">'; for (i = 1; i <= 3; i++) { t += '<i' + (i <= level ? ' class="on"' : '') + '></i>'; } return t + '</span>'; }
  function ku(name) { try { return global.KU && global.KU[name] ? global.KU : null; } catch (e) { return null; } }

  /* ================= はじめの がめん ================= */
  function renderHome() {
    var who = S.name ? S.name + ' の' : '', stage = CM.stageOf(S.cLeaves), pic = CM.picById(CM.nextPicId(S)) || CM.PICS[S.cIndex % CM.PICS.length];
    var next = CM.nextRankAt(S.total), need = CM.GROW[3] - S.cLeaves, i, g, st, box = el('genre-list'), b;
    setText(el('home-rank'), who + ' ' + CM.rankOf(S.total));
    setText(el('home-leaves'), (next !== null ? 'つぎの かんむりまで あと ' + (next - S.total) + 'まい' : 'いちばん うえの かんむり！'));
    setText(el('home-stage'), CM.STAGE_NAME[stage] + (stage === 3 ? '' : '・あと ' + need + 'まい'));
    if (ku('meter')) { global.KU.meter(el('home-meter'), S.cLeaves / CM.GROW[3], 'はっぱ ' + Math.min(S.cLeaves, CM.GROW[3]) + '／' + CM.GROW[3]); }
    setText(el('home-creature'), stage >= 2 ? pic.name + ' に なるかな？' : 'なにに なるかな？');
    CM.paintStage(el('home-egg'), stage, pic.id);
    setText(el('home-zukan-count'), 'ずかん ' + zTotal() + 'ひき');
    setText(el('home-ver'), 'v' + CM.APP_VERSION);
    box.innerHTML = '';
    for (i = 0; i < CM.GENRES.length; i++) {
      g = CM.GENRES[i]; st = S.g[g.id];
      b = doc.createElement('button'); b.className = 'gbtn g-' + g.id + (g.id === S.lastGenre ? ' g-rest' : ''); b.setAttribute('data-g', g.id);
      if (g.id === S.lastGenre) { b.setAttribute('data-rest', '1'); }   /* さっき えらんだ 型＝つづけては えらべない（しげ指示 12/19・まぜまぜは いつでも） */
      b.innerHTML = gIcon(g.id) + '<b>' + g.name + '</b>' + (g.id === S.lastGenre ? '<span class="lv">つぎは ほかの</span>' : lvDots(st.level));
      box.appendChild(b);
    }
    b = doc.createElement('button'); b.className = 'gbtn g-mix'; b.setAttribute('data-g', 'mix');
    b.innerHTML = gIcon('mix') + '<b>まぜまぜ</b><span class="lv"></span>';
    box.appendChild(b);
  }

  /* ================= あそぶ ================= */
  /* おはなし＝1つの おはなしに もんだいが 2〜4つ ついてくる（parts）。ならべて 1問ずつ 出す */
  function pushQ(qs, q) { var i; if (q.parts) { for (i = 0; i < q.parts.length; i++) { qs.push(q.parts[i]); } } else { qs.push(q); } }
  function startRound(gid) {
    var i, qs = [], order, lv, n;
    freshen();   /* 始める 前に 新しい 記録が ないか 読みなおす（12/21） */
    if (gid !== 'mix' && gid === S.lastGenre) { return; }   /* 同じ 型を つづけて えらばない */
    S.lastGenre = (gid === 'mix') ? '' : gid; CM.saveState(S);   /* まぜまぜを はさめば また えらべる（つづけて ではない） */
    if (gid === 'mix') {
      order = [];
      while (order.length < S.perRound) { order = order.concat(CM.shuffle(CM.GENRES).map ? CM.shuffle(CM.GENRES).map(function (g) { return g.id; }) : []); }
      for (i = 0; i < S.perRound; i++) { pushQ(qs, CM.makeQuestion(order[i], S.g[order[i]].level)); }
    } else {
      lv = S.g[gid].level;
      n = (gid === 'ohanashi') ? Math.max(1, Math.round(S.perRound / 2.5)) : S.perRound;   /* おはなしは 2つ（10問なら 4つ） */
      for (i = 0; i < n; i++) { pushQ(qs, CM.makeQuestion(gid, lv)); }
    }
    G = { gid: gid, qs: qs, idx: 0, ok: 0, firstOk: 0, leaves: 0, tries: 0, done: false, streak: 0, hint: false, planned: qs.length };
    show('play');
    renderQuestion();
  }

  /* ================= 制限時間（へっていく ぼう）================= */
  var TM = { on: true, total: 0, left: 0, timer: null };
  function stopTimer() { if (TM.timer) { global.clearInterval(TM.timer); TM.timer = null; } }
  function paintTimer() {
    var bar = el('tbar'), r = TM.total > 0 ? TM.left / TM.total : 0;
    el('tbar-fill').style.width = Math.max(0, Math.min(100, r * 100)) + '%';
    setText(el('tbar-txt'), 'のこり ' + Math.ceil(TM.left) + ' びょう');
    bar.className = 'tbar' + (r <= 0.25 ? ' low' : (r <= 0.5 ? ' mid' : ''));
  }
  function startTimer(sec) {
    stopTimer();
    el('tbar').style.display = TM.on ? 'block' : 'none';
    if (!TM.on) { return; }
    TM.total = sec; TM.left = sec; paintTimer();
    TM.timer = global.setInterval(function () {
      TM.left -= 0.25;
      if (TM.left <= 0) { TM.left = 0; paintTimer(); stopTimer(); onTimeout(); return; }
      paintTimer();
    }, 250);
  }
  /* じかんぎれ＝まちがい 1回と おなじ あつかい（1回目＝あとで もう いちど／もう いちど の ときは こたえ）。ばつは ない */
  function onTimeout() {
    var q;
    if (!G || G.done || screen !== 'play') { return; }
    q = G.qs[G.idx];
    if (!q.retry && !q.extra) { firstMiss(q, 'じかんだよ！ '); return; }
    G.tries++; G.streak = 0;
    revealAnswer(q, 'じかんだよ。');
  }
  /* 1回目の まちがい＝この 問題は ここで おわり。あとで もう いちど（しくみは 共通部品 again.js） */
  function firstMiss(q, head) {
    var g = G, i = G.idx;
    G.tries++; G.streak = 0; G.done = true; stopTimer();
    CM.snd.play('oshii');
    AG.put(G.qs, G.idx, function (x) { return x.partIdx > 0 && !x.retry; },
      function () { return q.g === 'ohanashi' ? null : CM.makeQuestion(q.g, q.level); });   /* おはなしは もう いちど きく 時間が あいだに なる */
    setText(el('msg'), head + AG.MSG);
    el('msg').className = 'msg warn';
    AG.later(function () { el('next-btn').style.display = 'inline-block'; }, 1200, function () { return G === g && G.idx === i && G.done; });
  }
  /* もう いちど でも まちがえた＝解き方つきの 答え（例題） */
  function revealAnswer(q, head) {
    var nodes, k;
    G.done = true; stopTimer();
    CM.snd.play('kotae');
    if (q.kind === 'tap') {
      T.set = {}; T.cur = null; T.ghost = false;
      for (k in q.model) { if (q.model.hasOwnProperty(k)) { T.set[k] = q.model[k]; } }
      paintTen();
      setText(el('msg'), head + 'こたえは これ。はじめの てんの ばしょを よく みてね。');
    } else {
      nodes = choiceNodes();
      nodes[q.answerIndex].className += ' right';
      setText(nodes[q.answerIndex].getElementsByClassName('mark')[0], '✓ こたえ');
      setText(el('msg'), head + 'こたえは これ。' + whyText(q));
    }
    el('msg').className = 'msg warn';
    el('next-btn').style.display = 'inline-block';
  }
  /* おはなしの 箱＝はじめの もんだいの まえ（と、ヒントの とき）に 出す */
  function showStory(q, again) {
    var box = el('story-box');
    setText(el('story-text'), q.storyText);
    box.style.display = 'block';
    el('q-box').style.display = again ? qBoxDisp() : 'none';
    el('choices').style.display = again ? '' : 'none';
    el('story-go').style.display = again ? 'none' : 'inline-block';
    CM.snd.say(q.storyText);
  }
  /* 問題文を 出さない（v15）＝絵の ない 問題（ことばの はじまり・おわり、おはなし）は 問題の わくごと かくす（からの わくを 見せない） */
  function qBoxDisp() { var q = G && G.qs ? G.qs[G.idx] : null; return (q && !q.imgStem && (q.g === 'kotoba' || q.g === 'ohanashi')) ? 'none' : ''; }
  function hideStory() { el('story-box').style.display = 'none'; el('q-box').style.display = qBoxDisp(); el('choices').style.display = ''; }
  function storyGo() {
    var q = G.qs[G.idx];
    hideStory();
    CM.snd.say(CM.questionText(q));
    startTimer(CM.timeFor(q));
  }

  function stemSize(q) {
    if (q.g === 'tonneru') { return [440, 300]; }
    if (q.g === 'kasane') { return [440, 190]; }
    if (q.g === 'shiso') { return [340, 300]; }
    if (q.g === 'kazoe') { return [320, 300]; }
    return [270, 270];
  }
  function paintStem(q, canvas) {
    var h = !!(G && G.hint);
    if (q.g === 'ten') { CM.paintDotFig(canvas, q.n, q.model, {}); }
    else if (q.g === 'kagami') { CM.paintKagamiStem(canvas, q, h); }
    else if (q.g === 'kazoe') { CM.paintKazoe(canvas, q, h); }
    else if (q.g === 'shiso') { CM.paintShiso(canvas, q, h); }
    else if (q.g === 'tonneru') { CM.paintTonneru(canvas, q, h); }
    else if (q.g === 'onaji') { CM.paintGridFig(canvas, q.base, 0); }
    else if (q.g === 'kasane') { CM.paintKasaneStem(canvas, q, h); }
  }
  function paintChoice(q, i, canvas) {
    if (q.g === 'kagami' || q.g === 'kasane') { CM.paintDotFig(canvas, q.n, q.choices[i], {}); }
    else if (q.g === 'onaji') { CM.paintGridFig(canvas, q.choices[i], 0); }
    else if (q.g === 'shiso') { CM.paintShape(canvas, q.choices[i]); }
  }

  function imgTag(id) { return '<img class="cimg" src="img/' + id + '.png" alt="">'; }
  function paintStemHtml(q) {
    var h = el('q-stem-html'), s = '';
    if (q.g === 'kotoba' && q.sub === 'shiritori') {
      s = imgTag(q.chain[0]) + '<span class="arrow">→</span>' + imgTag(q.chain[1]) + '<span class="arrow">→</span><span class="qmark">？</span>';
      h.className = 'stem-html chain';
    } else {
      s = imgTag(q.stem);
      h.className = 'stem-html';
    }
    h.innerHTML = s;
  }
  function renderQuestion() {
    var q = G.qs[G.idx], box = el('choices'), i, c, wrap, lab, g = CM.genreById(q.g), sz = stemSize(q), stem = el('q-stem'), ord, j;
    G.tries = q.retry ? 1 : 0; G.done = false; G.hint = !!q.retry;   /* もう いちど＝ヒントを はじめから・あえば 1まい */
    AG.stop();
    stopTimer(); hideStory();
    setText(el('play-genre'), g.name + '（' + CM.LEVEL_NAME[q.level] + '）' + (q.retry ? '・もう いちど' : (q.extra ? '・にた もんだい' : '')) + (q.nParts && !q.retry ? '・' + (q.partIdx + 1) + '／' + q.nParts : ''));
    setText(el('play-no'), (G.idx + 1) + ' ／ ' + G.qs.length + ' もんめ');
    if (ku('dots')) { global.KU.dots(el('play-dots'), G.qs.length, G.idx); }
    setText(el('q-text'), CM.questionText(q));
    if (q.imgStem) {
      stem.style.display = 'none'; el('q-stem-html').style.display = 'block'; paintStemHtml(q);
      el('q-stem-wrap').className = 'qstem square';
    } else if (q.g === 'kotoba' || q.g === 'ohanashi') {
      stem.style.display = 'none'; el('q-stem-html').style.display = 'none';
      el('q-stem-wrap').className = 'qstem square';
    } else {
      stem.style.display = 'block'; el('q-stem-html').style.display = 'none';
      sizeCanvas(stem, sz[0], sz[1]);
      el('q-stem-wrap').className = 'qstem ' + (sz[0] > sz[1] * 1.3 ? 'wide' : 'square');
      paintStem(q, stem);
    }
    box.innerHTML = '';
    el('ten-box').style.display = 'none';
    box.style.display = '';
    if (q.kind === 'tap') {
      box.style.display = 'none';
      el('ten-box').style.display = 'block';
      sizeCanvas(el('ten-canvas'), 300, 300);   /* 見た目の大きさを固定（固定しないと きめこまかい画面で 描くたびに育つ） */
      T = { cur: null, set: {}, hist: [], ghost: !!q.retry };
      paintTen();
      setText(el('msg'), q.retry ? AG.HEAD + CM.hintText(q) : 'てんを じゅんばんに タップして、ひだりと おなじ かたちに してね');
    } else {
      ord = q.retry ? AG.order(q.choices.length, q.answerIndex, CM.shuffle) : null;   /* もう いちど＝こたえの 場所を かえる（中の 番号 data-i は そのまま） */
      for (j = 0; j < q.choices.length; j++) {
        i = ord ? ord[j] : j;
        wrap =doc.createElement('div'); wrap.className = 'choice' + (q.numeric ? ' choice-num' : (q.shapeChoices ? ' choice-shape' : (q.imgChoices ? ' choice-img' : ''))); wrap.setAttribute('data-i', String(i));
        if (q.numeric) { wrap.innerHTML = '<div class="cnum">' + q.choices[i] + '</div>'; }
        else if (q.imgChoices) { wrap.innerHTML = imgTag(q.choices[i]); }
        else { c = doc.createElement('canvas'); c.className = 'cv'; sizeCanvas(c, q.shapeChoices ? 110 : 150, q.shapeChoices ? 110 : 150); wrap.appendChild(c); }
        lab = doc.createElement('div'); lab.className = 'mark'; wrap.appendChild(lab);
        box.appendChild(wrap);
      }
      paintChoices();
      setText(el('msg'), q.retry ? AG.HEAD + CM.hintText(q) : 'どれかな？ タップしてね');
    }
    el('msg').className = 'msg';
    el('next-btn').style.display = 'none';
    AG.hold(box, q.retry ? 2000 : 500, !!q.retry);
    if (q.g === 'ohanashi' && (q.partIdx === 0 || q.retry)) { showStory(q, false); return; }   /* おはなしを きいてから（よみあげ＋タイマーは「きいたよ」の あと） */
    CM.snd.say(CM.questionText(q));
    startTimer(CM.timeFor(q));
  }
  function paintChoices() {
    var q = G.qs[G.idx], nodes = choiceNodes(), i, cv;
    for (i = 0; i < nodes.length; i++) { cv = nodes[i].getElementsByTagName('canvas')[0]; if (cv) { paintChoice(q, i, cv); } }
  }
  function choiceNodes() { return AG.nodes(el('choices').getElementsByClassName('choice')); }   /* 中の 番号の じゅん */

  function gotRight() {
    var leaves = (G.tries === 0) ? 2 : 1, bonus = '', q = G.qs[G.idx];
    G.done = true; stopTimer();
    if (!q.extra) { G.ok++; }   /* はさんだ にた もんだい は 数えない */
    if (G.tries === 0) { G.streak++; if (!q.extra) { G.firstOk++; } } else { G.streak = 0; }
    if (G.streak >= 3) { leaves += 1; bonus = '（3もん れんぞく！ ボーナス ＋1）'; CM.snd.play('combo'); } else { CM.snd.play(G.tries === 0 ? 'ok' : 'ok2'); }
    G.leaves += leaves;
    setText(el('msg'), 'せいかい！ ' + (G.tries === 0 ? CM.praise() + '。' : 'なおせたね。' + againWhy(q)) + 'はっぱ ' + leaves + 'まい ' + bonus);
    el('msg').className = 'msg good';
    el('next-btn').style.display = 'inline-block';
  }
  function onChoice(i) {
    var q = G.qs[G.idx], nodes = choiceNodes(), node = nodes[i];
    if (G.done || q.kind === 'tap') { return; }
    if (i === q.answerIndex) {
      node.className += ' right';
      setText(node.getElementsByClassName('mark')[0], '✓ せいかい');
      gotRight();
      if (ku('sparkle')) { global.KU.sparkle(node); }   /* こたえた あとの 小さな 粒（K27・10個） */
    } else {
      node.className += ' wrong';
      setText(node.getElementsByClassName('mark')[0], '！ ちがう');
      if (!q.retry && !q.extra) { firstMiss(q, 'おしい！ '); return; }
      G.tries++; G.streak = 0;
      revealAnswer(q, '');
    }
  }
  /* もう いちど で あえた ときも わけを 見せる（たまたま あたった だけで おわらせない）。わけの 文が ある 型だけ */
  function againWhy(q) { return (q.g === 'kagami' || q.g === 'onaji' || q.g === 'kasane' || q.kind === 'tap') ? '' : whyText(q) + '。'; }
  function whyText(q) {
    if (q.g === 'kazoe') { return CM.SHAPE_NAMES[q.target] + ' は ' + q.answer + 'こ あったよ'; }
    if (q.g === 'tonneru') { return 'はじめ ' + q.start + 'こ → ' + q.answer + 'こ'; }
    if (q.g === 'shiso') { return 'おもい じゅんに ' + shapeList(q.order) + ' だよ'; }
    if (q.g === 'kisetsu' || q.g === 'kotoba' || q.g === 'ohanashi') { return CM.whyTextImg(q); }
    return 'つぎは よく みて えらんでみよう';
  }
  function shapeList(arr) { var i, s = []; for (i = 0; i < arr.length; i++) { s.push(CM.SHAPE_NAMES[arr[i]]); } return s.join('・'); }

  /* ================= てんせん（点を タップして かく） ================= */
  /* もう いちど の おてほん＝半分だけ（ぜんぶ なぞれると かんがえなくて すむ） */
  function halfModel(q) {
    var o = {}, k, ks = [], i;
    for (k in q.model) { if (q.model.hasOwnProperty(k)) { ks.push(k); } }
    ks.sort();
    for (i = 0; i < Math.ceil(ks.length / 2); i++) { o[ks[i]] = q.model[ks[i]]; }
    return o;
  }
  function paintTen() {
    var q = G.qs[G.idx], canvas = el('ten-canvas'), c = CM.setupCanvas(canvas), s = Math.min(c.w, c.h), m, cur;
    c.ctx.fillStyle = CM.COL.kami; c.ctx.fillRect(0, 0, c.w, c.h);
    c.ctx.strokeStyle = CM.COL.sumi; c.ctx.lineWidth = 3; c.ctx.strokeRect(1.5, 1.5, c.w - 3, c.h - 3);
    if (T.ghost) { CM.drawDots(c.ctx, q.n, s, halfModel(q), { color: '#bcdcf5', lw: 10, dots: false }); }
    m = CM.drawDots(c.ctx, q.n, s, T.set, { color: CM.COL.ao, dotColor: CM.COL.sumi, lw: 6 });
    if (T.cur) {
      cur = T.cur;
      c.ctx.beginPath(); c.ctx.arc(m.pad + cur[0] * m.step, m.pad + cur[1] * m.step, 11, 0, Math.PI * 2);
      c.ctx.strokeStyle = CM.COL.daidai; c.ctx.lineWidth = 4; c.ctx.stroke();
    }
    T.geom = m;
  }
  function tenTap(ev) {
    var canvas = el('ten-canvas'), rect = canvas.getBoundingClientRect(), x, y, q = G.qs[G.idx], m = T.geom, px, py, i, j, best = null, bd = 1e9, d, segs, added = [], k, t;
    if (G.done) { return; }
    t = (ev.changedTouches && ev.changedTouches[0]) || ev;
    x = t.clientX - rect.left; y = t.clientY - rect.top;
    for (i = 0; i < q.n; i++) { for (j = 0; j < q.n; j++) { px = m.pad + i * m.step; py = m.pad + j * m.step; d = (px - x) * (px - x) + (py - y) * (py - y); if (d < bd) { bd = d; best = [i, j]; } } }
    if (bd > (m.step * 0.45) * (m.step * 0.45)) { return; }
    CM.snd.play('dot');
    if (!T.cur) { T.cur = best; paintTen(); return; }
    if (T.cur[0] === best[0] && T.cur[1] === best[1]) { return; }
    segs = CM.unitSegs(T.cur, best);
    if (segs === null) { setText(el('msg'), 'たて・よこ・ななめに まっすぐ つなげてね'); el('msg').className = 'msg warn'; return; }
    for (i = 0; i < segs.length; i++) { k = CM.segKey(segs[i][0], segs[i][1]); if (!T.set[k]) { T.set[k] = segs[i]; added.push(k); } }
    T.hist.push({ from: T.cur, keys: added });
    T.cur = best;
    paintTen();
  }
  function tenUndo() {
    var h, i;
    if (G.done || !T.hist.length) { if (!G.done) { T.cur = null; paintTen(); } return; }
    h = T.hist.pop();
    for (i = 0; i < h.keys.length; i++) { delete T.set[h.keys[i]]; }
    T.cur = h.from; paintTen();
  }
  function tenClear() { if (G.done) { return; } T.set = {}; T.hist = []; T.cur = null; paintTen(); }
  function tenLift() { if (G.done) { return; } T.cur = null; paintTen(); }
  function tenCheck() {
    var q = G.qs[G.idx], sig = CM.segSetSig(T.set), n = 0, k;
    if (G.done) { return; }
    for (k in T.set) { if (T.set.hasOwnProperty(k)) { n++; } }
    if (n === 0) { setText(el('msg'), 'まだ なにも かいていないよ'); el('msg').className = 'msg warn'; return; }
    if (sig === q.modelSig) { T.cur = null; paintTen(); gotRight(); if (ku('sparkle')) { global.KU.sparkle(el('ten-canvas')); } return; }
    if (!q.retry && !q.extra) { firstMiss(q, 'おしい！ '); return; }
    G.tries++; G.streak = 0;
    revealAnswer(q, '');
  }

  function onNext() {
    G.idx++;
    if (G.idx >= G.qs.length) { finishRound(); return; }
    renderQuestion();
  }

  function finishRound() {
    var events, i, lines = [], stars = '', adultId = null, st, newLv, gname;
    if (G.gid === 'mix') { st = S.mix; gname = 'まぜまぜ'; }
    else { st = S.g[G.gid]; gname = CM.genreById(G.gid).name; }
    st.rounds++; st.q += G.planned; st.ok += G.ok;
    if (G.gid !== 'mix') {
      newLv = CM.nextLevel(st.level, G.firstOk, G.planned);   /* 分母は 予定の 問題数・1回目で あえた 数だけ */
      if (newLv > st.level) { lines.push(gname + ' が「' + CM.LEVEL_NAME[newLv] + '」に あがった！'); }
      if (newLv < st.level) { lines.push('つぎは「' + CM.LEVEL_NAME[newLv] + '」で れんしゅう'); }
      st.level = newLv;
    }
    events = CM.addLeaves(S, G.leaves);
    CM.saveState(S);
    for (i = 0; i < events.length; i++) { if (events[i].kind === 'adult') { zlSync(); break; } }   /* 見つけた ときに 送る（届かなければ 次に 開いた とき） */
    for (i = 0; i < G.planned; i++) { stars += (i < G.firstOk) ? '★' : (i < G.ok ? '☆' : '・'); }
    setText(el('res-title'), G.ok === G.planned ? 'ぜんぶ せいかい！' : 'おつかれさま！');
    el('res-again').style.display = (G.gid === 'mix') ? '' : 'none';   /* 同じ 型を つづけて えらばない（しげ指示 12/19） */
    setText(el('res-score'), gname + '：' + G.planned + 'もんちゅう ' + G.ok + 'もん せいかい');
    setText(el('res-stars'), stars);
    if (ku('stars')) { global.KU.stars(el('res-stars'), G.firstOk, G.ok, G.planned); }   /* 字は 同じ ★☆・。1つずつ 出す */
    if (ku('meter')) { global.KU.meter(el('res-meter'), adultIdOf(events) ? 1 : S.cLeaves / CM.GROW[3], adultIdOf(events) ? 'うまれた！' : 'はっぱ ' + Math.min(S.cLeaves, CM.GROW[3]) + '／' + CM.GROW[3]); }
    setText(el('res-leaves'), 'はっぱ ＋' + G.leaves + 'まい（ぜんぶで ' + S.total + 'まい）');
    for (i = 0; i < events.length; i++) {
      if (events[i].kind === 'stage') { lines.push(CM.STAGE_NAME[events[i].stage] + ' に なった！'); }
      if (events[i].kind === 'adult') { adultId = events[i].id; lines.push(CM.picById(events[i].id).name + ' が うまれた！ ずかんに はいったよ'); }
      if (events[i].kind === 'lap') { lines.push('ぜんぶの いきものが そろった！ ' + events[i].lap + 'しゅうめ'); }
    }
    CM.snd.play(G.ok === G.planned ? 'perfect' : 'round');
    if (adultId || events.length) { CM.snd.play('grow', G.ok === G.planned ? 1.5 : 1.1); }
    if (lines.length === 0) { lines.push(CM.STAGE_NAME[CM.stageOf(S.cLeaves)] + ' が そだっているよ（せいちゅうまで あと ' + (CM.GROW[3] - S.cLeaves) + 'まい）'); }
    setText(el('res-events'), lines.join(' ／ '));
    /* うまれた ときは その場で 大きく 見せる（ずかんに 入った絵＝けっかの 画面で すぐ 見える） */
    el('res-card').className = 'res' + (adultId ? ' born' : '');
    sizeCanvas(el('res-egg'), adultId ? 200 : 150, adultId ? 200 : 150);
    lastRes = adultId ? { stage: 3, id: adultId } : { stage: CM.stageOf(S.cLeaves), id: CM.nextPicId(S) };
    CM.paintStage(el('res-egg'), lastRes.stage, lastRes.id);
    stopTimer();
    show('result');
    if (adultId && ku('confetti')) { global.KU.confetti(); }   /* 大きな 達成（うまれた）だけ 紙ふぶき（K27） */
  }
  function adultIdOf(events) { var i; for (i = 0; i < events.length; i++) { if (events[i].kind === 'adult') { return events[i].id; } } return null; }

  /* ================= ずかん ================= */
  /* ずかん（v13＝108ひき）＝なかま（ZL.CATS の 5つ）で きりかえる。1つの なかまは 1がめん（よこおき・9れつ×4だん＝36ます・いちばん 多い なかまは 35ひき）。はじめは カブトムシ */
  var Z = { cat: '', all: false };   /* cat＝いま 見ている なかま・all＝おとなのひと の「ぜんぶ みる」（記録は 変えない） */
  /* ずかんの 並び＝甲虫44種＋そのほか 64（CM.zukanAll・6本 共通）。色に なるのは 自分で 見つけた（回数）か、ほかの アプリで 見つけた 控え（1） */
  function zOwn(id) { var c, n = 0; for (c = 0; c < S.zukan.length; c++) { if (S.zukan[c] === id) { n++; } } return n; }
  function zGot(id) {
    var n = zOwn(id);
    try { if (!n && global.ZL && global.ZL.has(S.zl, id)) { n = 1; } } catch (e) { /* なくても */ }
    return n;
  }
  function zCount() { var i, n = 0, a = CM.zukanAll(); for (i = 0; i < a.length; i++) { if (zGot(a[i].id)) { n++; } } return n; }
  /* はじめの がめんの「ずかん N ひき」＝自分の 回数（2しゅうめも 数える）＋ほかの アプリだけで 見つけた 虫（へらない） */
  function zTotal() { var i, n = S.zukan.length, a = CM.zukanAll(); for (i = 0; i < a.length; i++) { if (!zOwn(a[i].id) && zGot(a[i].id)) { n++; } } return n; }
  /* なかまの 一覧（共通の 部品 ZL.CATS）。部品が 無い ときは 空＝きりかえ なしで 全部 並べる */
  function zCats() { try { return (global.ZL && global.ZL.CATS && global.ZL.catOf) ? global.ZL.CATS : []; } catch (e) { return []; } }
  /* 1つの なかまの いきもの＝CM.zukanAll の 中の 位置（並びは 共通の ZL.ALLOW の まま）。cat が 空なら 全部 */
  function zList(cat) {
    var all = CM.zukanAll(), out = [], i;
    for (i = 0; i < all.length; i++) { if (!cat || global.ZL.catOf(all[i].id) === cat) { out.push(i); } }
    return out;
  }
  /* なかまの ボタン 5つ＝なまえ と「もっている 数／その なかまの 数」。えらんでいる なかまは 色＋ふとい わく＋したの せん（class on）。
     ボタンは 1回だけ 作り、あとは 字と 印だけ 変える（押した 手ごたえの もどる 動きを 切らない）。字だけを 入れる＝押した 音（tap）が 鳴る */
  function zTabs() {
    var box = el('zukan-tabs'), cats = zCats(), all = CM.zukanAll(), bs, i, k, b, list, n;
    if (!box) { return; }
    bs = box.getElementsByTagName('button');
    if (bs.length !== cats.length) {
      box.innerHTML = '';
      for (i = 0; i < cats.length; i++) {
        b = doc.createElement('button'); b.id = 'ztab-' + cats[i][0]; b.className = 'ztab'; b.setAttribute('data-c', cats[i][0]);
        box.appendChild(b);
      }
      bs = box.getElementsByTagName('button');
    }
    for (i = 0; i < cats.length; i++) {
      list = zList(cats[i][0]); n = 0;
      for (k = 0; k < list.length; k++) { if (zGot(all[list[k]].id)) { n++; } }
      setText(bs[i], cats[i][1] + ' ' + n + '／' + list.length);
      if (cats[i][0] === Z.cat) { addCls(bs[i], 'on'); } else { delCls(bs[i], 'on'); }
    }
  }
  function zPick(cat) { Z.cat = cat; closeBig(); renderZukan(); }
  function renderZukan() {
    var box = el('zukan-list'), i, k, pic, card, got, cv, all = CM.zukanAll(), cats = zCats(), list, found = false;
    for (i = 0; i < cats.length; i++) { if (cats[i][0] === Z.cat) { found = true; } }
    if (!found) { Z.cat = cats.length ? cats[0][0] : ''; }
    list = zList(Z.cat);
    box.innerHTML = '';
    for (k = 0; k < list.length; k++) {
      i = list[k];
      pic = all[i];
      got = zGot(pic.id);
      if (Z.all && !got) { got = 1; }
      /* もっている 1ぴき＝ボタン（タップで おおきな え＋かいせつ）。まだの わくは ひらかない（K9＝予告で つらない） */
      card = doc.createElement(got ? 'button' : 'div'); card.className = 'zcard' + (got ? '' : ' none');
      if (got) { card.setAttribute('data-z', String(i)); card.onclick = openBig; }
      cv = doc.createElement('canvas'); sizeCanvas(cv, 76, 76); card.appendChild(cv);
      card.appendChild(doc.createElement('div')).textContent = got ? pic.name + (got > 1 ? ' ×' + got : '') : '？？？';
      box.appendChild(card);
      CM.paintStage(cv, got ? 3 : 0, pic.id);
    }
    zTabs();
    setText(el('zukan-total'), Z.all ? 'ぜんぶ みる' : zCount() + '／' + all.length + ' ひき');
  }
  /* ずかんの おおきな え＋かいせつ（しげ指示 12/9「押したら説明が出るように」）＝なまえ と かいせつ 3ぎょう。
     かいせつは 共通の 部品（ZL.descOf＝6本 同じ文）。部品が 無い ときは なまえ だけ */
  var BIG = { id: null };
  function openBig() {
    var pic = CM.zukanAll()[parseInt(this.getAttribute('data-z'), 10)], tx = el('zb-text'), i, p, d = [];
    if (!pic) { return; }
    try { if (global.ZL && global.ZL.descOf) { d = global.ZL.descOf(pic.id); } } catch (e) { d = []; }
    setText(el('zb-name'), pic.name);
    tx.innerHTML = '';
    for (i = 0; i < d.length; i++) { p = doc.createElement('p'); p.textContent = '・' + d[i]; tx.appendChild(p); }
    el('zukan-big').style.display = 'block';   /* さきに 出す＝絵の 大きさを 画面で 決める ため */
    BIG.id = pic.id; paintBig();
  }
  function paintBig() {
    var cv = el('zb-cv'), id = BIG.id;
    if (!id || el('zukan-big').style.display !== 'block') { return; }
    try { sizeCanvas(cv, 300, 300); CM.paintStage(cv, 3, id); } catch (e) { /* 絵が かけなくても 文は 出す */ }
  }
  function closeBig() { el('zukan-big').style.display = 'none'; BIG.id = null; }
  /* 絵が 読めたら、いま 見えている 画面を 描き直す */
  var lastRes = null;
  CM.onImgReady = function (id) {
    paintBig();   /* 大きな 絵が 出ている ときも 描き直す */
    /* ずかん＝読めた 絵が いま 見ている なかまの ときだけ 描き直す（v13＝絵が 100まいに ふえた。記号が 無い よびだしは 今までどおり 描き直す） */
    if (screen === 'zukan') { if (!id || !global.ZL || !global.ZL.catOf || !Z.cat || global.ZL.catOf(id) === Z.cat) { renderZukan(); } }
    else if (screen === 'result' && lastRes) { CM.paintStage(el('res-egg'), lastRes.stage, lastRes.id); }
    else if (screen === 'home') { renderHome(); }
  };

  /* ================= おとなのひと ================= */
  function renderGrown() {
    var t = el('grown-table'), i, rows = '', g, st;
    el('grown-name').value = S.name || '';
    el('grown-per').value = String(S.perRound);
    el('grown-snd').value = (S.sound === false) ? 'off' : 'on';
    el('grown-voice').value = (S.voice === false) ? 'off' : 'on';
    for (i = 0; i < CM.GENRES.length; i++) {
      g = CM.GENRES[i]; st = S.g[g.id];
      rows += '<tr><td>' + g.name + '</td><td>' + CM.LEVEL_NAME[st.level] + '</td><td>' + st.rounds + '</td><td>' + st.q + '</td><td>' + st.ok + '</td></tr>';
    }
    rows += '<tr><td>まぜまぜ</td><td>−</td><td>' + S.mix.rounds + '</td><td>' + S.mix.q + '</td><td>' + S.mix.ok + '</td></tr>';
    t.innerHTML = '<tr><th>もんだい</th><th>レベル</th><th>まわり</th><th>もんだい</th><th>せいかい</th></tr>' + rows;
    el('grown-zl').value = (S.zlOn === true) ? 'on' : 'auto';
    grownVer();
    el('reset-2').style.display = 'none';
  }
  /* 版の 行＝はんすう・はっぱ・ずかん（自分の 回数／108）・ずかんの つながり（とどいたか） */
  function grownVer() {
    setText(el('grown-ver'), 'はんすう ' + CM.APP_VERSION + '・はっぱ ' + S.total + '・ずかん ' + S.zukan.length + '／' + CM.zukanAll().length + '・ずかんの つながり ' + (global.ZL ? global.ZL.stat : 'なし'));
    if (refetch || CM.saveBlocked) { setText(el('grown-ver'), el('grown-ver').textContent + '・きろくを よみなおした ' + refetch + 'かい・うわがきを とめた ' + (CM.saveBlocked || 0) + 'かい'); }
    setText(el('grown-off'), offText());
  }
  var holdTimer = null;
  function holdStart() { holdTimer = global.setTimeout(function () { holdTimer = null; renderGrown(); show('grown'); zlSync(); }, 1200); }
  /* ずかんの つながり（zlink.js・6本 共通）＝自分で 見つけた 虫を 送り、ほかの アプリの 虫を 控え（S.zl）に 受け取る。
     控えは 記録（chie_no_mori_v1）の 中に 入れて 今の 保存で しまう。失敗しても 止まらない */
  function zlSync() {
    try {
      if (!global.ZL) { return; }
      global.ZL.sync({ app: CM.ZL_APP, mine: S.zukan || [], copy: S.zl || null, on: S.zlOn === true,
        ua: global.navigator ? global.navigator.userAgent : '',
        save: function (c) { S.zl = c; CM.saveState(S); },
        done: function () {
          try {
            if (screen === 'grown') { grownVer(); } else if (screen === 'zukan') { renderZukan(); } else if (screen === 'home') { renderHome(); }
          } catch (e1) { /* 描き直せなくても */ }
        } });
    } catch (e) { /* なくても あそべる */ }
  }
  function holdEnd() { if (holdTimer) { global.clearTimeout(holdTimer); holdTimer = null; } }

  /* ================= 版の 取りなおし（くるくる ずけい と同型） ================= */
  var UPD_KEY = 'chie_upd';
  function tidyUrl() {
    if (!global.history || !global.history.replaceState) { return; }
    if (global.location.search.indexOf('v=') < 0) { return; }
    try { global.history.replaceState(null, '', global.location.pathname); } catch (e) { /* 見ためだけ */ }
  }
  function bootOk() { try { if (global.KU && global.KU.bootOk) { global.KU.bootOk(); } } catch (e) { /* おおいは 8秒で 自分で 消える */ } }
  function checkUpdate() {
    var x;
    if (!global.XMLHttpRequest) { bootOk(); return; }
    try { x = new global.XMLHttpRequest(); } catch (e) { bootOk(); return; }
    try { x.open('GET', 'version.txt?t=' + (new Date()).getTime(), true); } catch (e2) { bootOk(); return; }
    x.onreadystatechange = function () {
      var v;
      if (x.readyState !== 4) { return; }
      if (x.status !== 200) { bootOk(); return; }
      v = parseInt(String(x.responseText).replace(/[^0-9]/g, ''), 10);
      if (!(v > CM.APP_VERSION) || screen !== 'home' || !global.KU || !global.KU.bootGo) { bootOk(); return; }
      /* 新しい 版＝おおいの まま 入れかえる（30秒の くりかえし止め・しまう しくみの とちゅうは 待つ＝KIDUI の D12） */
      global.KU.bootGo(v, UPD_KEY);
    };
    try { x.send(null); } catch (e5) { bootOk(); }
  }
  var cacheReady = false;
  function reloadIfIdle() { if (!cacheReady || screen !== 'home') { return; } cacheReady = false; global.location.reload(); }
  /* 通信なしの じゅんび（K16・12/21 しげ「オフラインでひらけるための読み込みの数値」）＝端末へ しまえたかを 数つきで おとなのひと に出す。
     パソコンでは確かめられない（今のブラウザに しくみが無い）ので、実機で見る入口。わけを はなそう と 同じ 形に 数を 足した */
  var OFF_NAME = ['まだ しまっていない', 'しまいおわり＝つうしん なしで ひらける', 'あたらしい はんが あるか たしかめている', 'しまっている とちゅう', 'あたらしい はんを しまいおわり＝はじめの がめんで いれかわる', 'いちらんが みつからない'];
  var off = { err: false, loaded: 0, total: 0, done: false };
  function offText() {
    var ac = global.applicationCache, st = -1, n = '';
    if (!ac) { return 'つうしん なしの じゅんび：この たんまつに しまう しくみが ない'; }
    try { st = ac.status; } catch (e) { st = -1; }
    if (off.total) { n = '（' + Math.min(off.loaded, off.total) + '／' + off.total + ' ファイル・' + Math.floor(Math.min(off.loaded, off.total) * 100 / off.total) + '％）'; }
    return 'つうしん なしの じゅんび：' + (OFF_NAME[st] || 'わからない') + ((st === 3 || off.done) ? n : '') + (off.err ? '・しまえなかった（つうしんか ようりょう）。つうしんの ある ところで ひらきなおす' : '');
  }
  function showOff() { if (screen === 'grown') { setText(el('grown-off'), offText()); } }
  CM.offText = offText;
  function watchOff() {
    var ac = global.applicationCache;
    if (!ac || !ac.addEventListener) { return; }
    ac.addEventListener('checking', function () { showOff(); }, false);
    ac.addEventListener('downloading', function () { off.err = false; off.done = false; off.loaded = 0; showOff(); }, false);
    ac.addEventListener('progress', function (ev) { off.err = false; off.loaded = ev && ev.loaded ? ev.loaded : off.loaded + 1; off.total = ev && ev.total ? ev.total : off.total; showOff(); }, false);
    ac.addEventListener('error', function () { off.err = true; showOff(); }, false);
    ac.addEventListener('cached', function () { off.err = false; off.done = true; off.loaded = off.total; showOff(); }, false);
    ac.addEventListener('updateready', function () { off.err = false; off.done = true; off.loaded = off.total; showOff(); }, false);
    ac.addEventListener('noupdate', function () { off.err = false; showOff(); }, false);
  }
  /* きろくの よみなおし（12/21 しげ「再起動したときに レベルが リセットされて やさしい に なっている ことが ある。再度起動すると もとに 戻る」）。
     原因は 実機で 未確定（推測＝開いた しゅんかんに 端末の 記録が まだ 読めず、はじめの 記録で 始まった）。
     そこで 開いて 少し あと・画面に もどった とき・あそびを 始める ときに 読みなおし、保存の 時刻が 新しい 記録なら そちらへ 切りかえる */
  var refetch = 0;
  function freshen() {
    var s2 = null;
    if (screen !== 'home') { return; }
    try { s2 = CM.loadState(); } catch (e) { return; }
    if (!s2 || !((s2.saved || 0) > (S.saved || 0) || (!S.saved && (s2.total || 0) > (S.total || 0)))) { return; }
    S = s2; refetch++; renderHome();
  }
  function watchCache() {
    var ac = global.applicationCache;
    if (!ac || !ac.addEventListener) { return; }
    ac.addEventListener('updateready', function () { try { ac.swapCache(); } catch (e) { /* つぎに */ } cacheReady = true; reloadIfIdle(); }, false);
  }

  /* ================= 押した 手ごたえ（K26・おかえりクエスト と 同じ形） ================= */
  /* さわった しゅんかんに press を 付けて 少し ちぢめ、はなすと 外して 行きすぎて もどる（CSS の .press）。
     付けるのは 子どもが 押す ボタンと えらぶ カードだけ。てんせんの 紙（キャンバス）・おとなのひと の 長押し・
     おとなのひと の 画面には 付けない。見た目だけを 変える＝押した ときの しょり（click）は いままで どおり 1回 */
  function hasCls(n, c) { return !!(n && n.className && (' ' + n.className + ' ').indexOf(' ' + c + ' ') >= 0); }
  function addCls(n, c) { if (!n || hasCls(n, c)) { return; } n.className = n.className ? n.className + ' ' + c : c; }
  function delCls(n, c) { if (!hasCls(n, c)) { return; } n.className = (' ' + n.className + ' ').replace(' ' + c + ' ', ' ').replace(/^\s+|\s+$/g, ''); }
  function inAdult(n) { var k = 0; while (n && k < 12) { if (n.id === 'scr-grown') { return true; } n = n.parentNode; k++; } return false; }
  function pressTarget(n) {
    var k = 0;
    while (n && k < 5) {
      if (n.tagName === 'BUTTON' || hasCls(n, 'choice')) {
        if (n.id === 'grown-btn' || inAdult(n)) { return null; }
        return n;
      }
      n = n.parentNode; k++;
    }
    return null;
  }
  var pressed = null;
  function pressOn(ev) { var n = pressTarget(ev.target); if (pressed && pressed !== n) { delCls(pressed, 'press'); } pressed = n; if (n) { addCls(n, 'press'); } }
  function pressOff() { if (pressed) { delCls(pressed, 'press'); pressed = null; } }
  function bindPress() {
    doc.addEventListener('touchstart', function (ev) { try { pressOn(ev); } catch (e) { /* 見た目だけ */ } }, false);
    doc.addEventListener('touchend', function () { try { pressOff(); } catch (e) { /* 見た目だけ */ } }, false);
    doc.addEventListener('touchcancel', function () { try { pressOff(); } catch (e) { /* 見た目だけ */ } }, false);
    doc.addEventListener('click', function () { try { pressOff(); } catch (e) { /* 見た目だけ */ } }, true);
    /* ふた本の ゆびの 拡大を とめる（iOS 10 は user-scalable=no が 効かない） */
    doc.addEventListener('gesturestart', function (ev) { ev.preventDefault(); }, false);
  }

  /* ================= 音の ためし（おとなのひと） ================= */
  function sndStatus() {
    var c = CM.snd.ctx, k = CM.snd.keep;
    return 'おと: ' + (c ? (c.state || 'ふめい') : 'なし') + '・むおんの ループ: ' + (k ? (k.paused ? 'とまっている' : 'あり') : 'なし');
  }
  function sndTest() {
    var was = CM.snd.on, okd;
    CM.snd.on = true; CM.snd.unlock();
    okd = CM.snd.play('ok');
    CM.snd.on = was;
    setText(el('grown-snd-res'), (okd ? 'ならしました（' : 'おとの しくみが つくれません（') + sndStatus() + '）');
    global.setTimeout(function () { setText(el('grown-snd-res'), (okd ? 'ならしました（' : 'おとの しくみが つくれません（') + sndStatus() + '）'); }, 500);
  }

  /* ================= 押したときの 受けとり ================= */
  function init() {
    var gb = el('grown-btn'), tc = el('ten-canvas'), touched = false;
    el('genre-list').addEventListener('click', function (ev) {
      var t = ev.target, n = 0;
      while (t && n < 4) { if (t.getAttribute && t.getAttribute('data-g')) { if (t.getAttribute('data-rest')) { CM.snd.play('oshii'); return; } startRound(t.getAttribute('data-g')); return; } t = t.parentNode; n++; }
    }, false);
    on('zukan-btn', function () { Z.cat = ''; Z.all = false; renderZukan(); show('zukan'); });   /* cat が 空＝はじめの なかま（カブトムシ）から */
    el('zukan-tabs').addEventListener('click', function (ev) {
      var t = ev.target, n = 0;
      while (t && n < 3) { if (t.getAttribute && t.getAttribute('data-c')) { zPick(t.getAttribute('data-c')); return; } t = t.parentNode; n++; }
    }, false);
    zTabs();   /* なかまの ボタンは はじめに 作って おく（押した 手ごたえの 自己点検が 全部の ボタンを 見る） */
    on('grown-zukan-all', function () { Z.cat = ''; Z.all = true; renderZukan(); show('zukan'); });   /* おとなのひと＝絵の見え方を 確かめる（記録は 変えない） */
    CM.preloadZukan();
    on('zukan-back', function () { closeBig(); Z.all = false; renderHome(); show('home'); });
    on('zb-close', closeBig);
    el('zukan-big').onclick = function (ev) { if ((ev.target || ev.srcElement) === el('zukan-big')) { closeBig(); } };   /* まわりの くらい ところを タップ＝とじる */
    on('play-back', function () { stopTimer(); try { CM.snd.hush(); } catch (e) { /* なくても */ } renderHome(); show('home'); });
    on('story-say', function () { CM.snd.say(G.qs[G.idx].storyText); });
    on('story-go', storyGo);
    on('next-btn', onNext);
    on('say-btn', function () { CM.snd.say(CM.questionText(G.qs[G.idx])); });
    on('res-again', function () { startRound(G.gid); });   /* まぜまぜ の ときだけ 出す（同じ 型は つづけて えらばない） */
    on('res-home', function () { renderHome(); show('home'); });
    on('ten-undo', tenUndo); on('ten-clear', tenClear); on('ten-lift', tenLift); on('ten-check', tenCheck);
    el('choices').addEventListener('click', function (ev) {
      var t = ev.target, n = 0;
      while (t && n < 5) { if (t.getAttribute && t.getAttribute('data-i') !== null) { if (!AG.held()) { onChoice(parseInt(t.getAttribute('data-i'), 10)); } return; } t = t.parentNode; n++; }
    }, false);
    /* てんせん＝ゆびで さわった ところを すぐ 受ける（クリックより はやい）。両方 来たら 1回だけ */
    tc.addEventListener('touchstart', function (ev) { ev.preventDefault(); touched = true; tenTap(ev); }, false);
    tc.addEventListener('mousedown', function (ev) { if (touched) { touched = false; return; } tenTap(ev); }, false);
    gb.addEventListener('touchstart', function (ev) { ev.preventDefault(); holdStart(); }, false);
    gb.addEventListener('touchend', holdEnd, false); gb.addEventListener('touchcancel', holdEnd, false);
    gb.addEventListener('mousedown', holdStart, false); gb.addEventListener('mouseup', holdEnd, false); gb.addEventListener('mouseleave', holdEnd, false);
    on('grown-back', function () { renderHome(); show('home'); });
    on('grown-save', function () {
      S.name = String(el('grown-name').value || '').slice(0, 8);
      S.perRound = parseInt(el('grown-per').value, 10) === 10 ? 10 : 5;
      S.sound = el('grown-snd').value !== 'off'; S.voice = el('grown-voice').value !== 'off';
      CM.snd.on = S.sound; CM.snd.voice = S.voice;
      if (!S.sound && CM.snd.keep) { try { CM.snd.keep.pause(); } catch (e) { /* なくても */ } }
      S.zlOn = el('grown-zl').value === 'on';
      CM.saveState(S); renderHome(); show('home'); zlSync();
    });
    on('reset-1', function () { el('reset-2').style.display = 'inline-block'; });
    on('reset-2', function () {
      var keep = { name: S.name, perRound: S.perRound, sound: S.sound, voice: S.voice, zlOn: S.zlOn };
      S = CM.freshState(); S.saved = (new Date()).getTime(); S.name = keep.name; S.perRound = keep.perRound; S.sound = keep.sound; S.voice = keep.voice;
      if (keep.zlOn === true) { S.zlOn = true; }   /* ずかんの つながりの 設定は 子の きろくでは ない＝のこす */
      CM.saveState(S); renderGrown(); setText(el('grown-ver'), 'きろくを けしました');
    });
    global.addEventListener('resize', function () {
      if (screen === 'play' && G) { paintStem(G.qs[G.idx], el('q-stem')); paintChoices(); if (T && G.qs[G.idx].kind === 'tap') { paintTen(); } }
      if (screen === 'home') { renderHome(); }
    }, false);
    CM.snd.on = (S.sound !== false); CM.snd.voice = (S.voice !== false);
    on('grown-snd-test', sndTest);
    bindPress();
    if (ku('decorate')) { global.KU.decorate(); }   /* ボタンの 絵（data-ic）。字は 変えない */
    doc.addEventListener('visibilitychange', function () { if (doc.hidden && CM.snd.keep) { try { CM.snd.keep.pause(); } catch (e) { /* つぎの タッチで もどる */ } } }, false);
    doc.addEventListener('touchend', function () { CM.snd.unlock(); }, false);
    doc.addEventListener('click', function (ev) { CM.snd.unlock(); if (ev.target && ev.target.tagName === 'BUTTON') { CM.snd.play('tap'); } }, false);
    tidyUrl();
    watchCache();
    global.setTimeout(freshen, 700); global.setTimeout(freshen, 2500); global.setTimeout(freshen, 6000);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) { freshen(); } }, false);
    global.addEventListener('pageshow', function () { freshen(); }, false);
    watchOff();
    renderHome();
    show('home');
    zlSync();   /* ずかんの つながり＝開いた とき 1回（つながない 端末では 何も しない） */
  }
  /* 試験用＝画面を 直接 うごかす 入口 */
  CM.ui = { choiceNodes: choiceNodes, startRound: startRound, tenTap: tenTap, tenCheck: tenCheck, state: function () { return S; }, round: function () { return G; }, ten: function () { return T; },
    timer: function () { return TM; }, setTimer: function (on) { TM.on = !!on; if (!on) { stopTimer(); el('tbar').style.display = 'none'; } }, timeout: onTimeout, storyGo: storyGo,
    selfTest: uiSelfTest };

  /* ================= 自己点検（画面の 部品・tools/test.html が 無音の複製の 中で よぶ） ================= */
  function fire(n, type) { var ev = doc.createEvent('Event'); ev.initEvent(type, true, true); n.dispatchEvent(ev); }
  function uiSelfTest() {
    var pass = 0, fail = 0, lines = [], i, n, all, targets = [], skipped = [], bad = [], names = [], nBtn = 0, nCard = 0, scr0, idx0, dur, band, raw, t1, t2, shown0;
    function ok(cond, label) { if (cond) { pass++; } else { fail++; lines.push('FAIL ' + label); } }
    /* K26 押した 手ごたえ＝子どもが 押す ボタン ぜんぶ＋えらぶ カードに touchstart→press・touchend→はずれる */
    TM.on = false; stopTimer(); AG.gate = false; AG.until = 0;
    /* K34 こえ（v15）＝問題文と おはなしは 画面に 出さず、きいて まる の こえ（KV）で 読む。表に 無い 文は 0 */
    (function () {
      var KV = global.KV, g0, rest;
      S.lastGenre = ''; renderHome(); show('home');
      S.g.tonneru.level = 1; startRound('tonneru');
      ok(!!KV && KV.last[0] === CM.questionText(G.qs[0]) && el('q-text').offsetHeight === 0, 'K34 こえ もんだいぶんは みせずに こえで よむ（' + (KV ? KV.last[0] : 'KV なし') + '）');
      S.lastGenre = ''; S.g.ohanashi.level = 3; startRound('ohanashi');
      ok(!!KV && KV.last[0] === G.qs[0].storyText && el('story-box').style.display === 'block' && el('story-text').offsetHeight === 0, 'K34 こえ おはなしは みせずに こえで よむ');
      storyGo();
      ok(!!KV && KV.last[0] === CM.questionText(G.qs[0]), 'K34 こえ きいたよ の あと もんだいぶんを よむ');
      ok(!!KV && KV.miss.length === 0, 'K34 こえ ひょうに ない ぶん 0（' + (KV ? KV.miss.slice(0, 3).join(' / ') : '') + '）');
      /* K35 同じ 型を つづけて えらばない（しげ指示 12/19・まぜまぜは いつでも） */
      renderHome(); show('home');
      rest = el('genre-list').querySelector('[data-g="ohanashi"]');
      ok(!!rest && rest.getAttribute('data-rest') === '1' && el('genre-list').querySelectorAll('[data-rest]').length === 1, 'K35 さっきの かただけ えらべない しるし');
      g0 = G; startRound('ohanashi'); ok(G === g0, 'K35 おなじ かたを つづけて はじめない');
      startRound('mix'); ok(G.gid === 'mix', 'K35 まぜまぜは いつでも');
      startRound('kazoe'); ok(G.gid === 'kazoe' && S.lastGenre === 'kazoe', 'K35 ほかの かたは えらべる');
      if (KV) { KV.hush(); KV.hideBand(); }
      S.lastGenre = '';
      lines.push('K34 こえ よんだ かいすう ' + (KV ? KV.calls : 0) + '・ひょうの ぶん ' + (KV ? Object.keys(KV.MAP).length : 0));
      lines.push('K35 おなじ かたは つづけて えらべない（まぜまぜは いつでも）');
    })();
    renderHome(); show('home');
    S.g.kagami.level = 1; startRound('kagami');
    all = doc.getElementsByTagName('button');
    for (i = 0; i < all.length; i++) { if (pressTarget(all[i]) === all[i]) { targets.push(all[i]); nBtn++; } else { skipped.push(all[i].id || all[i].className); } }
    all = el('choices').getElementsByClassName('choice');
    for (i = 0; i < all.length; i++) { if (pressTarget(all[i]) === all[i]) { targets.push(all[i]); nCard++; } }
    scr0 = screen; idx0 = G.idx;
    for (i = 0; i < targets.length; i++) {
      n = targets[i];
      fire(n, 'touchstart');
      t1 = hasCls(n, 'press');
      if (i === 0) { dur = String((global.getComputedStyle ? global.getComputedStyle(n, null) : n.style).transitionDuration || ''); }
      fire(n, 'touchend');
      t2 = hasCls(n, 'press');
      if (!t1 || t2) { bad.push((n.id || n.className) + (t1 ? '' : ' つかない') + (t2 ? ' のこる' : '')); }
      names.push(n.id || ('.' + String(n.className).split(' ')[0] + (n.getAttribute('data-g') ? ':' + n.getAttribute('data-g') : (n.getAttribute('data-i') !== null ? ':' + n.getAttribute('data-i') : ''))));
    }
    ok(targets.length >= 25 && nCard >= 2, 'K26 たいしょうの かず（ボタン ' + nBtn + '・カード ' + nCard + '）');
    ok(bad.length === 0, 'K26 touchstart で press・touchend で はずれる（だめ ' + bad.length + '）' + bad.join(' '));
    fire(targets[0], 'touchstart'); fire(targets[0], 'touchcancel');
    ok(!hasCls(targets[0], 'press'), 'K26 touchcancel でも はずれる');
    fire(targets[0], 'touchstart'); fire(el('q-text'), 'click');
    ok(!hasCls(targets[0], 'press'), 'K26 click でも はずれる');
    ok(dur.indexOf('0.05s') === 0, 'K26 おして 0.1びょう いないに かわる（transition ' + dur + '）');
    ok(pressTarget(el('ten-canvas')) === null && pressTarget(el('grown-btn')) === null && pressTarget(el('grown-snd-test')) === null, 'K26 てんせんの かみ・おとなの ながおし・おとなのひと の がめん には つけない');
    /* touch の ながれ だけでは しょりが はしらない（押した ときの しょりは click の 1回だけ） */
    ok(screen === scr0 && G.idx === idx0 && !G.done, 'K26 touch だけでは しょりが はしらない（がめん ' + screen + '）');
    lines.push('K26 ' + (bad.length === 0 ? 'OK' : 'NG') + ' おした てごたえ ' + targets.length + 'こ（ボタン ' + nBtn + '・カード ' + nCard + '）・つけない ' + skipped.length + 'こ（おとなのひと）');
    lines.push('K26 たいしょう: ' + names.join(' '));
    stopTimer(); renderHome(); show('home'); TM.on = true;
    /* K30 エラーの 帯＝ふだんは かくれていて、window.onerror で 出て 文が 入る */
    band = el('err-band'); raw = el('err-2');
    shown0 = band ? band.style.display : 'なし';
    ok(!!band && shown0 === 'none', 'K30 ふだんは かくれている（' + shown0 + '）');
    if (band && typeof global.onerror === 'function') {
      global.onerror('K30 わざと おこした エラー', 'http://x/index.html?v=8', 123, 45);
      ok(band.style.display === 'block', 'K30 おびが でる');
      ok(band.textContent.indexOf('ごめんね') >= 0, 'K30 1ぎょうめ ごめんね');
      ok(raw.textContent.indexOf('K30 わざと おこした エラー') >= 0 && raw.textContent.indexOf('index.html 123:45') >= 0, 'K30 2ぎょうめ なまの エラー＋ぎょう ' + raw.textContent);
      lines.push('K30 ' + (band.style.display === 'block' ? 'OK' : 'NG') + ' エラーの おび: ' + band.textContent.replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''));
      fire(band, 'click');
      ok(band.style.display === 'none', 'K30 さわると きえる');
      band.setAttribute('data-n', '0'); raw.textContent = '';
    } else { ok(false, 'K30 window.onerror が ない'); }
    /* ZL＝ずかんの つながり（P10＝パソコンの 検査からは 何も 送らない・控えの 虫は 色・108ひき・なかまの きりかえ） */
    ok(!!el('grown-zl') && el('grown-zl').options.length === 2, 'ZL おとなのひと に つなぐ の きりかえ');
    ok(doc.querySelectorAll('script[src*="script.google.com"]').length === 0, 'ZL パソコンの けんさからは あつめばへ なにも おくらない');
    (function () {
      var keepZl = S.zl, keepZ = S.zukan, keepCat = Z.cat, keepAll = Z.all, a, b, all = CM.zukanAll(), txt, cards, none, tabs, cats = zCats(), want = [26, 35, 27, 12, 8], j, m, sum = 0, nOn, bad2 = [], seenIds = {}, btn, keepScr = screen;
      S.zukan = [all[0].id]; S.zl = { gen: 0, ids: [all[5].id, 'sakana', 'zou'] };
      a = zGot(all[5].id); b = zGot(all[6].id);
      ok(a === 1 && b === 0 && zCount() === 4 && zTotal() === 4, 'ZL ほかの アプリで みつけた むしは いろ・まだは たまご・かずは 108の なか（' + a + '・' + b + '・' + zCount() + '・' + zTotal() + '）');
      /* はじめは カブトムシ・ぜんたいの かず・なかまの ボタン 5つ */
      Z.cat = ''; Z.all = false; renderZukan(); txt = el('zukan-total').textContent;
      cards = el('zukan-list').getElementsByClassName('zcard'); none = el('zukan-list').getElementsByClassName('none');
      tabs = el('zukan-tabs').getElementsByTagName('button');
      ok(Z.cat === 'kabuto' && txt === '4／108 ひき' && cards.length === 26 && none.length === 24, 'ZL ずかん 108ひき・はじめは カブトムシ 26ひき（' + Z.cat + '・' + txt + '・' + cards.length + '・' + none.length + '）');
      ok(cats.length === 5 && tabs.length === 5 && tabs[0].textContent === 'カブトムシ 2／26' && tabs[4].textContent === 'そのほか 2／8' && tabs[3].textContent === 'トカゲと カエル 0／12', 'ZL なかまの ボタン 5つ＝なまえ と もっている かず／なかまの かず（' + (tabs[0] && tabs[0].textContent) + '・' + (tabs[4] && tabs[4].textContent) + '）');
      /* 5つの なかまを じゅんに おす＝その なかまだけ ならぶ・えらんだ しるしは 1つ・ぜんぶで 108・おなじ いきものが 2かい 出ない */
      for (j = 0; j < tabs.length; j++) {
        fire(tabs[j], 'click');
        cards = el('zukan-list').getElementsByClassName('zcard'); nOn = 0;
        for (m = 0; m < tabs.length; m++) { if (hasCls(tabs[m], 'on')) { nOn++; } }
        if (cards.length !== want[j] || nOn !== 1 || !hasCls(tabs[j], 'on') || Z.cat !== cats[j][0] || cards.length > 36) { bad2.push(cats[j][0] + ' ' + cards.length + '・しるし ' + nOn); }
        sum += cards.length;
      }
      for (j = 0; j < cats.length; j++) { a = zList(cats[j][0]); for (m = 0; m < a.length; m++) { if (seenIds[all[a[m]].id]) { bad2.push('2かい ' + all[a[m]].id); } seenIds[all[a[m]].id] = 1; } }
      ok(bad2.length === 0 && sum === 108, 'ZL なかまの きりかえ＝26・35・27・12・8（ぜんぶで ' + sum + '・だめ ' + bad2.join(' ') + '）');
      /* さいごの なかま（そのほか）＝さかな と ぞう は いろ・のこりは まだ */
      cards = el('zukan-list').getElementsByClassName('zcard');
      ok(cards.length === 8 && cards[0].textContent === 'さかな' && cards[7].textContent === 'ぞう' && cards[1].className.indexOf('none') >= 0 && cards[1].tagName !== 'BUTTON', 'ZL そのほか は 8ひき（さかな と ぞう は いろ・まだの わくは ボタンで ない）');
      /* もっている 1ぴきを おすと おおきな え＋なまえ＋かいせつ 3ぎょう・足した いきものも */
      S.zl = { gen: 0, ids: ['dynastes_tityus', 'oophaga_pumilio'] };
      fire(tabs[0], 'click'); btn = el('zukan-list').getElementsByTagName('button');
      ok(btn.length === 2 && btn[1].textContent === 'ティティウスシロカブト', 'ZL たした いきものも いろで ならぶ（' + btn.length + '・' + (btn[1] && btn[1].textContent) + '）');
      if (btn.length === 2) { btn[1].onclick(); }
      ok(el('zukan-big').style.display === 'block' && el('zb-name').textContent === 'ティティウスシロカブト' && el('zb-text').getElementsByTagName('p').length === 3, 'ZL たした いきものを おすと なまえ と かいせつ 3ぎょう');
      fire(tabs[3], 'click');
      ok(el('zukan-big').style.display === 'none' && el('zukan-list').getElementsByTagName('button').length === 1 && tabs[3].textContent === 'トカゲと カエル 1／12', 'ZL なかまを かえると おおきな えは とじる（' + tabs[3].textContent + '）');
      /* 古い 記録（前の 54ひき だけ）＝1ぴきも へらない（54／108・なかまごとの かずの 合計も 54） */
      S.zukan = []; for (j = 0; j < CM.PICS.length; j++) { S.zukan.push(CM.PICS[j].id); }
      S.zl = { gen: 0, ids: ['erefasu_zoukabuto', 'zou'] };
      renderZukan(); sum = 0;
      for (j = 0; j < tabs.length; j++) { sum += parseInt(String(tabs[j].textContent).split(' ').pop(), 10); }
      ok(zCount() === 54 && zTotal() === 54 && el('zukan-total').textContent === '54／108 ひき' && sum === 54 && tabs[4].textContent === 'そのほか 8／8', 'ZL ふるい きろく（まえの 54ひき）は 1ぴきも へらない（' + zCount() + '・' + sum + '）');
      lines.push('ZL なかま: ' + (function () { var o = [], q; for (q = 0; q < tabs.length; q++) { o.push(tabs[q].textContent); } return o.join(' ／ '); })());
      closeBig();
      S.zl = keepZl; S.zukan = keepZ; Z.cat = keepCat; Z.all = keepAll; zTabs();
      if (keepScr === 'home') { renderHome(); }
    })();
    selfTestAgain(ok, lines);
    return { pass: pass, fail: fail, lines: lines };
  }
  /* K21・K23 まちがえたとき＝その場で えらびなおせない→あとで もう いちど→それでも なら こたえ */
  function selfTestAgain(ok, lines) {
    var gi, ids = ['kagami', 'kazoe', 'shiso', 'tonneru', 'onaji', 'kasane', 'kisetsu', 'kotoba', 'ohanashi'], q, w, at, k, j, n0, moved = 0, tried = 0, ns, rq, guard, near, last, tag;
    function wrongOf(x) { return x.answerIndex === 0 ? 1 : 0; }
    function go() { if (el('story-box').style.display !== 'none') { storyGo(); } }
    function begin(id, lv) { S.lastGenre = ''; S.g[id].level = lv; startRound(id); go(); }
    function shownAt(i) { var a = el('choices').getElementsByClassName('choice'), z; for (z = 0; z < a.length; z++) { if (a[z].getAttribute('data-i') === String(i)) { return z; } } return -1; }
    TM.on = false; AG.gate = false; AG.until = 0;
    for (gi = 0; gi < ids.length; gi++) {
      tag = ids[gi] + ' ';
      begin(ids[gi], 2);
      q = G.qs[0]; n0 = G.qs.length; w = wrongOf(q);
      onChoice(w); ns = choiceNodes();
      ok(G.done && el('next-btn').style.display !== 'none' && hasCls(ns[w], 'wrong') && !hasCls(ns[q.answerIndex], 'right') && el('msg').textContent === 'おしい！ ' + AG.MSG, 'K21 ' + tag + '1かいめ＝こたえを みせずに つぎへ');
      onChoice(q.answerIndex);
      ok(G.leaves === 0 && G.ok === 0 && !hasCls(ns[q.answerIndex], 'right'), 'K21 ' + tag + 'そのばで えらびなおせない');
      at = -1; for (j = 0; j < G.qs.length; j++) { if (G.qs[j].retry) { at = j; } }
      ok(G.qs.length === n0 + 1 && at >= 2 && G.qs[at].choices === q.choices, 'K23 ' + tag + 'おなじ もんだいが ' + at + 'もん あと');
      ok(!(at + 1 < G.qs.length && G.qs[at + 1].partIdx > 0), 'K23 ' + tag + 'おはなしの とちゅうに わりこまない');
      G.idx = at; renderQuestion();
      ok(ids[gi] !== 'ohanashi' || el('story-box').style.display === 'block', 'K23 おはなしは もう いちど きいてから'); go();
      rq = G.qs[at]; tried++; if (shownAt(rq.answerIndex) !== rq.answerIndex) { moved++; }
      ok(G.hint && el('msg').textContent === AG.HEAD + CM.hintText(rq), 'K21 ' + tag + 'もう いちど＝ヒントが はじめから');
      if (gi % 2) { onChoice(rq.answerIndex); ok(G.done && G.ok === 1 && G.firstOk === 0 && G.leaves === 1 && hasCls(choiceNodes()[rq.answerIndex], 'right'), 'K21 ' + tag + 'なおせた＝はっぱ 1まい'); }
      else { onChoice(wrongOf(rq)); ok(G.done && G.ok === 0 && el('msg').textContent.indexOf('こたえは これ') === 0 && hasCls(choiceNodes()[rq.answerIndex], 'right') && G.qs.length === n0 + 1, 'K21 ' + tag + 'もう いちども まちがい＝こたえ・もう ふえない'); }
    }
    ok(moved === tried, 'K23 こたえの ばしょが まえと かわる ' + moved + '／' + tried);
    /* ぜんぶ まちがえても かならず おわる・同じ 問題が すぐ つづけて 出ない */
    begin('kazoe', 1); n0 = G.planned; guard = 0; near = 0; last = null;
    while (screen === 'play' && guard < 40) { q = G.qs[G.idx]; if (last && q.retry && q.choices === last.choices) { near++; } last = q; onChoice(wrongOf(q)); onNext(); guard++; }
    ok(screen === 'result' && guard === n0 * 2 && near === 0 && G.ok === 0 && G.leaves === 0, 'K23 ぜんぶ まちがえても おわる（' + guard + 'もん・すぐ つづけて ' + near + '）');
    /* さいごの 1問だけ まちがえる＝にた もんだいを 1つ はさむ・点には 数えない */
    begin('kazoe', 1); n0 = G.planned;
    while (G.idx < n0 - 1) { onChoice(G.qs[G.idx].answerIndex); onNext(); }
    onChoice(wrongOf(G.qs[G.idx]));
    ok(G.qs.length === n0 + 2 && G.qs[n0].extra && G.qs[n0 + 1].retry, 'K23 さいごの まちがい＝あいだに にた もんだい');
    onNext(); onChoice(G.qs[G.idx].answerIndex); onNext(); onChoice(G.qs[G.idx].answerIndex); onNext();
    ok(screen === 'result' && G.ok === n0 && G.firstOk === n0 - 1 && el('res-score').textContent.indexOf(n0 + 'もんちゅう ' + n0 + 'もん') > 0, 'K23 けっかは よていの もんだいすう（' + el('res-score').textContent + '）');
    /* じかんぎれも 同じ */
    begin('shiso', 1); onTimeout(); k = G.qs.length;
    ok(G.done && k === G.planned + 1 && el('msg').textContent === 'じかんだよ！ ' + AG.MSG, 'K21 じかんぎれも あとで もう いちど');
    /* 連打＝出た すぐは 受けない・もう いちど は ヒントを 見る 間を おく */
    AG.gate = true; AG.hold(el('choices'), 2000, true); ok(AG.held() && el('choices').style.opacity === '0.45', 'K21 ヒントを みる あいだは おせない');
    AG.gate = false; AG.hold(el('choices'), 0, false); ok(!AG.held() && el('choices').style.opacity === '', 'K21 あとは おせる');
    lines.push('K21 OK そのばで えらびなおせない・もう いちど は ヒントつき・2かいめで こたえ（' + tried + 'しゅるい）');
    lines.push('K23 OK まちがえた もんだいは あとで もう いちど（こたえの ばしょが かわる ' + moved + '／' + tried + '）');
    S.lastGenre = ''; stopTimer(); renderHome(); show('home'); TM.on = true; AG.gate = true;
  }

  if (doc.readyState === 'loading') { doc.addEventListener('DOMContentLoaded', init, false); } else { init(); }
})(window);
