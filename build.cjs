#!/usr/bin/env node
'use strict';
/* 零依赖构建：data/ + src/ → index.html、report.md。用法：node build.cjs */
const fs = require('fs'), path = require('path');
const ROOT = __dirname;
const M = require('./src/model.cjs');
const { CAT, PRICE, ACC, RECORDS } = M;
const { md } = require('./src/markdown.cjs');
const PG = require('./src/page.cjs');
const REPOS = require('./samples/verified-repos.json');
const RELATED = require('./data/related-repos.json');
const GLOBAL = require('./data/global.json');
const TRIALS = require('./data/trials.json');

M.assert(); /* 图表数据和案例对不上时，这里直接抛错，不生成页面。 */
const BUILD_DATE = process.env.BUILD_DATE || new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" }); /* 页面上“更新于”的日期，上海时间 */

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const cell = c => String(c == null ? '—' : c).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const table = (head, rows) => '| ' + head.map(cell).join(' | ') + ' |\n|' + head.map(() => '---').join('|') + '|\n' + rows.map(r => '| ' + r.map(cell).join(' | ') + ' |').join('\n');
const link = (t, u) => '[' + t + '](' + u + ')';

/* 报告里的表格都从数据生成，和页面同源。 */
const parts = {
  REPOS_TABLE: table(['#', '仓库', '★', '许可证', '最新提交（上海时间）', '适配/协同/追踪/维护', '总分', '标注', '用途', '说明'],
    REPOS.repos.map(r => [r.rank, link(r.full, 'https://github.com/' + r.full), r.stars, r.lic, r.sha + ' · ' + r.date, [r.fit, r.collab, r.trace, r.maint].join(' / '), '**' + r.score + '**', r.status, r.use, r.note])),
  TRIALS: table(['试跑', '仓库', '做了什么', '结果', '状态'], TRIALS.map(t => [t.id, t.tool, t.did, t.result, t.status])),
  RELATED: RELATED.groups.map(g => '**' + g.zh + '（' + g.repos.length + '）**：' + g.repos.map(r => link(r.full, 'https://github.com/' + r.full) + ' ★' + r.stars.toLocaleString('en-US') + '，' + r.lic + ' —— ' + r.take).join('；')).join('\n\n'),
  GLOBAL: GLOBAL.groups.map(g => '**' + g.zh + '（' + g.items.length + '）**：' + g.items.map(it => link(it.title, it.url) + '（' + it.org + '，' + it.region + '）—— ' + it.take).join('；')).join('\n\n'),
  RECORDS: table(['编号', '品类', '项目', '地区', '年份', '预算（万元）', '单价', '结算', '引用标准'],
    RECORDS.map(r => [r.id, CAT[r.cat].zh, r.name, r.prov, r.year, r.budget, (r.uMin || r.uMax) ? (r.uMin && r.uMin === r.uMax ? r.uMin : (r.uMin ? r.uMin + '–' : '≤') + r.uMax) + ' 元/' + r.unit : null, r.settle, r.std])),
  PRICES: table(['品类', '区间', '估算默认', '单位'], Object.keys(PRICE).map(k => [CAT[k].zh, PRICE[k].max ? PRICE[k].min + '–' + PRICE[k].max + ' 元' : '按项目', PRICE[k].def || null, PRICE[k].unit])) +
    '\n\n区间摘自对话（来源：用户 Grok 对话，未独立核验），估算默认值为建议值。',
  ACC: Object.keys(ACC).map(k => '**' + (k === 'common' ? '通用' : CAT[k].zh) + '**：' + ACC[k].join('；')).join('\n\n'),
  ROUNDS: rounds(read('iterations/ROUND_LOG.md')),
  VERIFY: read('verify.md').trim()
};

/* 迭代记录里每一轮的标题、问题和改动，压成报告里的一行。 */
function rounds(src) {
  const out = [];
  for (const b of src.split(/^## (?=R\d+ )/m).slice(1)) {
    const nl = b.indexOf('\n');
    const title = b.slice(0, nl).trim(), body = b.slice(nl + 1);
    const pick = label => { const x = body.match(new RegExp('^- ' + label + '：(.*)$', 'm')); return x ? x[1].trim() : ''; };
    const problem = pick('问题'), change = pick('改动');
    if (problem) out.push('- **' + title + '**：' + problem + (change ? '改动：' + change : ''));
  }
  return out.join('\n');
}

function reportMd() {
  let s = read('src/report.md');
  for (const [k, val] of Object.entries(parts)) s = s.replace('{{' + k + '}}', () => val);
  const left = s.match(/\{\{[A-Z_]+\}\}/);
  if (left) throw new Error('src/report.md 里有占位符没有内容：' + left[0]);
  return s;
}

const report = reportMd();
const html = PG.page(md(report), BUILD_DATE);
fs.writeFileSync(path.join(ROOT, 'report.md'), report);
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
const kb = n => (Buffer.byteLength(n) / 1024).toFixed(1) + ' KB';
console.log('index.html  ' + kb(html));
console.log('report.md   ' + kb(report));
console.log('icons       ' + (html.match(/<symbol /g) || []).length);
