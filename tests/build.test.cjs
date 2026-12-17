// 构建产物检查：node tests/build.test.cjs —— 不启动浏览器，只读 index.html 和 report.md。
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const h = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), rep = fs.readFileSync(path.join(ROOT, 'report.md'), 'utf8');
const { RECORDS, CAT } = require('../data/records.js');
const known = new Set(RECORDS.map(r => r.id));
let pass = 0, fail = 0; const log = []; const t = (n, c) => { c ? pass++ : fail++; log.push((c ? 'PASS ' : 'FAIL ') + n); };

const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(x => x[1]);
const anchors = [...h.matchAll(/href="#([^"]+)"/g)].map(x => x[1]);
const stack = []; const re = /<(\/?)([a-zA-Z0-9]+)([^>]*?)>/g; let m, bad = 0;
const VOID = new Set(['img', 'input', 'br', 'hr', 'meta', 'link', 'use', 'path', 'circle', 'rect', 'line', 'ellipse', 'wbr']);
while ((m = re.exec(h))) { const tag = m[2].toLowerCase(); if (VOID.has(tag)) continue; if (m[1] === '/') { let top = stack.pop(); while (top && top !== tag) { bad++; top = stack.pop(); } } else if (!m[0].endsWith('/>')) stack.push(tag); }
const find = [...h.matchAll(/data-find="([^"]+)"/g)].flatMap(x => x[1].split(' '));
const urls = [...new Set([...h.matchAll(/href="(https?:\/\/[^"]+)"/g)].map(x => x[1]))];

t('标签全部闭合', stack.filter(x => x !== 'html').length === 0 && bad === 0);
t('id 没有重复', new Set(ids).size === ids.length);
t('页内锚点都能跳到', anchors.every(a => ids.includes(a)));
t('预渲染 15 条案例卡片', (h.match(/<li class="case"/g) || []).length === RECORDS.length);
t('每条卡片都带“未独立核验”', (h.match(/class="unv"/g) || []).length === RECORDS.length);
t('图表上的跳转都指向真实案例', find.length > 20 && find.every(i => known.has(i)));
t('四类服务颜色各不相同', new Set(Object.values(CAT).map(c => c.color)).size === 4);
t('没有残留的模板占位符', !/\{\{|\}\}/.test(h) && !/\{\{|\}\}/.test(rep));
t('图标全部有定义', [...h.matchAll(/<use href="#(i-[^"]+)"/g)].every(x => ids.includes(x[1])));
t('报告十节都有锚点', (h.match(/<h2 id="s\d\d"/g) || []).length === 10);
t('每个外链都是 https', urls.every(u => u.startsWith('https://')));
t('没有外部脚本和样式', !/<(script|link)[^>]+(src|href)="https?:/.test(h));
t('界面里没有 emoji（报告表头的“★”不算）', !/[\u{1F000}-\u{1FAFF}\u{2705}\u{274C}\u{2728}\u{2764}\u{FE0F}]/u.test(h));
t('省份格网 34 格 × 2 张', (h.match(/class="tile/g) || []).length === 68);
t('报告与页面的案例数一致', rep.includes('| ' + RECORDS.length + ' |') && h.includes(RECORDS.length + ' 条采购案例'));

console.log(log.join('\n')); console.log('RESULT ' + pass + '/' + (pass + fail));
fs.writeFileSync(path.join(__dirname, 'build_result.json'), JSON.stringify({ pass, total: pass + fail, log }, null, 2));
process.exit(fail ? 1 : 0);
