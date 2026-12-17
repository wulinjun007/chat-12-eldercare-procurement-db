/* 养老采购案例库：检索 / 预算估算 / 验收清单（原创，MIT）。无网络调用。 */
(function (root) {
  function norm(s) { return String(s || '').toLowerCase(); }
  function text(r) { return norm([r.name, r.prov, r.qty, r.settle, (r.acc || []).join(' '), r.std, r.note].join(' ')); }
  function search(records, f) {
    f = f || {};
    const q = norm(f.q).trim().split(/\s+/).filter(Boolean);
    return records.filter(r => (!f.cats || !f.cats.length || f.cats.includes(r.cat)) && (!f.provs || !f.provs.length || f.provs.includes(r.prov)) && (!f.hasBudget || r.budget != null) && (!f.noFloor || /据实|无保底/.test(r.settle)) && q.every(w => text(r).includes(w)));
  }
  function facets(list) { const c = {}, p = {}; list.forEach(r => { c[r.cat] = (c[r.cat] || 0) + 1; p[r.prov] = (p[r.prov] || 0) + 1; }); return { cat: c, prov: p }; }
  // 估算：人数 × 每人次数 × 单价 ×（1 + 管理费%）+ 人数 × 保险；全部为建议值
  function estimate(o, PRICE, records) {
    const p = PRICE[o.cat]; const warn = [];
    if (!p) return { error: '未知服务类型' };
    if (!(o.people > 0)) return { error: '人数需大于 0' };
    if (o.cat === 'coord') return { error: '预约协调多内嵌在服务合同或平台项目里，没有人次单价，请参考平台类案例预算' };
    const times = o.cat === 'adapt' ? 1 : Math.max(1, o.times || 1);
    const base = o.people * times * o.unit;
    const total = Math.round(base * (1 + (o.mgmt || 0) / 100) + o.people * (o.ins || 0));
    if (o.unit < p.min || o.unit > p.max) warn.push('单价 ' + o.unit + ' 元超出对话给出的参考区间 ' + p.min + '–' + p.max + ' 元/' + p.unit + '（建议值，未独立核验）');
    if (o.cat === 'adapt' && o.unit > 3000 && !o.subsidy) warn.push('特殊困难家庭改造多为每户 ≤3000 元包干（对话所列多地案例）');
    if (o.cat !== 'adapt') warn.push('多数案例据实结算、无保底量：预算是上限，不是保证收入');
    const peers = records.filter(r => r.cat === o.cat && r.budget != null).map(r => r.budget * 10000).sort((a, b) => a - b);
    const pos = peers.length ? peers.filter(v => v <= total).length / peers.length : null;
    return { total, perPerson: Math.round(total / o.people), base, peers, pos, warn };
  }
  function checklist(cat, ACC) { return (ACC.common || []).concat(ACC[cat] || []); }
  function toCSV(list, CAT) {
    const e = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
    return ['编号,类型,项目,地区,年份,预算(万元),单价下限,单价上限,单位,数量/范围,结算,验收要点,来源'].concat(list.map(r => [r.id, CAT[r.cat].zh, r.name, r.prov, r.year, r.budget, r.uMin, r.uMax, r.unit, r.qty, r.settle, (r.acc || []).join('；'), r.src].map(e).join(','))).join('\n');
  }
  const api = { search, facets, estimate, checklist, toCSV };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Procure = api;
})(typeof self !== 'undefined' ? self : this);
