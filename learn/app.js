(function () {
  'use strict';

  var lessons = Array.isArray(window.lessons) ? window.lessons : [];
  var glossary = (window.glossary && typeof window.glossary === 'object') ? window.glossary : {};
  var speech = Array.isArray(window.speech) ? window.speech : [];
  var STORAGE_KEY = 'stats-visualized-progress-v1';
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  var el = {
    layout: document.getElementById('layout'),
    sidebar: document.getElementById('sidebar'),
    main: document.getElementById('main'),
    card: document.getElementById('card'),
    nav: document.getElementById('nav'),
    search: document.getElementById('search'),
    menuBtn: document.getElementById('menuBtn'),
    brandBtn: document.getElementById('brandBtn'),
    backdrop: document.getElementById('backdrop')
  };

  var groups = buildGroups(lessons);
  var totalStepCount = lessons.reduce(function (n, l) { return n + l.steps.length; }, 0);
  var reducedMotion = false;
  try {
    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (err) { /* ignore */ }

  var saved = loadSaved();
  var validGroups = {};
  groups.forEach(function (g) { validGroups[g.name] = true; });

  var state = {
    view: ['lessons', 'practice', 'glossary', 'present'].indexOf(saved.view) >= 0 ? saved.view : 'lessons',
    li: clamp(Math.round(Number(saved.li) || 0), 0, Math.max(0, lessons.length - 1)),
    si: 0,
    query: '',
    collapsed: !!saved.collapsed,
    openGroups: new Set((Array.isArray(saved.openGroups) ? saved.openGroups : []).filter(function (n) { return validGroups[n]; })),
    focusTerm: null
  };
  if (lessons[state.li]) {
    state.si = clamp(Math.round(Number(saved.si) || 0), 0, lessons[state.li].steps.length - 1);
  }

  var progress = {
    steps: sanitizeSteps(saved.steps),
    quiz: sanitizeQuiz(saved.quiz)
  };

  /* ── Utilities ───────────────────────────────────────────────── */

  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function buildGroups(list) {
    var out = [];
    var index = {};
    list.forEach(function (lesson, i) {
      if (!index[lesson.group]) {
        index[lesson.group] = { name: lesson.group, items: [] };
        out.push(index[lesson.group]);
      }
      index[lesson.group].items.push({ lesson: lesson, index: i });
    });
    return out;
  }

  function findLesson(id) {
    for (var i = 0; i < lessons.length; i++) if (lessons[i].id === id) return lessons[i];
    return null;
  }

  function loadSaved() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (err) { return {}; }
  }

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        view: state.view,
        li: state.li,
        si: state.si,
        collapsed: state.collapsed,
        openGroups: Array.from(state.openGroups),
        steps: progress.steps,
        quiz: progress.quiz
      }));
    } catch (err) { /* storage unavailable or full */ }
  }

  function sanitizeSteps(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object') return out;
    lessons.forEach(function (lesson) {
      var arr = raw[lesson.id];
      if (!Array.isArray(arr)) return;
      var seen = new Set();
      var clean = [];
      arr.forEach(function (v) {
        var n = Number(v);
        if (Math.round(n) === n && n >= 0 && n < lesson.steps.length && !seen.has(n)) {
          seen.add(n);
          clean.push(n);
        }
      });
      if (clean.length) out[lesson.id] = clean.sort(function (a, b) { return a - b; });
    });
    return out;
  }

  function sanitizeQuiz(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object') return out;
    lessons.forEach(function (lesson) {
      var q = raw[lesson.id];
      if (!q || typeof q !== 'object' || !lesson.quiz) return;
      var pick = Number(q.pick);
      if (Math.round(pick) === pick && pick >= 0 && pick < lesson.quiz.options.length) {
        out[lesson.id] = { pick: pick, ok: pick === lesson.quiz.answer };
      }
    });
    return out;
  }

  function isDone(lessonId, stepIndex) {
    var arr = progress.steps[lessonId];
    return !!arr && arr.indexOf(stepIndex) >= 0;
  }

  function doneCount(lesson) {
    var arr = progress.steps[lesson.id];
    return arr ? arr.length : 0;
  }

  function totalStepsDone() {
    return lessons.reduce(function (n, l) { return n + doneCount(l); }, 0);
  }

  function markDone(lessonId, stepIndex) {
    var arr = progress.steps[lessonId] ? progress.steps[lessonId].slice() : [];
    if (arr.indexOf(stepIndex) >= 0) return false;
    arr.push(stepIndex);
    arr.sort(function (a, b) { return a - b; });
    progress.steps[lessonId] = arr;
    return true;
  }

  function toggleDone(lessonId, stepIndex) {
    var arr = progress.steps[lessonId] ? progress.steps[lessonId].slice() : [];
    var at = arr.indexOf(stepIndex);
    if (at >= 0) arr.splice(at, 1); else arr.push(stepIndex);
    arr.sort(function (a, b) { return a - b; });
    if (arr.length) progress.steps[lessonId] = arr; else delete progress.steps[lessonId];
  }

  function scrollTopSmooth() {
    try {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    } catch (err) { window.scrollTo(0, 0); }
  }

  function keepVisible(scroller, node) {
    var s = scroller.getBoundingClientRect();
    var r = node.getBoundingClientRect();
    if (!r.height && !r.width) return;
    if (r.top < s.top + 8) scroller.scrollTop -= (s.top + 8 - r.top);
    else if (r.bottom > s.bottom - 8) scroller.scrollTop += (r.bottom - s.bottom + 8);
  }

  function focusIn(root, selector) {
    if (!root) return;
    var target = root.querySelector(selector);
    if (target && !target.disabled) {
      try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
    }
  }

  /* ── Rendering: sidebar ──────────────────────────────────────── */

  function renderSidebar() {
    if (!lessons.length) { el.sidebar.innerHTML = ''; return; }
    var totalDone = totalStepsDone();
    var pct = totalStepCount ? Math.round(totalDone / totalStepCount * 100) : 0;
    var isMobile = window.innerWidth <= 780;
    var out = [];

    out.push('<div class="side-head"><div><p class="side-title">Course map</p>'
      + '<p class="side-sub">' + lessons.length + ' lessons · ' + totalStepCount + ' steps</p></div>'
      + '<button class="icon-btn" id="collapseBtn" type="button" aria-label="'
      + (isMobile ? 'Close course map' : 'Collapse course map') + '" title="'
      + (isMobile ? 'Close' : 'Collapse course map') + '">' + (isMobile ? '×' : '‹') + '</button></div>');

    out.push('<div class="overall"><div class="overall-top"><span>Your progress</span><span>' + pct + '%</span></div>'
      + '<div class="bar" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '">'
      + '<i style="width:' + pct + '%"></i></div></div>');

    out.push('<nav class="tree" aria-label="Lessons">');
    groups.forEach(function (group) {
      var doneInGroup = 0;
      var stepsInGroup = 0;
      group.items.forEach(function (it) {
        doneInGroup += doneCount(it.lesson);
        stepsInGroup += it.lesson.steps.length;
      });
      var open = state.openGroups.has(group.name);
      out.push('<details class="group" data-group="' + esc(group.name) + '"' + (open ? ' open' : '') + '>');
      out.push('<summary><span class="group-name">' + esc(group.name) + '</span>'
        + '<span class="group-count">' + doneInGroup + '/' + stepsInGroup + '</span></summary>');
      out.push('<ul class="group-list">');
      group.items.forEach(function (it) {
        var lesson = it.lesson;
        var n = lesson.steps.length;
        var d = doneCount(lesson);
        var complete = n > 0 && d >= n;
        var active = state.view === 'lessons' && !state.query && state.li === it.index;
        var meta = active ? ('Step ' + (state.si + 1) + ' of ' + n) : (d ? (d + ' of ' + n + ' steps') : (n + ' steps'));
        out.push('<li><button type="button" class="tree-item' + (active ? ' is-active' : '') + '" data-lesson="' + it.index + '"'
          + (active ? ' aria-current="true"' : '') + '>'
          + '<span class="tree-dot' + (complete ? ' is-done' : '') + '">' + (complete ? '✓' : (it.index + 1)) + '</span>'
          + '<span class="tree-label"><span class="tree-title">' + esc(lesson.title) + '</span>'
          + '<span class="tree-meta">' + esc(meta) + '</span></span></button></li>');
      });
      out.push('</ul></details>');
    });
    out.push('</nav>');

    out.push('<div class="side-foot"><span class="side-hint">✓ Progress saved on this device</span>'
      + '<button type="button" class="link-btn" id="resetBtn">Reset</button></div>');

    el.sidebar.innerHTML = out.join('');
    if (state.view === 'lessons' && !state.query) {
      var activeNode = el.sidebar.querySelector('.tree-item.is-active');
      if (activeNode) keepVisible(el.sidebar, activeNode);
    }
  }

  /* ── Rendering: main views ───────────────────────────────────── */

  function renderMain() {
    if (state.query) { renderSearch(); return; }
    if (state.view === 'practice') renderPractice();
    else if (state.view === 'glossary') renderGlossary();
    else if (state.view === 'present') renderPresent();
    else renderLessonMain();
  }

  function renderLessonMain() {
    var lesson = lessons[state.li];
    if (!lesson) {
      el.main.innerHTML = '<div class="empty"><p>No lessons are loaded. Make sure lessons.js sits next to index.html.</p></div>';
      return;
    }
    el.main.innerHTML =
      '<div class="page-head">'
      + '<p class="eyebrow">' + esc(lesson.group) + '</p>'
      + '<h1>' + esc(lesson.title) + '</h1>'
      + '<p class="subtitle">' + esc(lesson.subtitle) + '</p>'
      + '</div>'
      + '<div class="visual-wrap"><div class="visual" id="visual" data-lesson="' + esc(lesson.id) + '" data-step="' + state.si + '"></div></div>';
    drawVisual(document.getElementById('visual'), lesson, state.si);
    document.title = lesson.title + ' · Stats Visualized';
  }

  function drawVisual(node, lesson, stepIndex) {
    if (!node) return;
    var ok = typeof window.drawLesson === 'function';
    if (ok) {
      try {
        window.drawLesson(node, lesson.id, stepIndex);
      } catch (err) {
        ok = false;
        if (window.console && console.error) console.error('drawLesson failed for ' + lesson.id + ': ' + err.message, err);
      }
    }
    if (!ok || !node.firstChild) {
      var step = lesson.steps[stepIndex] || {};
      node.innerHTML = '<div class="visual-missing"><p><strong>' + esc(step.title || lesson.title)
        + '</strong></p><p>The interactive visual for this step is not available yet.</p></div>';
    }
  }

  function renderCard() {
    var lesson = lessons[state.li];
    if (!lesson) { el.card.innerHTML = ''; return; }
    var steps = lesson.steps;
    var si = state.si;
    var step = steps[si];
    var n = steps.length;
    var d = doneCount(lesson);
    var pct = n ? Math.round(d / n * 100) : 0;
    var last = si === n - 1;
    var html = '<div class="card-scroll" id="cardScroll">';

    html += '<div class="card-head"><p class="card-kicker">Lesson ' + (state.li + 1) + ' of ' + lessons.length
      + ' <span>· Step ' + (si + 1) + ' of ' + n + '</span></p><span class="card-pct">' + pct + '%</span></div>';
    html += '<div class="bar bar-thin" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '">'
      + '<i style="width:' + pct + '%"></i></div>';

    html += '<ol class="checklist" aria-label="Steps in this lesson">';
    steps.forEach(function (s, i) {
      var done = isDone(lesson.id, i);
      html += '<li class="check-row">'
        + '<button type="button" class="check-toggle' + (done ? ' is-done' : '') + '" data-check="' + i + '" aria-pressed="'
        + (done ? 'true' : 'false') + '" aria-label="' + (done ? 'Mark not done: ' : 'Mark done: ') + esc(s.title) + '" title="'
        + (done ? 'Done — click to untick' : 'Mark this step done') + '">' + (done ? '✓' : '') + '</button>'
        + '<button type="button" class="check-go' + (i === si ? ' is-current' : '') + '" data-step="' + i + '"'
        + (i === si ? ' aria-current="step"' : '') + '>' + esc(s.title) + '</button>'
        + '</li>';
    });
    html += '</ol>';

    html += '<div class="step-copy"><h2>' + esc(step.title) + '</h2><p class="step-body">' + esc(step.body) + '</p></div>';
    html += '<div class="insight"><span class="insight-tag">Key insight</span><p>' + esc(step.insight) + '</p></div>';

    if (last && lesson.quiz) {
      html += '<div class="card-quiz" data-quiz="' + esc(lesson.id) + '">' + quizInner(lesson) + '</div>';
    }
    html += '</div>';

    html += '<div class="card-nav">'
      + '<button type="button" class="btn btn-ghost" id="prevBtn"' + (si === 0 ? ' disabled' : '') + '>← Back</button>'
      + '<button type="button" class="btn btn-primary" id="nextBtn">' + nextLabel(lesson, last) + '</button>'
      + '</div>';

    el.card.innerHTML = html;
  }

  function nextLabel(lesson, last) {
    if (!last) return 'Next step →';
    if (state.li < lessons.length - 1) return 'Next lesson →';
    return 'Practice quiz →';
  }

  function quizInner(lesson) {
    var quiz = lesson.quiz || {};
    var options = Array.isArray(quiz.options) ? quiz.options : [];
    var stored = progress.quiz[lesson.id];
    var picked = stored && typeof stored.pick === 'number' ? stored.pick : -1;
    var correct = !!(stored && stored.ok);
    var answered = picked >= 0;
    var html = '<p class="quiz-tag">Lesson check</p>'
      + '<p class="quiz-q">' + esc(quiz.question) + '</p>'
      + '<div class="quiz-opts" role="group" aria-label="Choose one answer">';

    options.forEach(function (opt, i) {
      var cls = 'quiz-opt';
      var isAnswer = i === quiz.answer;
      if (answered) {
        if (correct && isAnswer) cls += ' is-right';
        else if (isAnswer && picked === i) cls += ' is-right';
        else if (i === picked) cls += ' is-wrong';
      }
      html += '<button type="button" class="' + cls + '" data-opt="' + i + '"'
        + (correct ? ' disabled' : '') + '>'
        + '<span class="opt-letter">' + LETTERS[i] + '</span><span>' + esc(opt) + '</span></button>';
    });
    html += '</div>';

    if (correct) {
      html += '<p class="quiz-fb is-good" role="status"><strong>Correct.</strong> ' + esc(quiz.why || '') + '</p>';
    } else if (answered) {
      html += '<p class="quiz-fb is-bad" role="status">Not quite — re-read the step and try another option.</p>';
    }
    return html;
  }

  function renderPractice() {
    var good = 0;
    var cards = [];
    lessons.forEach(function (lesson, i) {
      if (progress.quiz[lesson.id] && progress.quiz[lesson.id].ok) good += 1;
      cards.push('<article class="quiz-card">'
        + '<p class="quiz-src"><span>Lesson ' + (i + 1) + ' · ' + esc(lesson.group) + '</span>' + esc(lesson.title) + '</p>'
        + '<div data-quiz="' + esc(lesson.id) + '">' + quizInner(lesson) + '</div>'
        + '</article>');
    });
    var pct = lessons.length ? Math.round(good / lessons.length * 100) : 0;

    el.main.innerHTML =
      '<div class="page-head"><p class="eyebrow">Practice</p><h1>Check your understanding</h1>'
      + '<p class="subtitle">One question per lesson. Pick an answer, read the why, and retry anything you miss.</p></div>'
      + '<div class="practice-bar">'
      + '<span id="practiceCount">' + good + ' of ' + lessons.length + ' correct</span>'
      + '<div class="bar" id="practiceBar" role="progressbar" aria-label="Quiz score" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '">'
      + '<i id="practiceFill" style="width:' + pct + '%"></i></div>'
      + '</div>'
      + '<div class="quiz-grid">' + cards.join('') + '</div>';
    document.title = 'Practice · Stats Visualized';
  }

  function updatePracticeBar() {
    var good = 0;
    lessons.forEach(function (lesson) {
      if (progress.quiz[lesson.id] && progress.quiz[lesson.id].ok) good += 1;
    });
    var pct = lessons.length ? Math.round(good / lessons.length * 100) : 0;
    var count = document.getElementById('practiceCount');
    var fill = document.getElementById('practiceFill');
    var bar = document.getElementById('practiceBar');
    if (count) count.textContent = good + ' of ' + lessons.length + ' correct';
    if (fill) fill.style.width = pct + '%';
    if (bar) bar.setAttribute('aria-valuenow', String(pct));
  }

  function renderGlossary() {
    var terms = Object.keys(glossary).sort(function (a, b) { return a.localeCompare(b); });
    var cards = terms.map(function (term) {
      var hit = state.focusTerm && term === state.focusTerm;
      return '<article class="gloss-card' + (hit ? ' is-hit' : '') + '" data-term="' + esc(term) + '">'
        + '<h2>' + esc(term) + '</h2><p>' + esc(glossary[term]) + '</p></article>';
    }).join('');

    el.main.innerHTML =
      '<div class="page-head"><p class="eyebrow">Glossary</p><h1>Plain-English terms</h1>'
      + '<p class="subtitle">Every statistics word used in this course, defined the way we say it out loud.</p></div>'
      + '<p class="gloss-meta">' + terms.length + ' terms · use the search box at the top to find one fast</p>'
      + '<div class="gloss-grid">' + cards + '</div>';

    if (state.focusTerm) {
      var target = el.main.querySelector('.gloss-card.is-hit');
      state.focusTerm = null;
      if (target) {
        try { target.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' }); }
        catch (err) { target.scrollIntoView(); }
      }
    }
    document.title = 'Glossary · Stats Visualized';
  }

  function renderPresent() {
    var talks = speech.map(function (item, i) {
      var lead = i === 0 ? ' talk-lead' : '';
      return '<article class="talk' + lead + '">'
        + '<span class="talk-num">' + (i === 0 ? 'Talk track' : (i + 1 < 10 ? '0' : '') + (i + 1)) + '</span>'
        + '<h3>' + esc(item.title) + '</h3>'
        + '<p>' + esc(item.body) + '</p>'
        + '</article>';
    }).join('');

    el.main.innerHTML =
      '<div class="page-head"><p class="eyebrow">Slide 4 · Present mode</p>'
      + '<h1>EDA, normality &amp; probability</h1>'
      + '<p class="subtitle">Put Figure 5b on the projector, then read the talk track aloud. Everything below is sized for presenting.</p></div>'
      + '<figure class="present-figure">'
      + '<img src="../figures/fig05b_normality_qq.png" alt="Figure 5b: normal quantile-quantile plot used to check whether sales and profit follow a normal distribution">'
      + '<figcaption><span>Figure 5b</span>Normality Q-Q plot. Points that bend away from the diagonal line are the clue that sales are skewed and profit has heavy tails.</figcaption>'
      + '</figure>'
      + '<div class="talk-head"><h2>Talk track</h2><span>' + speech.length + ' prompts</span></div>'
      + '<div class="talk-grid">' + talks + '</div>';
    document.title = 'Present · Stats Visualized';
  }

  /* ── Rendering: search ───────────────────────────────────────── */

  function highlight(text, query) {
    var str = String(text == null ? '' : text);
    if (!query) return esc(str);
    var safe = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var re;
    try { re = new RegExp(safe, 'gi'); } catch (err) { return esc(str); }
    var out = '';
    var last = 0;
    var m;
    while ((m = re.exec(str)) !== null) {
      if (m[0] === '') { re.lastIndex += 1; continue; }
      out += esc(str.slice(last, m.index)) + '<mark>' + esc(m[0]) + '</mark>';
      last = m.index + m[0].length;
    }
    return out + esc(str.slice(last));
  }

  function snippetAround(text, query, radius) {
    var str = String(text == null ? '' : text);
    var at = str.toLowerCase().indexOf(query.toLowerCase());
    if (at < 0) return str.length > radius * 2 ? str.slice(0, radius * 2).trim() + '…' : str;
    var start = Math.max(0, at - radius);
    var end = Math.min(str.length, at + query.length + radius);
    return (start > 0 ? '…' : '') + str.slice(start, end).trim() + (end < str.length ? '…' : '');
  }

  function renderSearch() {
    var q = state.query;
    var ql = q.toLowerCase();
    var lessonHits = [];
    lessons.forEach(function (lesson, li) {
      var headHay = (lesson.title + ' ' + lesson.subtitle + ' ' + lesson.group).toLowerCase();
      var titleHit = headHay.indexOf(ql) >= 0;
      var stepHit = -1;
      var stepText = '';
      lesson.steps.some(function (s, si) {
        var hay = (s.title + ' ' + s.body + ' ' + s.insight);
        if (hay.toLowerCase().indexOf(ql) >= 0) { stepHit = si; stepText = hay; return true; }
        return false;
      });
      if (titleHit || stepHit >= 0) {
        lessonHits.push({ lesson: lesson, li: li, step: stepHit < 0 ? 0 : stepHit, stepText: stepText, titleHit: titleHit });
      }
    });

    var termHits = Object.keys(glossary).filter(function (term) {
      return (term + ' ' + glossary[term]).toLowerCase().indexOf(ql) >= 0;
    }).sort(function (a, b) { return a.localeCompare(b); });

    var out = [];
    out.push('<div class="page-head"><p class="eyebrow">Search</p><h1>Results for “' + esc(q) + '”</h1>'
      + '<p class="subtitle">' + (lessonHits.length + termHits.length)
      + (lessonHits.length + termHits.length === 1 ? ' match' : ' matches') + ' across lessons and glossary.</p></div>');

    if (!lessonHits.length && !termHits.length) {
      out.push('<div class="empty"><p>Nothing matched “' + esc(q) + '”. Try a shorter word, like “median”, “skew” or “p-value”.</p>'
        + '<button type="button" class="btn btn-ghost" id="clearSearch">Clear search</button></div>');
    }

    if (lessonHits.length) {
      out.push('<div class="result-section"><p class="result-label">Lessons · ' + lessonHits.length + '</p><div class="result-list">');
      lessonHits.forEach(function (hit) {
        var text = hit.stepText || (hit.lesson.title + ' ' + hit.lesson.subtitle);
        out.push('<button type="button" class="result" data-result="lesson" data-lesson="' + hit.li + '" data-step="' + hit.step + '">'
          + '<span class="result-kind">Lesson ' + (hit.li + 1) + ' · ' + esc(hit.lesson.group) + '</span>'
          + '<h3>' + highlight(hit.lesson.title, q) + '</h3>'
          + '<p>' + highlight(snippetAround(text, q, 90), q) + '</p>'
          + '</button>');
      });
      out.push('</div></div>');
    }

    if (termHits.length) {
      out.push('<div class="result-section"><p class="result-label">Glossary · ' + termHits.length + '</p><div class="result-list">');
      termHits.forEach(function (term) {
        out.push('<button type="button" class="result" data-result="term" data-term="' + esc(term) + '">'
          + '<span class="result-kind">Glossary term</span>'
          + '<h3>' + highlight(term, q) + '</h3>'
          + '<p>' + highlight(glossary[term], q) + '</p>'
          + '</button>');
      });
      out.push('</div></div>');
    }

    el.main.innerHTML = out.join('');
    document.title = 'Search · Stats Visualized';
  }

  /* ── Actions ─────────────────────────────────────────────────── */

  function openGroup(name) {
    if (name) state.openGroups.add(name);
  }

  function applyNavState() {
    var buttons = el.nav.querySelectorAll('button[data-view]');
    Array.prototype.forEach.call(buttons, function (btn) {
      var active = btn.getAttribute('data-view') === state.view;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
    });
  }

  function renderAll() {
    var wide = state.view !== 'lessons' || !!state.query;
    el.layout.classList.toggle('wide', wide);
    el.menuBtn.hidden = wide;
    document.body.classList.toggle('side-collapsed', state.collapsed);
    applyNavState();

    if (wide) {
      el.sidebar.innerHTML = '';
      el.card.innerHTML = '';
    } else {
      renderSidebar();
    }
    renderMain();
    if (!wide) renderCard();
  }

  function goLesson(index, step) {
    var lesson = lessons[index];
    if (!lesson) return;
    state.view = 'lessons';
    state.li = index;
    state.si = clamp(Number(step) || 0, 0, lesson.steps.length - 1);
    state.query = '';
    el.search.value = '';
    openGroup(lesson.group);
    closeDrawer();
    persist();
    renderAll();
    scrollTopSmooth();
  }

  function switchView(view) {
    state.view = view;
    state.query = '';
    state.focusTerm = null;
    el.search.value = '';
    closeDrawer();
    persist();
    renderAll();
    window.scrollTo(0, 0);
  }

  function setStep(stepIndex) {
    var lesson = lessons[state.li];
    if (!lesson) return;
    state.si = clamp(stepIndex, 0, lesson.steps.length - 1);
    persist();
    renderAll();
    scrollTopSmooth();
  }

  function nextStep() {
    var lesson = lessons[state.li];
    if (!lesson) return;
    markDone(lesson.id, state.si);

    if (state.si < lesson.steps.length - 1) {
      state.si += 1;
      persist();
      renderAll();
      scrollTopSmooth();
      focusIn(el.card, '#nextBtn');
      return;
    }

    if (state.li < lessons.length - 1) {
      openGroup(lessons[state.li + 1].group);
      state.li += 1;
      state.si = 0;
      persist();
      renderAll();
      scrollTopSmooth();
      return;
    }

    persist();
    switchView('practice');
  }

  function prevStep() {
    var lesson = lessons[state.li];
    if (!lesson) return;
    if (state.si > 0) {
      state.si -= 1;
      persist();
      renderAll();
      scrollTopSmooth();
      focusIn(el.card, '#prevBtn');
      return;
    }
    if (state.li > 0) {
      var prev = lessons[state.li - 1];
      openGroup(prev.group);
      state.li -= 1;
      state.si = prev.steps.length - 1;
      persist();
      renderAll();
      scrollTopSmooth();
    }
  }

  function refreshQuiz(lessonId) {
    var lesson = findLesson(lessonId);
    if (!lesson) return;
    var boxes = document.querySelectorAll('[data-quiz="' + lessonId + '"]');
    Array.prototype.forEach.call(boxes, function (box) {
      box.innerHTML = quizInner(lesson);
    });
  }

  function onQuizClick(lessonId, picked) {
    var lesson = findLesson(lessonId);
    if (!lesson || !lesson.quiz) return;
    var existing = progress.quiz[lessonId];
    if (existing && existing.ok) return;
    var ok = picked === lesson.quiz.answer;
    progress.quiz[lessonId] = { pick: picked, ok: ok };

    if (ok) {
      if (state.view !== 'practice' && lessons[state.li] && lessons[state.li].id === lessonId) {
        markDone(lessonId, lesson.steps.length - 1);
      }
    }
    persist();

    if (state.view === 'practice') {
      refreshQuiz(lessonId);
      updatePracticeBar();
      var cardBox = document.querySelector('.quiz-card [data-quiz="' + lessonId + '"]');
      if (cardBox) focusIn(cardBox, '.quiz-opt[data-opt="' + picked + '"]');
    } else {
      renderCard();
      renderSidebar();
      focusIn(el.card, '.quiz-opt[data-opt="' + picked + '"]');
    }
  }

  function resetProgress() {
    progress = { steps: {}, quiz: {} };
    persist();
    renderAll();
  }

  function openDrawer() {
    document.body.classList.add('sidebar-open');
  }

  function closeDrawer() {
    document.body.classList.remove('sidebar-open');
  }

  /* ── Event wiring ────────────────────────────────────────────── */

  function bind() {
    el.nav.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-view]');
      if (btn) switchView(btn.getAttribute('data-view'));
    });

    el.brandBtn.addEventListener('click', function (e) {
      e.preventDefault();
      switchView('lessons');
    });

    el.menuBtn.addEventListener('click', function () {
      if (window.innerWidth <= 780) {
        if (document.body.classList.contains('sidebar-open')) closeDrawer(); else openDrawer();
      } else {
        state.collapsed = !state.collapsed;
        persist();
        renderAll();
      }
    });

    el.backdrop.addEventListener('click', closeDrawer);

    window.addEventListener('resize', function () {
      if (window.innerWidth > 780 && document.body.classList.contains('sidebar-open')) closeDrawer();
    });

    el.search.addEventListener('input', function () {
      var next = el.search.value.trim();
      if (next === state.query) return;
      state.query = next;
      renderAll();
    });

    el.search.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (el.search.value) {
          el.search.value = '';
          state.query = '';
          renderAll();
        } else {
          el.search.blur();
        }
      }
    });

    el.sidebar.addEventListener('click', function (e) {
      var item = e.target.closest('.tree-item');
      if (item) {
        goLesson(parseInt(item.getAttribute('data-lesson'), 10), 0);
        return;
      }
      if (e.target.closest('#collapseBtn')) {
        if (window.innerWidth <= 780) {
          closeDrawer();
        } else {
          state.collapsed = true;
          persist();
          renderAll();
        }
        return;
      }
      var reset = e.target.closest('#resetBtn');
      if (reset) {
        if (reset.getAttribute('data-armed') === '1') {
          resetProgress();
        } else {
          reset.setAttribute('data-armed', '1');
          reset.textContent = 'Tap again to reset';
          reset.style.color = '#c45518';
          window.setTimeout(function () {
            if (reset.isConnected) {
              reset.setAttribute('data-armed', '0');
              reset.textContent = 'Reset';
              reset.style.color = '';
            }
          }, 3200);
        }
      }
    });

    el.sidebar.addEventListener('toggle', function (e) {
      var details = e.target;
      if (!details || !details.classList || !details.classList.contains('group')) return;
      var name = details.getAttribute('data-group');
      if (details.open) state.openGroups.add(name); else state.openGroups.delete(name);
      persist();
    }, true);

    el.main.addEventListener('click', function (e) {
      var opt = e.target.closest('.quiz-opt');
      if (opt) {
        var box = opt.closest('[data-quiz]');
        if (box) onQuizClick(box.getAttribute('data-quiz'), parseInt(opt.getAttribute('data-opt'), 10));
        return;
      }
      var result = e.target.closest('[data-result]');
      if (result) {
        var kind = result.getAttribute('data-result');
        if (kind === 'lesson') {
          goLesson(parseInt(result.getAttribute('data-lesson'), 10), parseInt(result.getAttribute('data-step'), 10) || 0);
        } else if (kind === 'term') {
          state.view = 'glossary';
          state.query = '';
          el.search.value = '';
          state.focusTerm = result.getAttribute('data-term');
          closeDrawer();
          persist();
          renderAll();
        }
        return;
      }
      if (e.target.closest('#clearSearch')) {
        state.query = '';
        el.search.value = '';
        renderAll();
        el.search.focus();
      }
    });

    el.card.addEventListener('click', function (e) {
      var lesson = lessons[state.li];
      if (!lesson) return;

      var check = e.target.closest('.check-toggle');
      if (check) {
        var idx = parseInt(check.getAttribute('data-check'), 10);
        toggleDone(lesson.id, idx);
        persist();
        renderCard();
        renderSidebar();
        focusIn(el.card, '.check-toggle[data-check="' + idx + '"]');
        return;
      }
      var go = e.target.closest('.check-go');
      if (go) {
        setStep(parseInt(go.getAttribute('data-step'), 10));
        return;
      }
      if (e.target.closest('#prevBtn')) { prevStep(); return; }
      if (e.target.closest('#nextBtn')) { nextStep(); return; }

      var opt = e.target.closest('.quiz-opt');
      if (opt) {
        onQuizClick(lesson.id, parseInt(opt.getAttribute('data-opt'), 10));
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target;
      var tag = t && t.tagName ? t.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable)) return;

      if (e.key === 'Escape' && document.body.classList.contains('sidebar-open')) {
        closeDrawer();
        return;
      }
      if (state.view !== 'lessons' || state.query) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); nextStep(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prevStep(); }
    });
  }

  /* ── Boot ────────────────────────────────────────────────────── */

  function init() {
    if (!lessons.length) {
      el.main.innerHTML = '<div class="empty"><p>No lessons are loaded. Make sure lessons.js sits next to index.html.</p></div>';
      return;
    }
    if (state.view === 'lessons') openGroup(lessons[state.li].group);
    closeDrawer();
    bind();
    renderAll();
  }

  init();
})();
