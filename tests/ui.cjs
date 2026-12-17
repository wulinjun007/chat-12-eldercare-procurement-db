// node tests/ui.cjs <url> [out.json]   交互测试（需要 playwright，见 tests/pw.cjs）
const fs = require('fs'), path = require('path');
const { chromium } = require('./pw.cjs');
(async () => {
  const url = process.argv[2], outF = process.argv[3] || path.join(__dirname, 'ui_result.json');
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1360, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage(); const errs = []; const out = []; let pass = 0;
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const ok = (c, n) => { out.push((c ? 'PASS ' : 'FAIL ') + n); if (c) pass++; };
  const n = async () => p.locator('#list li.case').count();
  const txt = async sel => (await p.locator(sel).first().textContent()).replace(/\s+/g, ' ').trim();
  await p.goto(url, { waitUntil: 'networkidle' });

  /* 首屏与结构 */
  ok(await n() === 15, '初始 15 条');
  ok(await p.locator('#list .unv').count() === 15, '每条都标“未独立核验”');
  ok(await p.locator('.hero .btile-cat').count() === 4, '首屏 4 个分类格');
  ok(await p.locator('.hero img[src$="hero-ai.jpg"]').count() === 1 && /AI 生成/.test(await txt('.hero figcaption')), '首屏图标注“示意图 · AI 生成”');
  ok(await p.locator('#charts .pdot').count() === 6 && await p.locator('#charts .prange').count() === 1 && await p.locator('#charts .brow').count() === 11, '单价图 6 个点 + 1 段区间，预算图 11 条');
  ok(await p.locator('#charts .tile').count() === 34, '省份格网 34 格');
  ok(await txt('#c-price-t') === '同一个“元”，后面跟着六种单位', '单价图标题');
  ok(await p.locator('.repo').count() === 14 && await p.locator('.trial').count() === 3, '14 张仓库卡 + 3 个试跑');
  ok(await p.locator('.gitem').count() === 14 && await p.locator('.rel-list li').count() === 22, '全球参考 14 条 + 延伸仓库 22 个');
  ok(await p.locator('.doc-body h2').count() === 10, '报告十节');

  /* 检索 */
  await p.click('#catBtns [data-cat="bath"]'); ok(await n() === 5, '助浴 → 5 条');
  ok(await p.getAttribute('#catBtns [data-cat="bath"]', 'aria-pressed') === 'true', '分面按钮有按下状态');
  await p.click('#catBtns [data-cat="adapt"]'); ok(await n() === 9, '助浴 + 适老化 → 9 条');
  await p.click('#catBtns [data-cat="adapt"]'); await p.click('#provs [data-prov="北京"]'); ok(await n() === 1, '助浴 + 北京 → 1 条');
  await p.click('#reset'); ok(await n() === 15, '清空条件');
  await p.fill('#q', '一户一档'); const k1 = await n(); const exp = await p.evaluate(() => RECORDS.filter(r => JSON.stringify(r).includes('一户一档')).length); ok(k1 >= 1 && k1 === exp, '中文关键词“一户一档” → ' + k1 + ' 条，与全文子串计数一致');
  await p.fill('#q', '一户一档 照片'); const k2 = await n(); ok(k2 >= 1 && k2 <= k1, '多词 AND → ' + k2 + ' 条');
  await p.fill('#q', '助浴'); ok(await n() === 7, '“助浴” → 7 条，与 t1 的 LIKE 结果一致');
  await p.fill('#q', '火星基地'); ok(/没有同时满足/.test(await txt('#list')), '无结果有提示');
  await p.click('#reset'); await p.check('#hasBudget'); const hb = await n(); ok(hb === 11, '只看有预算 → 11 条');
  await p.check('#noFloor'); const nf = await n(); ok(nf === 3, '再加据实结算 → 3 条');
  await p.click('#reset'); await p.click('#catBtns [data-cat="home"]');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#csv')]);
  const csv = await p.evaluate(() => window.__lastCSV); const lines = csv.split('\n');
  ok(lines.length === 5 && lines[0].split(',').length === 13, 'CSV：表头 13 列 + 4 行');
  ok(/\.csv$/.test(dl.suggestedFilename()), 'CSV 下载文件名 ' + dl.suggestedFilename());
  ok(lines.slice(1).every(l => /未独立核验/.test(l)), 'CSV 每行带来源标记');
  await p.click('#reset');

  /* 从别处带着条件跳进检索台 */
  await p.locator('.hero .btile-cat').nth(2).click();
  ok(await n() === 4 && await p.getAttribute('#catBtns [data-cat="adapt"]', 'aria-pressed') === 'true', '首屏“适老化改造”格 → 检索台 4 条');
  await p.click('#reset');
  await p.locator('#charts .ppt').first().click();
  ok(await n() === 1 && (await p.inputValue('#q')).includes('泗阳'), '单价图上的点 → 检索台只剩泗阳 1 条');

  /* 估算 */
  await p.click('#reset');
  ok(await txt('#eTotal') === '6.6 万元', '默认估算 50 人×12 次×100 元 +8% +保险 = 6.6 万元');
  ok(await p.locator('#peerBar i').count() === 5 && await p.locator('#peerBar em').count() === 1, '同类项目刻度 5 条 + “本次”标记');
  await p.click('#ePeople + button'); await p.dispatchEvent('#ePeople', 'input');
  ok(await p.inputValue('#ePeople') === '51' && await txt('#eTotal') !== '6.6 万元', '步进按钮：人数 50 → 51，合计跟着变');
  ok(await p.locator('#peerBar i').count() === 5, '刻度条没有重复堆叠');
  await p.fill('#eUnit', '600'); await p.dispatchEvent('#eUnit', 'input'); ok(/超出/.test(await txt('#eWarn')), '单价 600 → 越界警告');
  ok(await p.evaluate(() => +document.getElementById('eUnitRange').value === 500), '滑杆量程上限 500，超出值被夹住');
  await p.click('#eCatSeg [data-est-cat="adapt"]'); ok(await p.inputValue('#eUnit') === '3000' && await p.isHidden('#timesWrap'), '切到适老化：单价 3000、隐藏次数');
  ok(await p.getAttribute('#eCatSeg [data-est-cat="adapt"]', 'aria-checked') === 'true' && await p.getAttribute('#eCatSeg [data-est-cat="bath"]', 'aria-checked') === 'false', '分段控件单选状态正确');
  await p.focus('#eCatSeg [data-est-cat="adapt"]'); await p.keyboard.press('ArrowRight');
  ok(await p.getAttribute('#eCatSeg [data-est-cat="coord"]', 'aria-checked') === 'true' && /没有人次单价/.test(await txt('#ePer')), '方向键切到预约协调：提示参考平台预算');
  await p.click('#eCatSeg [data-est-cat="bath"]'); await p.fill('#ePeople', '0'); await p.dispatchEvent('#ePeople', 'input'); ok(/人数需大于 0/.test(await txt('#ePer')), '人数 0 报错');
  await p.fill('#ePeople', '50'); await p.dispatchEvent('#ePeople', 'input'); ok((await p.locator('#peerBar i').count()) === 5, '恢复 50 人：刻度重新显示');

  /* 验收清单 */
  ok(await p.locator('#accCommon li, #accSpec li').count() === 12, '助浴验收清单 12 条');
  ok(await txt('#accProg') === '已勾选 0 / 12', '进度 0 / 12');
  await p.click('#aCatSeg [data-acc-cat="adapt"]'); const ac = await p.locator('#accCommon li, #accSpec li').count(); ok(ac === 11 && /适老化改造/.test(await txt('#accSpecName')), '适老化清单 11 条');
  await p.locator('#accCommon input').first().check(); ok(await txt('#accProg') === '已勾选 1 / 11', '勾选后进度 1 / 11');
  await p.click('#copy'); await p.waitForTimeout(300); ok(/适老化改造 验收清单/.test(await p.evaluate(() => window.__lastCopy)) && (await txt('#copied')).length > 0, '复制清单有反馈');

  /* 导航 */
  await p.locator('#gnavLinks a[href="#repos"]').click(); await p.waitForTimeout(700);
  ok(await p.getAttribute('#gnavLinks a[href="#repos"]', 'aria-current') === 'true', '滚动到“工具链”后导航高亮');

  /* 外链 */
  ok(await p.locator('a[href^="http"]').evaluateAll(as => as.length > 20 && as.every(a => (a.getAttribute('rel') || '').includes('noopener'))), '所有外链都带 rel="noopener"');

  /* 手机 390 */
  const m = await b.newPage({ viewport: { width: 390, height: 844 } }); const merrs = [];
  m.on('pageerror', e => merrs.push(String(e))); m.on('console', x => { if (x.type() === 'error') merrs.push(x.text()); });
  await m.goto(url, { waitUntil: 'networkidle' });
  ok(await m.evaluate(() => document.documentElement.scrollWidth) <= 390, '手机宽 390 无横向滚动');
  ok(await m.evaluate(() => getComputedStyle(document.getElementById('gnavLinks')).display) === 'none', '手机导航默认收起');
  await m.click('.gnav-menu'); ok(await m.getAttribute('.gnav-menu', 'aria-expanded') === 'true' && await m.evaluate(() => getComputedStyle(document.getElementById('gnavLinks')).display) === 'flex', '点开菜单');
  await m.keyboard.press('Escape'); ok(await m.evaluate(() => getComputedStyle(document.getElementById('gnavLinks')).display) === 'none', 'Esc 收起菜单');
  ok(await m.evaluate(() => [...document.querySelectorAll('.case-top .appicon')].every(e => e.getBoundingClientRect().width >= 44)), '手机端图标按钮 44px');
  ok(merrs.length === 0, '手机端无控制台错误' + (merrs.length ? '：' + merrs[0] : ''));
  await m.close();

  ok(errs.length === 0, '控制台无错误' + (errs.length ? '：' + errs[0] : ''));
  await b.close();
  const res = { url, pass, total: out.length, out }; fs.writeFileSync(outF, JSON.stringify(res, null, 1)); console.log(pass + '/' + out.length); out.filter(x => x.startsWith('FAIL')).forEach(x => console.log(x));
  process.exit(pass === out.length ? 0 : 1);
})();
