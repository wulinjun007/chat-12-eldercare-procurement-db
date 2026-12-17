'use strict';
/* 从 records.js 推出来的统计与图表数据。构建时断言：任何一处对不上就直接失败。 */
const { CAT, PRICE, ACC, RECORDS, SHORT } = require('../data/records.js');
const P = require('../lib/procure.js');

const CATS = Object.keys(CAT);
const byId = Object.fromEntries(RECORDS.map(r => [r.id, r]));
const of = k => RECORDS.filter(r => r.cat === k);
const count = k => of(k).length;

/* 省份格网地图：列从西到东（1–8），行从北到南（1–9）。位置是近似排布，不求精确。 */
const PROV_GRID = [
  ['黑龙江', 8, 1], ['吉林', 8, 2], ['辽宁', 7, 3], ['内蒙古', 5, 2], ['新疆', 1, 3], ['甘肃', 3, 3],
  ['青海', 2, 4], ['宁夏', 4, 4], ['河北', 6, 4], ['北京', 7, 4], ['陕西', 4, 5], ['山西', 5, 5], ['天津', 7, 5],
  ['山东', 8, 5], ['西藏', 1, 5], ['四川', 2, 5], ['河南', 5, 6], ['重庆', 3, 6], ['湖北', 4, 6], ['安徽', 6, 6], ['江苏', 7, 6],
  ['上海', 8, 7], ['云南', 2, 7], ['贵州', 3, 7], ['湖南', 4, 7], ['江西', 6, 7], ['浙江', 7, 7],
  ['广西', 3, 8], ['广东', 4, 8], ['香港', 5, 8], ['福建', 7, 8], ['台湾', 8, 8],
  ['海南', 3, 9], ['澳门', 5, 9]
];

/* 单价一览：按“品类 × 计价单位”分行。同一个数字，单位不同就不能画在同一条轴上。 */
const PRICE_ROWS = [
  { cat: 'bath', unit: '元/人次', max: 500, band: [PRICE.bath.min, PRICE.bath.max], points: [{ v: 40, label: '泗阳 40', ids: ['B03'] }, { v: 430, cap: true, label: '北京丰台 ≤430', ids: ['B01'] }] },
  { cat: 'home', unit: '元/小时', max: 100, points: [{ v: 40, label: '东台 40', ids: ['H02'] }] },
  { cat: 'home', unit: '元/月', max: 250, points: [{ from: 100, to: 200, label: '福州晋安 100–200', ids: ['H04'] }] },
  { cat: 'home', unit: '元/人 · 每人年度上限', max: 2000, points: [{ v: 1500, cap: true, label: '抚顺 ≤1500', ids: ['H03'] }] },
  { cat: 'adapt', unit: '元/户', max: 3500, band: [PRICE.adapt.min, PRICE.adapt.max], points: [{ v: 3000, cap: true, label: '青岛、沈阳、浙江、江西等地 ≤3000', ids: ['A01', 'A04'] }] },
  { cat: 'adapt', unit: '元/人 · 补贴上限', max: 12000, points: [{ v: 10000, cap: true, label: '重庆焕新 ≤10000', ids: ['A02'] }] }
];

/* 结算方式的分组。原公告的写法各不相同，这里是整理者的归纳（推断）。 */
const SETTLE = [
  { key: 'actual', zh: '据实结算', note: '按实际服务量付款，没有保底量', ids: ['B03', 'B04', 'H01'] },
  { key: 'cap', zh: '上限 / 限价', note: '只写最高价，服务量另定', ids: ['B05', 'H03'] },
  { key: 'lump', zh: '包干 / 按包', note: '一口价，服务量写进包里', ids: ['B01', 'A01'] },
  { key: 'subsidy', zh: '补贴 / 直补', note: '钱补给老人，服务商按成交价收', ids: ['A02', 'A04'] },
  { key: 'rate', zh: '固定单价 / 按清单', note: '单价固定，量按记录算', ids: ['H02', 'A03'] },
  { key: 'ref', zh: '成交价 / 指导价', note: '只给参考价，不是合同价', ids: ['B02', 'H04'] },
  { key: 'project', zh: '平台项目', note: '按项目立项，没有人次单价', ids: ['C01', 'C02'] }
];

/* 各图用到的省份。solid：有专门案例；mention：只在“多地”项目里被提到。 */
const PROVS = (() => {
  const m = {};
  for (const [name, col, row] of PROV_GRID) m[name] = { name, col, row, ids: [], mention: [] };
  for (const r of RECORDS) if (m[r.prov]) m[r.prov].ids.push(r.id);
  m['山东'].mention.push('A01'); m['吉林'].mention.push('A01'); m['浙江'].mention.push('A04'); m['江西'].mention.push('A04');
  return m;
})();

function assert() {
  const fail = msg => { throw new Error('构建校验失败：' + msg); };
  if (RECORDS.length !== 15) fail('案例应为 15 条');
  const seen = new Set();
  for (const g of SETTLE) for (const id of g.ids) { if (!byId[id]) fail('结算分组里有未知编号 ' + id); if (seen.has(id)) fail(id + ' 被分进了两个结算组'); seen.add(id); }
  if (seen.size !== RECORDS.length) fail('结算分组没有覆盖全部案例：缺 ' + RECORDS.filter(r => !seen.has(r.id)).map(r => r.id).join('、'));
  const pp = new Set();
  for (const row of PRICE_ROWS) for (const p of row.points) {
    for (const id of p.ids) { if (!byId[id]) fail('单价图里有未知编号 ' + id); if (pp.has(id)) fail(id + ' 在单价图里出现两次'); pp.add(id); const r = byId[id]; if (r.cat !== row.cat) fail(id + ' 的品类与单价图不一致'); }
    const v = p.to != null ? p.to : p.v;
    if (v > row.max) fail(row.unit + ' 轴太短：' + v);
  }
  const names = PROV_GRID.map(p => p[0]);
  if (new Set(names).size !== names.length) fail('省份重复');
  if (names.length !== 34) fail('省级区划应为 34 个，现在是 ' + names.length);
  for (const r of RECORDS) if (!PROVS[r.prov] && r.prov !== '多地') fail('未知地区：' + r.prov);
  for (const k of CATS) if (!count(k)) fail(k + ' 没有案例');
  return true;
}

const stats = {
  total: RECORDS.length,
  cats: CATS.length,
  withBudget: RECORDS.filter(r => r.budget != null).length,
  noBudget: RECORDS.filter(r => r.budget == null).length,
  fields: 13,
  provs: Object.values(PROVS).filter(p => p.ids.length).length,
  mention: Object.values(PROVS).filter(p => !p.ids.length && p.mention.length).length,
  budgetMin: Math.min(...RECORDS.filter(r => r.budget != null).map(r => r.budget)),
  budgetMax: Math.max(...RECORDS.filter(r => r.budget != null).map(r => r.budget)),
  actual: SETTLE.find(g => g.key === 'actual').ids.length,
  byCat: Object.fromEntries(CATS.map(k => [k, count(k)]))
};

module.exports = { CAT, PRICE, ACC, RECORDS, SHORT, P, CATS, byId, of, count, PROV_GRID, PROVS, PRICE_ROWS, SETTLE, stats, assert };
