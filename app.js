/* 交互：检索、估算、验收清单、导航、图表入场。无网络调用。
   动效原则见 styles.css 的“动效”一节：系统开启“减少动态效果”时，这里不再主动触发任何动画。 */
(function () {
  'use strict';
  var P = window.Procure, C = window.Cards;
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function n(v) { var x = +v; return isNaN(x) ? 0 : x; }
  /* 重播一次 CSS 动画：去掉类、强制重排、再加回 */
  function replay(el, cls) { if (reduce || !el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  /* ---------- 检索 ---------- */
  var blank = function () { return { q: '', cats: [], provs: [], hasBudget: false, noFloor: false }; };
  var st = blank(), shown = RECORDS;
  var provList = Object.keys(P.facets(RECORDS).prov).sort(function (a, b) { return a.localeCompare(b, 'zh'); });

  function facets() {
    var fc = P.facets(P.search(RECORDS, { q: st.q, provs: st.provs, hasBudget: st.hasBudget, noFloor: st.noFloor })).cat;
    var pc = P.facets(P.search(RECORDS, { q: st.q, cats: st.cats, hasBudget: st.hasBudget, noFloor: st.noFloor })).prov;
    $('catBtns').innerHTML = Object.keys(CAT).map(function (k) { return C.catChip(k, st.cats.indexOf(k) > -1, fc[k] || 0); }).join('');
    $('provs').innerHTML = provList.map(function (p) { return C.provChip(p, st.provs.indexOf(p) > -1, pc[p] || 0); }).join('');
  }
  function render(animate) {
    facets();
    shown = P.search(RECORDS, st);
    $('count').textContent = shown.length === RECORDS.length ? '全部 ' + RECORDS.length + ' 条' : '找到 ' + shown.length + ' 条，共 ' + RECORDS.length + ' 条';
    var el = $('list');
    el.classList.remove('enter');
    el.innerHTML = shown.length ? shown.map(C.caseCard).join('') : '<li class="empty">没有同时满足这些条件的案例。少填一个关键词，或者点“清空条件”。</li>';
    $('qClear').hidden = !st.q;
    if (animate) replay(el, 'enter');
  }
  /* 从页面别处（首屏的分类格、图表上的点）带着条件跳过来 */
  function apply(next, animate) {
    st = next;
    $('q').value = st.q; $('hasBudget').checked = st.hasBudget; $('noFloor').checked = st.noFloor;
    render(animate);
  }

  $('q').addEventListener('input', function () { st.q = this.value; render(true); });
  $('qClear').addEventListener('click', function () { st.q = ''; $('q').value = ''; render(true); $('q').focus(); });
  function chips(id, attr, list) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('[data-' + attr + ']'); if (!b) return;
      var v = b.dataset[attr], i = st[list].indexOf(v);
      if (i > -1) st[list].splice(i, 1); else st[list].push(v);
      render(true);
      var nb = document.querySelector('[data-' + attr + '="' + v + '"]'); if (nb) nb.focus({ preventScroll: true });
    });
  }
  chips('catBtns', 'cat', 'cats'); chips('provs', 'prov', 'provs');
  $('hasBudget').onchange = function () { st.hasBudget = this.checked; render(true); };
  $('noFloor').onchange = function () { st.noFloor = this.checked; render(true); };
  $('reset').onclick = function () { apply(blank(), true); };
  $('csv').onclick = function () {
    var csv = P.toCSV(shown, CAT), blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '养老采购案例-' + shown.length + '条.csv';
    document.body.appendChild(a); a.click(); a.remove();
    window.__lastCSV = csv;
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-cat-link],[data-find]'); if (!a) return;
    var next = blank();
    if (a.dataset.catLink) next.cats = [a.dataset.catLink];
    else { var r = RECORDS.filter(function (x) { return x.id === a.dataset.find; })[0]; if (r) next.q = r.name; }
    apply(next, true);
  });
  render(false);

  /* ---------- 分段控件（WAI-ARIA APG 的 radiogroup 写法：点选，方向键切换） ---------- */
  function segment(el, attr, onChange) {
    var prop = attr.replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); });
    var btns = function () { return all('[data-' + attr + ']', el); };
    function set(v, focus) {
      btns().forEach(function (b, i) {
        var on = b.dataset[prop] === v;
        b.setAttribute('aria-checked', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
        if (on) { el.style.setProperty('--i', i); if (focus) b.focus(); }
      });
      onChange(v);
    }
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-' + attr + ']'); if (b) set(b.dataset[prop], false); });
    el.addEventListener('keydown', function (e) {
      var bs = btns(), i = bs.indexOf(document.activeElement); if (i < 0) return;
      var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return; e.preventDefault();
      set(bs[(i + d + bs.length) % bs.length].dataset[prop], true);
    });
    return set;
  }

  /* ---------- 估算 ---------- */
  /* 滑杆的量程：比参考区间上限略宽一点，区间落在滑杆里段 */
  var RANGE = { bath: { max: 500, step: 5 }, home: { max: 100, step: 1 }, adapt: { max: 4000, step: 100 }, coord: { max: 1, step: 1 } };
  var peerCount = 0, estCat = 'bath';
  function calc() {
    var o = { cat: estCat, people: n($('ePeople').value), times: n($('eTimes').value), unit: n($('eUnit').value), mgmt: n($('eMgmt').value), ins: n($('eIns').value) };
    var r = P.estimate(o, PRICE, RECORDS), p = PRICE[estCat];
    if (r.error) { $('eTotal').textContent = '—'; $('ePer').textContent = r.error; $('peerBar').innerHTML = ''; $('peerTxt').textContent = ''; $('eWarn').innerHTML = ''; peerCount = 0; return; }
    var big = C.bigYuan(r.total);
    if ($('eTotal').textContent !== big.text) { $('eTotal').innerHTML = big.html; replay($('eTotal'), 'settle'); }
    $('ePer').textContent = '人均 ' + C.yuan(r.perPerson) + (estCat === 'adapt' ? '（每户）' : '/年');
    $('eRange').textContent = '对话给出的参考单价 ' + p.min + '–' + p.max + ' 元/' + p.unit + '，默认填 ' + p.def + '（建议值，未独立核验）。';
    /* 同类项目的刻度：数量没变就只挪位置，“本次”标记才会滑过去 */
    var bar = $('peerBar'), pp = C.peer(r);
    if (peerCount !== r.peers.length) { bar.innerHTML = r.peers.map(function () { return '<i></i>'; }).join('') + '<em>本次</em>'; peerCount = r.peers.length; }
    all('i', bar).forEach(function (node, i) { node.style.left = pp.pts[i].left; node.title = pp.pts[i].title; });
    var em = bar.querySelector('em'); em.style.left = pp.at + '%'; em.className = pp.emCls;
    $('peerTxt').textContent = pp.txt;
    $('eWarn').innerHTML = r.warn.map(function (w) { return '<li>' + C.icon('triangle-alert') + '<span>' + C.esc(w) + '</span></li>'; }).join('');
  }
  function rangeSetup(cat) {
    var r = RANGE[cat], p = PRICE[cat], off = cat === 'coord', slider = $('eUnitRange');
    slider.max = r.max; slider.step = r.step; slider.disabled = off;
    $('eUnitMax').textContent = r.max;
    var band = $('eUnitBand');
    band.hidden = !p.max;
    if (p.max) { band.style.setProperty('--bl', (p.min / r.max * 100) + '%'); band.style.setProperty('--bw', ((p.max - p.min) / r.max * 100) + '%'); }
    $('eUnit').disabled = off;
    all('button', $('eUnit').closest('.stepper')).forEach(function (b) { b.disabled = off; });
    /* 预约协调没有单价：提示参考平台类案例的预算 */
    $('eUnit').closest('.field-unit').querySelector('.flabel').textContent = off ? '单价（这一类没有单价）' : '单价（元）';
  }
  function setCat(cat) {
    estCat = cat;
    if (PRICE[cat].def) { $('eUnit').value = PRICE[cat].def; $('eUnitRange').value = PRICE[cat].def; }
    $('timesWrap').hidden = cat === 'adapt' || cat === 'coord';
    rangeSetup(cat); calc();
    if (cat === 'coord') $('eRange').textContent = '这一类没有单价。参考平台项目预算：' + RECORDS.filter(function (x) { return x.cat === 'coord'; }).map(function (x) { return SHORT[x.id] + ' ' + x.budget + ' 万元'; }).join('、') + '（未独立核验）。';
  }
  segment($('eCatSeg'), 'est-cat', setCat);
  $('estForm').addEventListener('input', function (e) {
    if (e.target.id === 'eUnitRange') $('eUnit').value = e.target.value;
    else if (e.target.id === 'eUnit') $('eUnitRange').value = e.target.value;
    calc();
  });
  /* 步进按钮：按一下加减一档，改输入框再触发 input，和手动输入走同一条路 */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-step]'); if (!b || b.disabled) return;
    var parts = b.dataset.step.split(':'), input = $(parts[0]), dir = +parts[1];
    var step = input.id === 'eUnit' ? RANGE[estCat].step : input.id === 'eIns' ? 5 : 1;
    input.value = Math.max(n(input.min), n(input.value) + dir * step);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  all('.stepper input[type=number]').forEach(function (input) { input.addEventListener('blur', function () { if (!input.value) { input.value = input.min || 0; input.dispatchEvent(new Event('input', { bubbles: true })); } }); });
  setCat('bath');

  /* ---------- 验收清单 ---------- */
  function prog() {
    var boxes = all('.acc-list input'), done = boxes.filter(function (b) { return b.checked; }).length;
    $('accProg').textContent = '已勾选 ' + done + ' / ' + boxes.length;
    $('accBar').style.width = (boxes.length ? done / boxes.length * 100 : 0) + '%';
  }
  $('accCommon').innerHTML = ACC.common.map(function (t, i) { return C.accItem(t, i, 'common'); }).join('');
  var accCat = 'bath';
  function acc(cat) {
    accCat = cat;
    $('accSpec').innerHTML = ACC[cat].map(function (t, i) { return C.accItem(t, ACC.common.length + i, 'spec'); }).join('');
    $('accSpecName').textContent = CAT[cat].zh; $('accSpecN').textContent = ACC[cat].length + ' 条';
    $('copied').textContent = ''; prog();
  }
  segment($('aCatSeg'), 'acc-cat', acc);
  document.querySelector('.acc-cols').addEventListener('change', prog);
  $('copy').onclick = function () {
    var list = P.checklist(accCat, ACC);
    var txt = CAT[accCat].zh + ' 验收清单（来源：用户 Grok 对话，未独立核验）\n' + list.map(function (t, i) { return '□ ' + (i + 1) + '. ' + t; }).join('\n');
    window.__lastCopy = txt;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { $('copied').textContent = '已复制 ' + list.length + ' 条'; }, function () { $('copied').textContent = '浏览器不允许自动复制，请手动选中清单。'; });
  };
  acc('bath');

  /* ---------- 导航 ---------- */
  var gnav = $('gnav'), menu = gnav.querySelector('.gnav-menu');
  function nav(open) { gnav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open ? 'true' : 'false'); menu.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单'); document.body.classList.toggle('nav-open', open); }
  menu.addEventListener('click', function () { nav(!gnav.classList.contains('open')); });
  $('gnavLinks').addEventListener('click', function (e) { if (e.target.closest('a')) nav(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && gnav.classList.contains('open')) { nav(false); menu.focus(); } });
  window.matchMedia('(min-width: 901px)').addEventListener('change', function (e) { if (e.matches) nav(false); });

  /* 当前在第几节：导航下划线和报告目录高亮。按位置算，比 IntersectionObserver 稳。 */
  var secEls = all('main > section[id]'), navLinks = all('#gnavLinks a'), tocLinks = all('.toc a'), docH2 = all('.doc-body h2[id]');
  function spy() {
    var y = Math.max(120, window.innerHeight * 0.35), cur = null, curH = null;
    secEls.forEach(function (s) { if (s.getBoundingClientRect().top <= y) cur = s.id; });
    navLinks.forEach(function (a) { if (a.getAttribute('href') === '#' + cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    docH2.forEach(function (h) { if (h.getBoundingClientRect().top <= y) curH = h.id; });
    tocLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + curH); });
  }
  var ticking = false;
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; spy(); }); } }, { passive: true });
  spy();

  /* ---------- 图表入场：进入视口时画一次 ---------- */
  var charts = all('.chart');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: 0.15, rootMargin: '0px 0px -4% 0px' });
    charts.forEach(function (el) { io.observe(el); });
  } else charts.forEach(function (el) { el.classList.add('in'); });
})();
