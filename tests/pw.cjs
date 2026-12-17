// 找到可用的 playwright：优先本地安装，其次全局安装（npm root -g、Homebrew、~/.local）。只有交互测试和截图脚本用它，站点本身不依赖。
const path = require('path'), fs = require('fs');
const candidates = ['playwright', path.join(process.env.HOME, '.local/lib/node_modules/playwright'), '/opt/homebrew/lib/node_modules/playwright'];
try { candidates.splice(1, 0, path.join(require('child_process').execSync('npm root -g', { encoding: 'utf8' }).trim(), 'playwright')); } catch (e) { /* 没有 npm 也不要紧 */ }
for (const c of candidates) { try { if (fs.existsSync(c) || c === 'playwright') return module.exports = require(c); } catch (e) { /* 试下一个 */ } }
console.error('没有找到 playwright。安装：npm i -g playwright && npx playwright install chromium');
process.exit(2);
