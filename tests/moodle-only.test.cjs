const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,"../extension"),manifest=require("../extension/manifest.json");
test("extension does not request persistent storage or use browser persistence",()=>{
 assert.ok(!(manifest.permissions||[]).includes("storage"));
 for(const script of new Set(manifest.content_scripts.flatMap(s=>s.js))){
  const source=fs.readFileSync(path.join(root,script),"utf8");
  assert.doesNotMatch(source,/\b(?:chrome|browser)\.storage\b|\blocalStorage\b|\bindexedDB\b/);
 }
});
