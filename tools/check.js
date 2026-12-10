// Pre-release safety check: node tools/check.js  (bump.js runs it too)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const errs = [];
try { new Function(js); } catch (e) { errs.push('game.js の文法エラー: ' + e.message); }
if (/\/\*SIM\*\/|__q\b/.test(js)) errs.push('テスト用コード（/*SIM*/ や __q）が残っています');
if ((js.match(/requestAnimationFrame\(frame\)/g) || []).length < 2) errs.push('ゲームの動き出し（requestAnimationFrame(frame)）が消えています');
for (const f of ['style.css', 'game.js']) if (!new RegExp(f.replace('.', '\\.') + '\\?v=').test(html)) errs.push('index.html に ' + f + '?v= がありません');
if (errs.length) { console.error('✗ チェック失敗\n- ' + errs.join('\n- ')); process.exit(1); }
console.log('✓ チェックOK');
