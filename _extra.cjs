const { CAT, PRICE, ACC, RECORDS } = require('./data/records.js');
const v = x => (x === null || x === undefined || x === '') ? '—' : x;
const rec = '| 编号 | 品类 | 项目 | 地区 | 年份 | 预算（万元） | 单价 | 结算 | 引用标准 |\n|---|---|---|---|---|---|---|---|---|\n' + RECORDS.map(r => '| ' + r.id + ' | ' + CAT[r.cat].zh + ' | ' + r.name + ' | ' + r.prov + ' | ' + v(r.year) + ' | ' + v(r.budget) + ' | ' + (r.uMin || r.uMax ? (r.uMin && r.uMin === r.uMax ? r.uMin : (r.uMin ? r.uMin + '–' : '≤') + v(r.uMax)) + ' 元/' + r.unit : '—') + ' | ' + v(r.settle) + ' | ' + v(r.std) + ' |').join('\n');
const pr = '| 品类 | 区间 | 估算默认 | 单位 |\n|---|---|---|---|\n' + Object.keys(PRICE).map(k => '| ' + CAT[k].zh + ' | ' + (PRICE[k].max ? PRICE[k].min + '–' + PRICE[k].max + ' 元' : '按项目') + ' | ' + (PRICE[k].def || '—') + ' | ' + PRICE[k].unit + ' |').join('\n') + '\n\n区间摘自对话（来源：用户 Grok 对话，未独立核验），估算默认值为建议值。';
const acc = Object.keys(ACC).map(k => '**' + (k === 'common' ? '通用' : CAT[k].zh) + '**：' + ACC[k].join('；')).join('\n\n');
module.exports = { RECORDS: rec, PRICES: pr, ACC: acc };
