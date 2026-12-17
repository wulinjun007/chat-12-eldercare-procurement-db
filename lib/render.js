/* 页面片段的共用模板：构建时（Node）预渲染用一次，浏览器里（app.js）交互时再渲染。两端共用，保证长得一样。无网络调用。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../data/records.js'), require('./procure.js'));
  else root.Cards = factory({ CAT: CAT, SHORT: SHORT, PRICE: PRICE }, window.Procure);
})(typeof self !== 'undefined' ? self : this, function (D, P) {
  var CAT = D.CAT, SHORT = D.SHORT, PRICE = D.PRICE;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function icon(k) { return '<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-' + k + '"/></svg>'; }
  function num(v) { return v >= 10000 ? v.toLocaleString('en-US') : String(v); }
  /* 元 → 万元：够一万元就换单位，小数只留一位 */
  function yuan(n) { return n >= 10000 ? (n / 10000).toFixed(n >= 1e6 ? 0 : 1).replace(/\.0$/, '') + ' 万元' : Math.round(n).toLocaleString('zh-CN') + ' 元'; }

  /* 预算合计的大数字：数值和单位分开两个 span，单位小一号，整行不换行。text 供程序比较。 */
  function bigYuan(n) {
    var big = n >= 10000, v = big ? (n / 10000).toFixed(n >= 1e6 ? 0 : 1).replace(/\.0$/, '') : Math.round(n).toLocaleString('zh-CN'), u = big ? '万元' : '元';
    return { text: v + ' ' + u, html: '<span class="bn">' + v + '</span> <span class="bu">' + u + '</span>' };
  }

  /* 单价：上下限相同时不写成“40–40”；只有上限时写“≤”。 */
  function price(r) {
    if (r.uMin == null && r.uMax == null) return null;
    if (r.uMin != null && r.uMax != null && r.uMin !== r.uMax) return { v: r.uMin + '–' + r.uMax, unit: '元/' + r.unit };
    if (r.uMin == null) return { v: '≤ ' + num(r.uMax), unit: '元/' + r.unit, cap: true };
    return { v: num(r.uMin), unit: '元/' + r.unit };
  }

  function caseCard(r, i) {
    var c = CAT[r.cat], p = price(r);
    var budget = r.budget != null ? '<strong>' + esc(r.budget) + '<small>万元</small></strong>' : '<strong class="cnum-empty">未写</strong>';
    var unit = p ? '<strong' + (p.cap ? ' class="cnum-cap"' : '') + '>' + esc(p.v) + '<small>' + esc(p.unit) + '</small></strong>' : '<strong class="cnum-empty">—</strong>';
    return '<li class="case" data-id="' + r.id + '" style="--i:' + (i || 0) + ';--c:' + c.color + ';--cd:' + c.onDark + '">' +
      '<div class="case-top"><span class="appicon" aria-hidden="true">' + icon(c.icon) + '</span>' +
      '<div class="case-titles"><h3 class="case-name">' + esc(r.name) + '</h3>' +
      '<p class="case-meta"><span class="unv" title="来源：用户 Grok 对话，未独立核验">未独立核验</span><b>' + r.id + '</b><span>' + esc(c.zh) + '</span><span>' + esc(r.prov) + '</span><span>' + (r.year ? r.year + ' 年' : '年份未写') + '</span></p></div>' +
      '</div>' +
      '<div class="case-nums"><div class="cnum"><span>项目预算</span>' + budget + '</div><div class="cnum"><span>单价</span>' + unit + '</div></div>' +
      '<dl class="case-kv"><div><dt>数量 / 范围</dt><dd>' + esc(r.qty || '—') + '</dd></div><div><dt>结算方式</dt><dd>' + esc(r.settle || '—') + '</dd></div></dl>' +
      (r.acc && r.acc.length ? '<p class="case-acc"><b>验收</b>' + r.acc.map(function (a) { return '<span>' + esc(a) + '</span>'; }).join('') + '</p>' : '') +
      (r.note ? '<p class="case-note">阶段：' + esc(r.note) + '</p>' : '') +
      (r.std ? '<p class="case-note">引用标准：' + esc(r.std) + '</p>' : '') +
      '</li>';
  }

  function catChip(k, on, n) {
    var c = CAT[k];
    return '<button type="button" class="chip chip-cat" data-cat="' + k + '" aria-pressed="' + on + '" style="--c:' + c.color + ';--cd:' + c.onDark + '">' + icon(c.icon) + '<span>' + esc(c.zh) + '</span><b>' + n + '</b></button>';
  }
  function provChip(p, on, n) { return '<button type="button" class="chip chip-sm" data-prov="' + esc(p) + '" aria-pressed="' + on + '"><span>' + esc(p) + '</span><b>' + n + '</b></button>'; }

  /* 估算器右侧：同类项目预算的刻度条。 */
  function peer(r) {
    if (r.error || !r.peers.length) return { bar: '', txt: r.error ? '' : '同类案例都没写项目预算，无法比较。' };
    var max = Math.max(r.total, r.peers[r.peers.length - 1]) * 1.05;
    var pct = function (v) { return +(v / max * 100).toFixed(1); };
    var at = function (v) { return pct(v) + '%'; };
    var self = pct(r.total), emCls = self < 8 ? 'start' : self > 92 ? 'end' : '';
    var k = Math.round(r.pos * r.peers.length), n = r.peers.length;
    var said = k === 0 ? '本次比它们都小' : k === n ? '本次比它们都大' : '本次比其中 ' + k + ' 个大、' + (n - k) + ' 个小';
    return {
      pts: r.peers.map(function (v) { return { left: at(v), title: '项目预算 ' + yuan(v) }; }),
      at: self,
      emCls: emCls,
      bar: r.peers.map(function (v) { return '<i style="left:' + at(v) + '" title="项目预算 ' + yuan(v) + '"></i>'; }).join('') + '<em class="' + emCls + '" style="left:' + at(r.total) + '">本次</em>',
      txt: '竖线是同类 ' + n + ' 个案例的项目预算（' + yuan(r.peers[0]) + ' 到 ' + yuan(r.peers[n - 1]) + '），' + said + '。各项目覆盖人数不同，只看量级。'
    };
  }

  function accItem(t, i, group) { return '<li data-group="' + group + '"><label><input type="checkbox"><span class="box" aria-hidden="true">' + icon('check') + '</span><span class="acc-text"><b>' + (i + 1) + '.</b> ' + esc(t) + '</span></label></li>'; }

  return { esc: esc, icon: icon, num: num, yuan: yuan, bigYuan: bigYuan, price: price, caseCard: caseCard, catChip: catChip, provChip: provChip, peer: peer, accItem: accItem };
});
