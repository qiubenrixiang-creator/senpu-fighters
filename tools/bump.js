// Usage: node tools/bump.js 1.4.0 "変更内容のメモ"
// Updates the ?v= cache-busting number in index.html and adds a CHANGELOG entry.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const [ver, note] = process.argv.slice(2);
require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'check.js')], { stdio: 'inherit' });
if (!/^\d+\.\d+\.\d+$/.test(ver || '')) { console.error('バージョンを 1.4.0 の形で指定してください'); process.exit(1); }
const idx = path.join(root, 'index.html');
const html = fs.readFileSync(idx, 'utf8');
const out = html.replace(/\?v=[0-9.]+/g, '?v=' + ver);
if (out === html) { console.error('index.html に ?v= が見つからないか、すでに ' + ver + ' です'); process.exit(1); }
fs.writeFileSync(idx, out);
const cl = path.join(root, 'CHANGELOG.md');
const log = fs.readFileSync(cl, 'utf8');
if (!log.includes('## v' + ver + '\n')) fs.writeFileSync(cl, log.replace('# 更新履歴\n', '# 更新履歴\n\n## v' + ver + '\n- ' + (note || '（内容を書く）') + '\n'));
console.log('v' + ver + ' にしました');
