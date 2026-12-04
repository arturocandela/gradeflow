const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
test("evaluation guidance delegates state changes to Moodle",()=>{
 const root=path.join(__dirname,"../extension");
 const m=require("../extension/manifest.json");
 assert.ok(!m.content_scripts.some(s=>s.js.includes("src/evaluation-direct.js")));
 const s=fs.readFileSync(path.join(root,"src/evaluation-finish.js"),"utf8");
 assert.doesNotMatch(s,/\.submit\(|requestSubmit\(|dispatchEvent\(|\.value\s*=(?!=)|method\s*:\s*["']POST/i);
});
