// 逐节截图：node tests/shots.cjs <url> <输出目录> [宽度,宽度…]   用法示例：node tests/shots.cjs http://127.0.0.1:8712/ /tmp/shots 1440,834,390
// 截图时按“减少动态效果”处理，图都是画完的最终状态。
const path = require('path'), fs = require('fs');
const { chromium } = require('./pw.cjs');
(async () => {
  const url = process.argv[2], out = process.argv[3] || path.join(__dirname, '../screenshots');
  const widths = (process.argv[4] || '1440,834,390').split(',').map(Number);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  for (const w of widths) {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 1000 ? 900 : w > 600 ? 1100 : 844 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(url, { waitUntil: 'networkidle' });
    await p.addStyleTag({ content: '.gnav{position:static!important}' });
    const H = w > 600 ? 1800 : 2600; /* 每张截图最多截多高，长节自动分段 */
    const n = async (name, sel) => {
      const el = p.locator(sel).first(); const box = await el.boundingBox(); if (!box) return;
      const total = Math.ceil(box.height / H);
      for (let i = 0; i < total; i++) {
        const y = box.y + i * H, h = Math.min(H, box.height - i * H);
        await p.screenshot({ path: path.join(out, `${w}-${name}${total > 1 ? '-' + (i + 1) : ''}.png`), fullPage: true, clip: { x: 0, y, width: w, height: h } });
      }
    };
    await n('hero', '.hero'); await n('charts', '#charts'); await n('tool', '#tool'); await n('est', '#est'); await n('acc', '#acc'); await n('repos', '#repos'); await n('global', '#global'); await n('report', '#report'); await n('foot', '.foot');
    const sw = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    console.log(w + 'px: 截图 ' + fs.readdirSync(out).filter(f => f.startsWith(w + '-')).length + ' 张；页面宽 ' + sw[0] + ' / 视口 ' + sw[1] + (sw[0] > sw[1] ? '  ← 有横向滚动' : '') + (errs.length ? '  ← 控制台错误：' + errs[0] : ''));
    await ctx.close();
  }
  await b.close();
})();
