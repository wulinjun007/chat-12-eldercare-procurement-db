// 重新生成 src/icons.json：从本地解包的 lucide-static/icons 读取（ ISC ）。用法：node scripts/sync-icons.cjs /path/to/lucide-static/icons
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
if (!dir) { console.error('用法：node scripts/sync-icons.cjs /path/to/lucide-static/icons'); process.exit(1); }
const want = Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, '../src/icons.json'), 'utf8').replace(/^\/\*[\s\S]*?\*\/\n/, ''))).filter(k => k !== 'grab-bar');
const out = {};
for (const n of want) {
  const f = path.join(dir, n + '.svg');
  if (!fs.existsSync(f)) { console.log('MISSING', n); continue; }
  out[n] = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<svg[^>]*>/, '').replace(/<\/svg>/, '').replace(/\s+"/g, '"').replace(/>\s+</g, '><').trim();
}
out['grab-bar'] = '<path d="M4 7h10a3 3 0 0 1 3 3v10"/><path d="M3 21h18"/><circle cx="4" cy="7" r="1.75" fill="currentColor" stroke="none"/>';
const hdr = '/* 图标：Lucide v1.94.0（ISC License, Copyright (c) 2026 Lucide Icons and Contributors），grab-bar 为自绘。由 scripts/sync-icons.cjs 生成，勿手改。 */\n';
fs.writeFileSync(path.join(__dirname, '../src/icons.json'), hdr + JSON.stringify(out) + '\n');
console.log(Object.keys(out).length, 'icons');
