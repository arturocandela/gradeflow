const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');

test('local build keeps distribution unchanged and guards every script and style by origin', () => {
  const production = fs.readFileSync(path.join(root, 'extension/manifest.json'), 'utf8');
  execFileSync(process.execPath, ['dev/build-dev.cjs'], {cwd: root});
  assert.equal(fs.readFileSync(path.join(root, 'extension/manifest.json'), 'utf8'), production);
  const base = path.join(root, 'dev/build/extension');
  const manifest = JSON.parse(fs.readFileSync(path.join(base, 'manifest.json')));
  for (const script of manifest.content_scripts) {
    assert.ok(script.matches.every(p => p.startsWith('http://localhost/')));
    assert.equal(script.css, undefined);
    for (const js of script.js) {
      const source = fs.readFileSync(path.join(base, js), 'utf8');
      assert.doesNotThrow(() => vm.runInNewContext(source, {location: {origin: 'http://localhost:9999'}}));
      assert.doesNotThrow(() => vm.runInNewContext(source, {location: {origin: 'https://localhost:8282'}}));
    }
  }
  assert.ok(JSON.parse(production).content_scripts.every(s => s.matches.every(p => p.startsWith('https://aules.edu.gva.es/'))));
});
