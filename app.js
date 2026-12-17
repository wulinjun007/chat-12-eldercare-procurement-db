(function () {
  'use strict';
  var P = window.Procure, $ = function (id) { return document.getElementById(id); };
  var st = { q: '', cats: [], provs: [], hasBudget: false, noFloor: false };
  var shown = RECORDS;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function yuan(n) { return n >= 10000 ? (n / 10000).toFixed(n >= 1e6 ? 0 : 1).replace(/\.0$/, '') + ' 万元' : Math.round(n).toLocaleString('zh-CN') + ' 元'; }
  function icon(k) { return '<svg aria-hidden="true"><use href="#i-' + k + '"/></svg>'; }

  var provList = Object.keys(P.facets(RECORDS).prov).sort(function (a, b) { return a.localeCompare(b, 'zh'); });
  function renderFacets() {
    var base = P.search(RECORDS, { q: st.q, provs: st.provs, hasBudget: st.hasBudget, noFloor: st.noFloor });
    var fc = P.facets(base).cat;
    $('catBtns').innerHTML = Object.keys(CAT).map(function (k) {
      return '<button type="button" class="cat-btn" data-cat="' + k + '" aria-pressed="' + (st.cats.indexOf(k) > -1) + '" style="--c:' + CAT[k].color + '"><span style="color:' + (st.cats.indexOf(k) > -1 ? '#fff' : CAT[k].color) + '">' + icon(k) + '</span>' + esc(CAT[k].zh) + '<span class="n">' + (fc[k] || 0) + '</span></button>';
    }).join('');
    var pc = P.facets(P.search(RECORDS, { q: st.q, cats: st.cats, hasBudget: st.hasBudget, noFloor: st.noFloor })).prov;
    $('provs').innerHTML = provList.map(function (p) { return '<button type="button" data-prov="' + esc(p) + '" aria-pressed="' + (st.provs.indexOf(p) > -1) + '">' + esc(p) + ' ' + (pc[p] || 0) + '</button>'; }).join('');
  }
  function price(r) {
    if (r.uMin == null && r.uMax == null) return '—';
    if (r.uMin != null && r.uMax != null && r.uMin !== r.uMax) return r.uMin + '–' + r.uMax + ' 元/' + r.unit;
    if (r.uMin == null) return '≤ ' + r.uMax + ' 元/' + r.unit;
    return r.uMin + ' 元/' + r.unit;
  }
  function renderList() {
    shown = P.search(RECORDS, st);
    $('count').textContent = '找到 ' + shown.length + ' 条（共 ' + RECORDS.length + ' 条）';
    if (!shown.length) { $('list').innerHTML = '<li class="empty">没有同时满足这些条件的案例。试试减少关键词，或点“清空条件”。</li>'; return; }
    $('list').innerHTML = shown.map(function (r) {
      return '<li class="case" style="--c:' + CAT[r.cat].color + '"><div class="case-h"><span class="id">' + r.id + '</span><b>' + esc(r.name) + '</b></div>' +
        '<p class="meta">' + esc(CAT[r.cat].zh) + ' · ' + esc(r.prov) + (r.year ? ' · ' + r.year + ' 年' : ' · 年份未写') + '</p>' +
        '<div class="kv"><div><span>预算</span>' + (r.budget != null ? r.budget + ' 万元' : '未写') + '</div><div><span>单价</span>' + esc(price(r)) + '</div><div><span>数量 / 范围</span>' + esc(r.qty || '—') + '</div><div><span>结算</span>' + esc(r.settle || '—') + '</div></div>' +
        (r.acc && r.acc.length ? '<p class="accs"><span>验收：</span>' + r.acc.map(esc).join(' · ') + '</p>' : '') +
        (r.std ? '<p class="meta">引用标准：' + esc(r.std) + '</p>' : '') +
        '<span class="unv">来源：用户 Grok 对话，未独立核验</span></li>';
    }).join('');
  }
  function all() { renderFacets(); renderList(); }

  $('q').addEventListener('input', function () { st.q = this.value; all(); });
  $('catBtns').addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (!b) return; var k = b.dataset.cat, i = st.cats.indexOf(k); if (i > -1) st.cats.splice(i, 1); else st.cats.push(k); all(); var nb = document.querySelector('[data-cat="' + k + '"]'); if (nb) nb.focus(); });
  $('provs').addEventListener('click', function (e) { var b = e.target.closest('[data-prov]'); if (!b) return; var k = b.dataset.prov, i = st.provs.indexOf(k); if (i > -1) st.provs.splice(i, 1); else st.provs.push(k); all(); var nb = document.querySelector('[data-prov="' + k + '"]'); if (nb) nb.focus(); });
  $('hasBudget').onchange = function () { st.hasBudget = this.checked; all(); };
  $('noFloor').onchange = function () { st.noFloor = this.checked; all(); };
  $('reset').onclick = function () { st = { q: '', cats: [], provs: [], hasBudget: false, noFloor: false }; $('q').value = ''; $('hasBudget').checked = $('noFloor').checked = false; all(); };
  $('csv').onclick = function () {
    var blob = new Blob(['\ufeff' + P.toCSV(shown, CAT)], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '养老采购案例-' + shown.length + '条.csv'; document.body.appendChild(a); a.click(); a.remove();
    window.__lastCSV = P.toCSV(shown, CAT);
  };

  // 估算
  var lastCat = null;
  function est() {
    var cat = $('eCat').value, p = PRICE[cat];
    if (cat !== lastCat) { if (p.def) $('eUnit').value = p.def; lastCat = cat; }
    $('timesWrap').hidden = cat === 'adapt' || cat === 'coord';
    $('eRange').textContent = cat === 'coord' ? '这一类没有单价，参考平台项目预算：' + RECORDS.filter(function (r) { return r.cat === 'coord'; }).map(function (r) { return r.name + ' ' + r.budget + ' 万元'; }).join('；') + '（未核验）' : '对话给出的参考单价：' + p.min + '–' + p.max + ' 元/' + p.unit + '，默认填 ' + p.def + '（建议值）。';
    var r = P.estimate({ cat: cat, people: +$('ePeople').value, times: +$('eTimes').value, unit: +$('eUnit').value, mgmt: +$('eMgmt').value, ins: +$('eIns').value }, PRICE, RECORDS);
    if (r.error) { $('eTotal').textContent = '—'; $('ePer').textContent = r.error; $('peerBar').innerHTML = ''; $('peerTxt').textContent = ''; $('eWarn').innerHTML = ''; return; }
    $('eTotal').textContent = yuan(r.total);
    $('ePer').textContent = '人均 ' + yuan(r.perPerson) + (cat === 'adapt' ? '（每户）' : '/年');
    if (r.peers.length) {
      var max = Math.max(r.total, r.peers[r.peers.length - 1]) * 1.05, pct = function (v) { return (v / max * 100).toFixed(1) + '%'; };
      $('peerBar').innerHTML = r.peers.map(function (v) { return '<i style="left:' + pct(v) + '" title="' + yuan(v) + '"></i>'; }).join('') + '<em style="left:' + pct(r.total) + '">本次</em>';
      $('peerTxt').textContent = '灰线是同类 ' + r.peers.length + ' 个案例的项目预算（' + yuan(r.peers[0]) + ' – ' + yuan(r.peers[r.peers.length - 1]) + '）。' + (function (k, n) { return k === 0 ? '本次比它们都小' : k === n ? '本次比它们都大' : '本次比其中 ' + k + ' 个大、' + (n - k) + ' 个小'; })(Math.round(r.pos * r.peers.length), r.peers.length) + '。各项目覆盖人数不同，只看量级。';
    } else { $('peerBar').innerHTML = ''; $('peerTxt').textContent = '同类案例都没写项目预算，无法比较。'; }
    $('eWarn').innerHTML = r.warn.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('');
  }
  $('estForm').addEventListener('input', est); $('eCat').addEventListener('change', est);

  // 验收清单
  function acc() {
    var list = P.checklist($('aCat').value, ACC);
    $('accList').innerHTML = list.map(function (t, i) { return '<li><label><input type="checkbox"><span>' + (i + 1) + '. ' + esc(t) + '</span></label></li>'; }).join('');
    $('copied').textContent = '';
  }
  $('aCat').onchange = acc;
  $('copy').onclick = function () {
    var txt = CAT[$('aCat').value].zh + ' 验收清单（来源：用户 Grok 对话，未独立核验）\n' + P.checklist($('aCat').value, ACC).map(function (t, i) { return '□ ' + (i + 1) + '. ' + t; }).join('\n');
    window.__lastCopy = txt;
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { $('copied').textContent = '已复制 ' + P.checklist($('aCat').value, ACC).length + ' 条'; }, function () { $('copied').textContent = '浏览器不允许自动复制，请手动选中上面的清单。'; });
  };

  all(); est(); acc();
})();
