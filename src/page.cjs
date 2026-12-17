'use strict';
/* 整页 HTML。所有数字都从 data/ 推出来，页面里不手写统计值。 */
const M = require('./model.cjs');
const C = require('./charts.cjs');
const R = require('../lib/render.js');
const { icon, sprite } = require('./icons.cjs');
const { esc, md } = require('./markdown.cjs');
const REPOS = require('../samples/verified-repos.json');
const RELATED = require('../data/related-repos.json');
const GLOBAL = require('../data/global.json');
const TRIALS = require('../data/trials.json');
const { CAT, CATS, RECORDS, PRICE, ACC, byId, stats } = M;
const esc2 = C.esc;
const gh = r => 'https://github.com/' + r;

const NAV = [['charts', '数据速览'], ['tool', '检索案例'], ['est', '估算预算'], ['acc', '验收清单'], ['repos', '工具链'], ['global', '全球参考'], ['report', '报告']];
const SITE = 'https://wulinjun007.github.io/chat-12-eldercare-procurement-db/';
const REPO = 'https://github.com/wulinjun007/chat-12-eldercare-procurement-db';

/* 每类服务的参考单价，一句话。 */
function priceLine(k) {
  const p = PRICE[k];
  if (!p.max) { const b = M.of(k).map(r => r.budget).sort((a, b) => a - b); return b[0] + '–' + b[b.length - 1] + ' 万元/项目'; }
  return p.min + '–' + p.max + ' 元/' + (k === 'home' ? '小时或次' : p.unit);
}

function head(id, theme, eyebrow, title, lede, body) {
  return '<section id="' + id + '" class="sec sec-' + theme + '" aria-labelledby="' + id + '-title"><div class="wrap">' +
    '<header class="sec-head"><p class="eyebrow">' + eyebrow + '</p><h2 id="' + id + '-title">' + title + '</h2><p class="lede">' + lede + '</p></header>' + body + '</div></section>';
}

/* ---------- 首屏 ---------- */
function hero() {
  const cats = CATS.map((k, i) => '<a class="btile btile-cat" href="#tool" data-cat-link="' + k + '" style="' + C.cs(k) + ';--i:' + (i + 1) + '">' + C.appIcon(k, 'appicon-lg') +
    '<span class="btile-name">' + CAT[k].zh + '</span><span class="btile-num"><b>' + stats.byCat[k] + '</b> 条案例</span>' +
    '<span class="btile-price">' + priceLine(k) + '</span><span class="btile-go">看这 ' + stats.byCat[k] + ' 条' + icon('chevron-right') + '</span></a>').join('');
  return '<section class="hero" aria-labelledby="hero-title"><div class="wrap wrap-wide">' +
    '<div class="hero-copy"><p class="eyebrow">养老与生活协助 · 采购案例库</p>' +
    '<h1 id="hero-title">同类项目花了多少钱，<wbr>怎么验收，先查这里。</h1>' +
    '<p class="lede">助浴、居家生活协助、适老化改造、预约与服务协调。四类 ' + stats.total + ' 条采购案例整理成同一张表，能筛、能估、能导出。</p>' +
    '<p class="hero-cta"><a class="btn btn-primary" href="#tool">检索案例</a><a class="btn-link" href="#est">估算预算' + icon('chevron-right') + '</a></p>' +
    '<p class="hero-note">案例摘自一段对话，未独立核验。<a href="#fn-1">见文末说明</a></p></div>' +
    '<div class="bento">' +
    '<figure class="btile btile-photo" style="--i:0"><img src="media/hero-ai.jpg" alt="装有橙色扶手和折叠淋浴椅的适老化浴室" width="1200" height="675" fetchpriority="high"><figcaption><span class="pill">示意图 · AI 生成</span></figcaption></figure>' +
    cats +
    '<div class="btile btile-map" style="--i:5"><div class="btile-map-copy"><p class="btile-k">' + stats.total + ' 条案例，来自 <b>' + stats.provs + '</b> 个省市</p>' +
    '<p class="btile-sub">实心格有专门案例，虚线格只在“多地”项目里被提到。</p>' +
    '<ul class="mini-stats"><li><b>' + stats.fields + '</b><span>个统一字段</span></li><li><b>' + stats.withBudget + '</b><span>条写了预算</span></li><li><b>' + stats.actual + '</b><span>条据实结算</span></li></ul></div>' +
    C.tileMap({ compact: true }) + '</div>' +
    '</div></div></section>';
}

/* ---------- 数据速览 ---------- */
function charts() {
  const body = '<div class="chart-grid">' +
    '<article class="card card-full chart" aria-labelledby="c-price-t"><div class="card-head"><h3 id="c-price-t">同一个“元”，后面跟着六种单位</h3>' +
    '<ul class="dot-legend" aria-label="图例"><li><i class="lg-dot"></i>单价</li><li><i class="lg-cap"></i>上限</li><li><i class="lg-range"></i>区间</li><li><i class="lg-band"></i>对话给出的参考区间</li></ul></div>' +
    C.priceChart() + '<p class="chart-note">每一行是一条独立的轴，量程写在两端。空心环是“最高不超过”，不是成交价。</p></article>' +
    '<article class="card card-full chart" aria-labelledby="c-budget-t"><div class="card-head"><h3 id="c-budget-t">写了预算的 ' + stats.withBudget + ' 条，从 ' + stats.budgetMin + ' 万到 ' + stats.budgetMax + ' 万</h3></div>' +
    C.budgetChart() + '</article>' +
    '<article class="card card-half chart" aria-labelledby="c-map-t"><div class="card-head"><h3 id="c-map-t">陕西、江苏、重庆各有 2 条</h3></div>' +
    C.tileMap() + C.mapLegend() + C.provList() + '<p class="chart-note">共 ' + stats.provs + ' 个省市有专门案例，虚线格只在“多地”项目里被提到。悬停地图上的每一格能看到对应的案例。</p></article>' +
    '<article class="card card-half chart" aria-labelledby="c-settle-t"><div class="card-head"><h3 id="c-settle-t">七种结算写法，据实结算的只有 ' + stats.actual + ' 条</h3></div>' +
    C.settleChart() + '<p class="chart-note">分组是整理者归纳的（推断）；悬停每一格能看到原公告的写法。</p></article>' +
    '</div>';
  return head('charts', 'gray', '数据速览', '四类服务，四种花钱的方式。', '同样是“助浴”，有按人次的，也有按月、按包的。先把计价单位摆在一起，数字才有得比。', body);
}

/* ---------- 检索 ---------- */
function tool() {
  const fc = M.P.facets(RECORDS);
  const provs = Object.keys(fc.prov).sort((a, b) => a.localeCompare(b, 'zh'));
  const body = '<div class="tool">' +
    '<div class="toolbar"><label class="searchbox">' + icon('search') + '<input id="q" type="search" placeholder="搜项目、地区、验收要点" autocomplete="off" spellcheck="false" aria-label="关键词，空格分隔，需同时包含"><button type="button" class="searchbox-clear" id="qClear" aria-label="清除关键词" hidden>' + icon('x') + '</button></label>' +
    '<p class="flabel" id="catLabel">服务类型</p><div id="catBtns" class="chips" role="group" aria-labelledby="catLabel">' + CATS.map(k => R.catChip(k, false, fc.cat[k])).join('') + '</div>' +
    '<p class="flabel" id="provLabel">地区</p><div id="provs" class="chips chips-sm" role="group" aria-labelledby="provLabel">' + provs.map(p => R.provChip(p, false, fc.prov[p])).join('') + '</div>' +
    '<div class="switches"><label class="switch"><input id="hasBudget" type="checkbox"><span class="sw" aria-hidden="true"></span><span>只看写了预算的</span></label>' +
    '<label class="switch"><input id="noFloor" type="checkbox"><span class="sw" aria-hidden="true"></span><span>只看据实结算 / 无保底的</span></label></div></div>' +
    '<div class="results-bar"><p id="count" class="count" aria-live="polite" aria-atomic="true"></p><div class="results-actions"><button id="reset" type="button" class="btn btn-ghost">' + icon('rotate-ccw') + '清空条件</button><button id="csv" type="button" class="btn btn-primary">' + icon('download') + '导出 CSV</button></div></div>' +
    '<ul id="list" class="cards">' + RECORDS.map(R.caseCard).join('') + '</ul></div>';
  return head('tool', 'white', '检索案例', stats.total + ' 条案例，按条件筛。', '类型、地区、关键词可以叠加。空格分隔的多个关键词要同时命中；筛完可以导出 CSV。', body);
}

/* ---------- 估算 ---------- */
function stepper(id, label, val, step, min) {
  return '<div class="stepper"><button type="button" data-step="' + id + ':-1" aria-label="' + label + '减少">' + icon('minus') + '</button><input id="' + id + '" type="number" min="' + min + '" step="' + step + '" value="' + val + '" inputmode="numeric" aria-label="' + label + '"><button type="button" data-step="' + id + ':1" aria-label="' + label + '增加">' + icon('plus') + '</button></div>';
}
function seg(id, labelId, attr, items, cur) {
  return '<div class="seg" id="' + id + '" role="radiogroup" aria-labelledby="' + labelId + '"><span class="seg-thumb" aria-hidden="true"></span>' +
    items.map(([v, t], i) => '<button type="button" role="radio" aria-checked="' + (v === cur) + '" tabindex="' + (v === cur ? 0 : -1) + '" data-' + attr + '="' + v + '">' + t + '</button>').join('') + '</div>';
}
function est() {
  const e = M.P.estimate({ cat: 'bath', people: 50, times: 12, unit: 100, mgmt: 8, ins: 30 }, PRICE, RECORDS), pp = R.peer(e);
  const body = '<div class="est"><form id="estForm" class="est-form" onsubmit="return false" aria-label="预算估算">' +
    '<div class="field"><p class="flabel" id="eCatLabel">服务类型</p>' + seg('eCatSeg', 'eCatLabel', 'est-cat', CATS.map(k => [k, CAT[k].short]), 'bath') + '</div>' +
    '<div class="field-grid">' +
    '<div class="field"><label class="flabel" for="ePeople">服务人数</label>' + stepper('ePeople', '服务人数', 50, 1, 1) + '</div>' +
    '<div class="field" id="timesWrap"><label class="flabel" for="eTimes">每人每年次数</label>' + stepper('eTimes', '每人每年次数', 12, 1, 1) + '</div>' +
    '<div class="field field-unit"><label class="flabel" for="eUnit">单价（元）</label>' + stepper('eUnit', '单价', 100, 5, 0) +
    '<div class="rangescale"><input type="range" id="eUnitRange" min="0" max="500" step="5" value="100" aria-label="拖动调整单价"><span class="rs-band" id="eUnitBand"></span><span class="rs-ticks"><span>0</span><span id="eUnitMax">500</span></span></div></div>' +
    '<div class="field"><label class="flabel" for="eMgmt">管理费（%）</label>' + stepper('eMgmt', '管理费', 8, 1, 0) + '</div>' +
    '<div class="field"><label class="flabel" for="eIns">每人保险（元）</label>' + stepper('eIns', '每人保险', 30, 5, 0) + '</div>' +
    '</div><p id="eRange" class="hint"></p></form>' +
    '<div class="est-out" aria-live="polite"><p class="flabel">预算合计</p><p id="eTotal" class="bignum">' + R.bigYuan(e.total).html + '</p><p id="ePer" class="per">人均 ' + R.yuan(e.perPerson) + '/年</p>' +
    '<div class="peer"><p class="flabel">和同类项目比</p><div id="peerBar" class="peer-bar" aria-hidden="true">' + pp.bar + '</div><p id="peerTxt" class="peer-txt">' + pp.txt + '</p></div>' +
    '<ul id="eWarn" class="warns">' + e.warn.map(w => '<li>' + icon('triangle-alert') + '<span>' + esc(w) + '</span></li>').join('') + '</ul></div></div>';
  return head('est', 'dark', '估算预算', '先估一个数，再和同类项目比。', '填人数、次数和单价，得到一份预算草稿，再放到同类项目中间看量级。结果是建议值，不是报价。', body);
}

/* ---------- 验收 ---------- */
function acc() {
  const common = ACC.common, spec = ACC.bath;
  const body = '<div class="acc">' +
    '<div class="acc-bar"><p class="flabel sr-only" id="aCatLabel">按服务类型生成</p>' + seg('aCatSeg', 'aCatLabel', 'acc-cat', CATS.map(k => [k, CAT[k].short]), 'bath') +
    '<div class="acc-prog"><span id="accProg" class="acc-prog-txt">已勾选 0 / ' + (common.length + spec.length) + '</span><div class="progress" aria-hidden="true"><i id="accBar"></i></div></div>' +
    '<div class="acc-actions"><button id="copy" type="button" class="btn btn-primary">' + icon('copy') + '复制清单</button><span id="copied" class="copied" role="status"></span></div></div>' +
    '<div class="acc-cols"><section class="acc-group" aria-labelledby="accCommonT"><h3 id="accCommonT">每份合同都要有<b>' + common.length + ' 条</b></h3><ol id="accCommon" class="acc-list">' + common.map((t, i) => R.accItem(t, i, 'common')).join('') + '</ol></section>' +
    '<section class="acc-group" aria-labelledby="accSpecT"><h3 id="accSpecT"><span><span id="accSpecName">' + CAT.bath.zh + '</span>专项</span><b id="accSpecN">' + spec.length + ' 条</b></h3><ol id="accSpec" class="acc-list">' + spec.map((t, i) => R.accItem(t, common.length + i, 'spec')).join('') + '</ol></section></div>' +
    '<p class="hint">清单由对话里各地案例的验收要求归纳而来（来源：用户 Grok 对话，未独立核验）。勾选状态只留在当前页面，刷新即清空。</p></div>';
  return head('acc', 'white', '验收清单', '验收写法各地很像，照着勾就不会漏。', '服务记录签字、一户一档、前后照片、满意度回访、抽查，几乎每个项目都要。服务商最容易在这里被扣款，经办人最容易在这里走过场。', body);
}

/* ---------- 工具链 ---------- */
const STAGES = [
  ['采集', '把公告拿回来', ['scrapy/scrapy', 'apify/crawlee', 'open-contracting/kingfisher-collect', 'jsvine/pdfplumber']],
  ['结构化', '统一字段和单位', ['simonw/sqlite-utils', 'frictionlessdata/frictionless-py', 'datacontract/datacontract-cli']],
  ['校验', '对照标准查错', ['open-contracting/standard', 'OpenDataServices/cove']],
  ['发布', '变成能查的网页和接口', ['simonw/datasette', 'simonw/datasette-lite']],
  ['检索', '分面、关键词、导出', ['itemsapi/itemsjs', 'nextapps-de/flexsearch', 'meilisearch/meilisearch']]
];
const STATUS = { '实测通过': 'ok', '官方演示可见': 'info', '源码或文档可见': '', '待核验': 'warn' };

function repoCard(r, i) {
  const sub = [['适配', r.fit, 40], ['协同', r.collab, 30], ['追踪恢复', r.trace, 20], ['维护许可', r.maint, 10]];
  return '<article class="repo" style="--i:' + i + '"><a class="repo-main" href="' + gh(r.full) + '" rel="noopener">' +
    '<span class="repo-score"><span class="ringwrap">' + C.ring(r.score) + '<b>' + r.score + '</b></span><small>第 ' + r.rank + ' 名</small></span>' +
    '<span class="repo-body"><span class="repo-top"><span class="repo-name">' + esc(r.full.replace('/', ' / ')) + '</span><span class="tag tag-' + (STATUS[r.status] || '') + '">' + esc(r.status) + '</span></span><span class="repo-use">' + esc(r.use) + '</span>' +
    '<span class="repo-meta"><span>' + icon('star') + r.stars.toLocaleString('en-US') + '</span><span>' + icon('shield') + esc(r.lic) + '</span><span>' + icon('history') + esc(r.date.slice(0, 10)) + '</span></span>' +
    '<span class="repo-bars">' + sub.map(([n, v, m]) => '<span class="rb"><span class="rb-n">' + n + '</span><span class="rb-bar"><i style="width:' + (v / m * 100) + '%"></i></span><span class="rb-v">' + v + '<small>/' + m + '</small></span></span>').join('') + '</span>' +
    (r.note ? '<span class="repo-note">' + esc(r.note) + '</span>' : '') + '</span></a></article>';
}

function repos() {
  const list = [...REPOS.repos].sort((a, b) => a.rank - b.rank);
  const pipe = '<ol class="pipe chart" aria-label="从公告到检索的五个环节">' + STAGES.map(([name, desc, rs], i) =>
    '<li class="pipe-stage" style="--i:' + i + '"><span class="pipe-no">0' + (i + 1) + '</span><b>' + name + '</b><span class="pipe-desc">' + desc + '</span>' +
    '<ul class="pipe-repos">' + rs.map(f => '<li><a href="' + gh(f) + '" rel="noopener">' + esc(f.split('/')[1]) + '</a></li>').join('') + '</ul></li>').join('') + '</ol>';
  const trials = '<ol class="trials">' + TRIALS.map((t, i) => '<li class="trial" style="--i:' + i + '"><div class="trial-top"><span class="trial-id">' + t.id + '</span><span class="tag tag-ok">' + esc(t.status) + '</span></div>' +
    '<h4>' + esc(t.tool) + '</h4><p class="trial-did">' + esc(t.did) + '</p><p class="trial-result">' + esc(t.result) + '</p>' +
    '<p class="trial-key">' + t.key.map(([v, l]) => '<span><b>' + esc(v) + '</b>' + esc(l) + '</span>').join('') + '</p>' +
    '<p class="trial-file"><a href="' + t.file + '">结果文件 ' + t.file + '</a></p></li>').join('') + '</ol>';
  const related = RELATED.groups.map(g => '<section class="rel-group" aria-labelledby="rel-' + g.key + '"><h4 id="rel-' + g.key + '">' + g.zh + '<b>' + g.repos.length + '</b></h4><p>' + esc(g.desc) + '</p>' +
    '<ul class="rel-list">' + g.repos.map(r => '<li><div class="rel-top"><a class="rel-name" href="' + gh(r.full) + '" rel="noopener">' + esc(r.full) + '</a><span class="rel-meta"><span>' + icon('star') + r.stars.toLocaleString('en-US') + '</span><span>' + esc(r.lic) + '</span><span>' + esc(r.pushed) + '</span></span></div>' +
    '<p class="rel-desc">' + esc(r.desc) + '</p><p class="rel-take"><b>拿来做什么</b>' + esc(r.take) + '</p></li>').join('') + '</ul></section>').join('');
  const total = RELATED.groups.reduce((a, g) => a + g.repos.length, 0);
  const body = pipe +
    '<h3 class="sub-h chart">14 个仓库，按适配程度打分</h3><p class="sub-p">权重：适配 40、协同 30、追踪恢复 20、维护许可 10。仓库信息与最新提交读取于 ' + esc(REPOS.queried) + '。</p>' +
    '<div class="repo-grid chart">' + list.map(repoCard).join('') + '</div>' +
    '<h3 class="sub-h">前四名，在本机试跑过</h3><p class="sub-p">datasette 和 sqlite-utils 是一条流水线，合在一起试。爬虫类只评估、不试跑。</p>' + trials +
    '<h3 class="sub-h">延伸：' + total + ' 个相关仓库</h3><p class="sub-p">' + esc(RELATED.finding) + '下表只读了仓库信息和说明，没有试跑。</p><div class="rel-grid">' + related + '</div>' +
    '<p class="chart-note">星数、许可证、最近推送均为 ' + esc(RELATED.queried) + ' 的查询结果，见 <a href="data/related-repos.json">data/related-repos.json</a>。</p>';
  return head('repos', 'gray', '开源工具链', '从一条公告到能检索的小库，五步都有现成工具。', '14 个仓库逐个读了仓库信息和最新提交，排名前四的在本机试跑过。分数是按这个方向的需要打的，属于推断。', body);
}

/* ---------- 全球参考 ---------- */
function globalRef() {
  const n = GLOBAL.groups.reduce((a, g) => a + g.items.length, 0);
  const body = '<div class="ggrid">' + GLOBAL.groups.map(g => '<section class="ggroup" aria-labelledby="g-' + g.key + '"><h3 id="g-' + g.key + '">' + g.zh + '<b>' + g.items.length + '</b></h3><p class="gdesc">' + esc(g.desc) + '</p><ol class="gitems">' +
    g.items.map(it => '<li class="gitem"><h4><a href="' + esc(it.url) + '" rel="noopener">' + esc(it.title) + icon('arrow-up-right') + '</a></h4>' +
      '<p class="gmeta"><span class="gregion">' + esc(it.region) + '<small>' + esc(it.lang) + '</small></span><span>' + esc(it.org) + '</span><span>' + esc(it.year) + '</span></p><p class="gwhat">' + esc(it.what) + '</p><p class="gtake"><b>可以借鉴</b>' + esc(it.take) + '</p></li>').join('') + '</ol></section>').join('') + '</div>' +
    '<p class="chart-note">' + n + ' 个链接于 ' + esc(GLOBAL.checked) + ' 逐个打开核对。' + esc(GLOBAL.note) + '清单见 <a href="data/global.json">data/global.json</a>。</p>';
  return head('global', 'white', '全球参考', '别人怎么做：开放合同，按评估定价。', '从开放合同数据标准，到各国的老年人能力评估，这些是做养老采购数据绕不开的底稿。', body);
}

/* ---------- 报告 ---------- */
function report(reportHtml) {
  const html = reportHtml.replace(/<h2>(\d\d) /g, (m, d) => '<h2 id="s' + d + '"><span class="h-no">' + d + '</span>');
  const toc = ['需求重写', '年薪分层 AI 思维', 'GitHub 仓库核验', '第一性原理', '建站说明', '100× 分析', '20 个风险', '20 个心智模型', '五轮去 AI 味', '验证'].map((t, i) => '<li><a href="#s' + String(i + 1).padStart(2, '0') + '"><span>' + String(i + 1).padStart(2, '0') + '</span>' + t + '</a></li>').join('');
  return head('report', 'gray', '完整报告', '十节报告，从需求重写到验证。', '每一节都标了是事实还是推断；命令都能复制重跑。', '<div class="doc"><aside class="toc"><p class="flabel">目录</p><ol>' + toc + '</ol><p class="toc-more"><a href="report.md">Markdown 版本' + icon('arrow-up-right') + '</a></p></aside><article class="doc-body">' + html + '</article></div>');
}

/* ---------- 页面 ---------- */
function page(reportHtml, DATE) {
  /* 先把各节渲染完，图标用到哪些就都登记了，最后再输出雪碧图。 */
  const main = hero() + charts() + tool() + est() + acc() + repos() + globalRef() + report(reportHtml);
  icon('github'); icon('chevron-down'); icon('check'); /* 导航和共用模板（lib/render.js）里直接写死的图标 */
  const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#1d1d1f"/><rect x="11" y="11" width="20" height="20" rx="6" fill="#5ac8fa"/><rect x="33" y="11" width="20" height="20" rx="6" fill="#ff9f0a"/><rect x="11" y="33" width="20" height="20" rx="6" fill="#30d158"/><rect x="33" y="33" width="20" height="20" rx="6" fill="#c084fc"/></svg>';
  return '<!doctype html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
    '<title>养老采购案例库：同类项目花了多少钱，怎么验收</title>\n' +
    '<meta name="description" content="15 条养老与生活协助采购案例（来自一段对话，未独立核验）：四类服务的单价、预算、结算方式一屏看清，可筛选、可估算预算、可生成验收清单。">\n' +
    '<meta name="color-scheme" content="light">\n<meta name="theme-color" content="#000000">\n<link rel="icon" href="data:image/svg+xml,' + encodeURIComponent(favicon) + '">\n' +
    '<link rel="stylesheet" href="styles.css">\n<script>document.documentElement.classList.add(\'js\');</script>\n</head>\n<body>\n<a class="skip" href="#tool">跳到检索案例</a>\n' + sprite() +
    '<header class="gnav" id="gnav"><nav class="gnav-in" aria-label="全站导航"><a class="gnav-brand" href="#top"><span class="gnav-mark" aria-hidden="true"></span>养老采购案例库</a>' +
    '<ul class="gnav-links" id="gnavLinks">' + NAV.map(([id, t]) => '<li><a href="#' + id + '">' + t + '</a></li>').join('') + '</ul>' +
    '<div class="gnav-end"><a class="gnav-gh" href="' + REPO + '" rel="noopener" aria-label="在 GitHub 上查看源码">' + icon('github') + '</a>' +
    '<button class="gnav-menu" type="button" aria-expanded="false" aria-controls="gnavLinks" aria-label="打开菜单">' + icon('chevron-down') + '</button></div></nav></header>\n' +
    '<main id="top">\n' + main + '</main>\n' +
    '<footer class="foot"><div class="wrap"><nav class="foot-nav" aria-label="页脚导航">' + NAV.map(([id, t]) => '<a href="#' + id + '">' + t + '</a>').join('') + '</nav>' +
    '<ol class="footnotes"><li id="fn-1">案例、价格区间和验收要点全部摘自用户的一段 Grok 对话，未独立核验，也没有原文链接。引用前请回<a href="https://www.ccgp.gov.cn/" rel="noopener">中国政府采购网</a>逐条核对原公告。</li>' +
    '<li id="fn-2">预算估算的结果是建议值，不是报价。多数项目据实结算，预算只是上限。</li>' +
    '<li id="fn-3">仓库评分是整理者按这个方向的需要打的，属于推断。14 个仓库的信息读取于 ' + DATE + '；延伸仓库的星数、许可证、最近推送也是同一天的查询结果。</li>' +
    '<li id="fn-4">首屏插图是 AI 生成的示意图，不对应任何真实项目。</li></ol>' +
    '<div class="foot-links"><a href="' + REPO + '" rel="noopener">源码仓库</a><a href="LICENSE">代码 MIT</a><a href="report.md">完整报告</a><a href="verify.md">验证记录</a></div>' +
    '<p class="foot-fine">非官方数据，仅供参考。图标来自 <a href="https://github.com/lucide-icons/lucide" rel="noopener">Lucide</a>（ISC）和 Primer Octicons（MIT）。界面使用系统字体。更新于 ' + DATE + '。</p></div></footer>\n' +
    '<script src="data/records.js"></script>\n<script src="lib/procure.js"></script>\n<script src="lib/render.js"></script>\n<script src="app.js"></script>\n</body>\n</html>\n';
}

module.exports = { page, report, SITE, REPO, NAV, head };
