const {test}=require("node:test");
const assert=require("node:assert/strict");
const ts=require("typescript"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const exportsObj={};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,"../src/lib/consultant-brief.ts"),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:exportsObj});
const {buildReviewedBrief}=exportsObj;
test("failed or unsent AI message remains in editable proposal",()=>{
 const messages=[{role:"user",content:"Need a website"},{role:"assistant",content:"SECRET MODEL REPLY"}];
 const brief=buildReviewedBrief(messages,"My deadline is January","Project brief");
 assert.match(brief,/Need a website/);assert.match(brief,/My deadline is January/);
 assert.doesNotMatch(brief,/SECRET MODEL REPLY/);
});
test("empty brief remains empty",()=>assert.equal(buildReviewedBrief([],"  ","Project brief"),""));
test("maximum length preserves latest text and review label",()=>{
 const old=[{role:"user",content:"a".repeat(1800)}];
 const brief=buildReviewedBrief(old,"Latest requested feature","Project brief");
 assert.ok(brief.length<=1800);assert.ok(brief.startsWith("Project brief"));assert.ok(brief.endsWith("Latest requested feature"));
});
