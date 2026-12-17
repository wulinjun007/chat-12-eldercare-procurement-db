'use strict';
/* 图表全部用 HTML + CSS 画：文字跟着字号走，窄屏自动重排，读屏软件读到的是真实文本。 */
const M = require('./model.cjs');
const { CAT, RECORDS, SHORT, byId, PRICE_ROWS, SETTLE, PROV_GRID, PROVS, stats } = M;
const { icon } = require('./icons.cjs');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = (v, max) => +(v / max * 100).toFixed(2) + '%';
const num = v => v.toLocaleString('en-US');
const cs = k => '--c:' + CAT[k].color + ';--cd:' + CAT[k].onDark;

function appIcon(k, cls) { return '<span class="appicon' + (cls ? ' ' + cls : '') + '" style="' + cs(k) + '" aria-hidden="true">' + icon(CAT[k].icon) + '</span>'; }

/* 单价一览：每个点都能点回检索台，看那一条案例。 */
function priceChart() {
  let last = null;
  const rows = PRICE_ROWS.map((row, i) => {
    const first = row.cat !== last; last = row.cat;
    const band = row.band ? '<span class="pband" style="left:' + pct(row.band[0], row.max) + ';width:' + pct(row.band[1] - row.band[0], row.max) + '"></span>' : '';
    const pts = row.points.map(p => {
      const x = p.to != null ? p.to : p.v, from = p.from != null ? p.from : p.v;
      const end = x / row.max > 0.72 ? ' pend' : from / row.max < 0.16 ? ' pstart' : '';
      const ids = p.ids.join(' ');
      if (p.from != null) return '<a class="ppt prange' + end + '" href="#tool" data-find="' + ids + '" style="left:' + pct(p.from, row.max) + ';width:' + pct(p.to - p.from, row.max) + '"><em style="left:' + (end ? '100%' : '50%') + '">' + esc(p.label) + '</em></a>';
      return '<a class="ppt pdot' + (p.cap ? ' pcap' : '') + end + '" href="#tool" data-find="' + ids + '" style="left:' + pct(p.v, row.max) + '"><i></i><em>' + esc(p.label) + '</em></a>';
    }).join('');
    const said = CAT[row.cat].zh + '，' + row.unit + '：' + row.points.map(p => p.label).join('；') + (row.band ? '；参考区间 ' + row.band[0] + ' 到 ' + row.band[1] : '');
    return '<div class="prow chart-anim" style="--c:' + CAT[row.cat].color + ';--i:' + i + '">' +
      '<div class="plabel">' + (first ? '<b>' + CAT[row.cat].zh + '</b>' : '<b class="sr-only">' + CAT[row.cat].zh + '</b>') + '<span>' + row.unit + '</span></div>' +
      '<div class="ptrack" role="img" aria-label="' + esc(said) + '">' + band + pts + '</div>' +
      '<div class="pticks" aria-hidden="true"><span>0</span><span>' + num(row.max / 2) + '</span><span>' + num(row.max) + '</span></div></div>';
  }).join('');
  return rows + '<p class="prow-coord"><span class="plabel"><b>' + CAT.coord.zh + '</b><span>没有人次单价</span></span><span class="pnote">按项目立项：铜川 209.7 万元、石嘴山 60 万元。见<a href="#tool" data-cat-link="coord">这 2 条</a>。</span></p>';
}

/* 项目预算：11 条写了预算的案例，按金额从大到小。 */
function budgetChart() {
  const list = RECORDS.filter(r => r.budget != null).sort((a, b) => b.budget - a.budget);
  const max = stats.budgetMax;
  const rows = list.map((r, i) => '<a class="brow chart-anim" href="#tool" data-find="' + r.id + '" style="--c:' + CAT[r.cat].color + ';--i:' + i + '">' +
    '<span class="bname">' + esc(SHORT[r.id]) + '<small>' + CAT[r.cat].short + '</small></span>' +
    '<span class="bbar"><i style="width:' + pct(r.budget, max) + '"></i></span>' +
    '<span class="bval">' + esc(r.budget) + '<small>万元</small></span></a>').join('');
  const miss = RECORDS.filter(r => r.budget == null).map(r => esc(SHORT[r.id])).join('、');
  return '<div class="bchart">' + rows + '</div><p class="chart-note">没写预算的 ' + stats.noBudget + ' 条：' + miss + '。</p>';
}

/* 省份格网地图。实心 = 有专门案例；虚线 = 只在“多地”项目里被提到。 */
function tileMap(o) {
  o = o || {};
  const tiles = PROV_GRID.map(([name, col, row]) => {
    const p = PROVS[name];
    const cats = [...new Set(p.ids.map(id => byId[id].cat))];
    let cls = 'tile', style = 'grid-column:' + col + ';grid-row:' + row, tip = name + '：没有案例'; /* col、row 都从 1 起算 */
    if (cats.length) {
      cls += ' tile-on';
      const cs2 = cats.map(k => CAT[k].color);
      style += cats.length > 1 ? ';background:linear-gradient(90deg,' + cs2[0] + ' 50%,' + cs2[1] + ' 50%)' : ';background:' + cs2[0];
      tip = name + '：' + p.ids.length + ' 条——' + p.ids.map(id => byId[id].name + '（' + CAT[byId[id].cat].zh + '）').join('；');
    } else if (p.mention.length) {
      cls += ' tile-mention';
      tip = name + '：只在“多地”项目里被提到（' + p.mention.join('、') + '）';
    }
    const n = p.ids.length;
    return '<span class="' + cls + '" style="' + style + ';--i:' + row + '" title="' + esc(tip) + '"><span class="tname">' + name + '</span>' + (n > 1 ? '<b class="tn">' + n + '</b>' : '') + '</span>';
  }).join('');
  const said = '案例分布在 ' + stats.provs + ' 个省市：' + Object.values(PROVS).filter(p => p.ids.length).map(p => p.name + ' ' + p.ids.length + ' 条').join('，') + '。另有 ' + stats.mention + ' 个省市只在多地项目里被提到。';
  return '<div class="tmap' + (o.compact ? ' tmap-compact' : '') + '" role="img" aria-label="' + esc(said) + '">' + tiles + '</div>';
}

/* 地图的文字版：每个省市一行，后面是案例简称，点简称跳到检索台。 */
function provList() {
  const rows = Object.values(PROVS).filter(p => p.ids.length).sort((a, b) => b.ids.length - a.ids.length || a.name.localeCompare(b.name, 'zh'));
  return '<ul class="prov-list chart-anim" aria-label="各省市对应的案例">' + rows.map(p => '<li style="--i:' + p.row + '"><b>' + p.name + '</b><span>' + p.ids.map(id => '<a href="#tool" data-find="' + id + '" style="' + cs(byId[id].cat) + '">' + esc(SHORT[id]) + '</a>').join('') + '</span></li>').join('') + '</ul>';
}

function mapLegend() {
  return '<ul class="cat-legend" aria-label="图例">' + M.CATS.map(k => '<li style="' + cs(k) + '"><i></i>' + CAT[k].zh + '<b>' + stats.byCat[k] + '</b></li>').join('') + '</ul>';
}

/* 结算方式：每格一条案例，按归纳的分组排列。 */
function settleChart() {
  return '<div class="schart">' + SETTLE.map((g, i) => {
    const cells = g.ids.map(id => { const r = byId[id]; return '<a class="scell" href="#tool" data-find="' + id + '" style="' + cs(r.cat) + '" title="' + esc(r.id + ' ' + r.name + ' · 原公告写法：' + r.settle) + '">' + esc(SHORT[id]) + '<small>' + CAT[r.cat].short + '</small></a>'; }).join('');
    return '<div class="srow chart-anim" style="--i:' + i + '"><span class="sname">' + g.zh + '<b>' + g.ids.length + '</b></span><span class="scells">' + cells + '</span><span class="snote">' + esc(g.note) + '</span></div>';
  }).join('') + '</div>';
}

/* 评分环：直径 44，半径 18，周长 113.1。 */
function ring(score) {
  const C = 2 * Math.PI * 18;
  return '<svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle class="ring-bg" cx="22" cy="22" r="18"/><circle class="ring-fg" cx="22" cy="22" r="18" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - score / 100)).toFixed(1) + '"/></svg>';
}

module.exports = { appIcon, priceChart, budgetChart, tileMap, mapLegend, provList, settleChart, ring, esc, cs };
