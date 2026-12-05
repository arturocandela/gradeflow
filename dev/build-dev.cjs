const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = path.join(__dirname, 'build', 'extension');
fs.rmSync(out, {recursive: true, force: true});
fs.cpSync(path.join(root, 'extension'), out, {recursive: true});
const file = path.join(out, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
manifest.name = 'GradeFlow (laboratorio local)';
for (const script of manifest.content_scripts) {
  script.matches = script.matches.filter(x => !x.includes('/*/grade/')).map(x => x.replace('https://aules.edu.gva.es/', 'http://localhost/'));
  for (const js of script.js) {
    const target = path.join(out, js);
    const source = fs.readFileSync(target, 'utf8');
    fs.writeFileSync(target, `if (location.origin === 'http://localhost:8282') {\n${source}\n}\n`);
  }
  if (script.css) {
    const css = script.css.map(f => fs.readFileSync(path.join(out, f), 'utf8')).join('\n');
    fs.writeFileSync(path.join(out, 'local-style.js'), `if (location.origin === 'http://localhost:8282') { const style = document.createElement('style'); style.textContent = ${JSON.stringify(css)}; document.head.appendChild(style); }\n`);
    script.js.unshift('local-style.js');
    delete script.css;
  }
}
fs.writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Extensión local: ${out}. Chrome limita matches por host, no por puerto; use solo con el laboratorio en localhost:8282.`);
