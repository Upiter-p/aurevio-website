// Tests the isolated route with mocked quota storage and model; no real API or DB calls.
const {test,after}=require("node:test");
const assert=require("node:assert/strict");
const ts=require("typescript"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"aurevio-demo-tests-"));
for(const file of ["src/lib/demo-agent.ts","src/lib/seo.ts","src/components/demos/copy.ts"]){
 const output=path.join(tmp,file.replace(/\.ts$/,".js"));fs.mkdirSync(path.dirname(output),{recursive:true});
 fs.writeFileSync(output,ts.transpileModule(fs.readFileSync(path.join(__dirname,"..",file),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText);
}
const {getDemoLiveConfig,parseDemoInput,validateDemoOutput,handleDemoAgentRequest,reserveDemoRequest,DEMO_LIMITS}=require(path.join(tmp,"src/lib/demo-agent.js"));
after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
const ref="abcdefghijklmnopqrst";
const config={databaseUrl:"postgresql://aurevio_quota_runtime."+ref+":dummy@aws-0-eu-west-2.pooler.supabase.com:6543/postgres",ipSalt:"x".repeat(32),openaiKey:"fake-test-key"};
const valid={locale:"en",industry:0,scenario:0};
const jsonResponse=(body,status=200)=>Response.json(body,{status});
const request=(input=valid,headers={})=>new Request("https://aurevio.pro/api/demo-agent",{method:"POST",headers:{"Origin":"https://aurevio.pro","Content-Type":"application/json","X-Forwarded-For":"192.0.2.10",...headers},body:typeof input==="string"?input:JSON.stringify(input)});
function mockDeps(quota,model){
 const calls=[];
 const reserve=async(cfg,hash)=>{assert.equal(cfg,config);calls.push({kind:"quota",hash});if(quota instanceof Error)throw quota;return quota;};
 const fetcher=async(url,options)=>{calls.push({kind:"model",url,options});assert.equal(url,"https://api.openai.com/v1/chat/completions");return typeof model==="function"?model():jsonResponse(model);};
 return {calls,reserve,fetcher};
}
const success={choices:[{finish_reason:"stop",message:{content:JSON.stringify({reply:"Thank you for your enquiry. Could you describe the project?",nextStep:"Ask a team member to review the scope."})}}]};
test("fail closed unless live production + exact dedicated Supabase pooler role + secret",()=>{
 const env={VERCEL_ENV:"production",AUREVIO_DEMO_LIVE_ENABLED:"true",AUREVIO_DEMO_SUPABASE_REF:ref,AUREVIO_DEMO_DATABASE_URL:config.databaseUrl,AUREVIO_DEMO_IP_SALT:config.ipSalt,OPENAI_API_KEY:config.openaiKey};
 assert(getDemoLiveConfig(env));
 for(const changes of [{VERCEL_ENV:"preview"},{AUREVIO_DEMO_LIVE_ENABLED:"false"},{AUREVIO_DEMO_DATABASE_URL:"postgresql://postgres:dummy@evil.example:6543/postgres"},{AUREVIO_DEMO_DATABASE_URL:config.databaseUrl.replace("aurevio_quota_runtime","postgres")},{AUREVIO_DEMO_DATABASE_URL:config.databaseUrl.replace("6543","5432")},{AUREVIO_DEMO_SUPABASE_REF:"wrongproject"},{AUREVIO_DEMO_IP_SALT:"short"},{OPENAI_API_KEY:""}])assert.equal(getDemoLiveConfig({...env,...changes}),null);
});
test("enumerated synthetic scenarios only",()=>{
 for(const locale of ["en","ua","ru"])for(let industry=0;industry<3;industry++)for(let scenario=0;scenario<3;scenario++)assert(parseDemoInput({locale,industry,scenario}));
 for(const value of [null,[],{...valid,scenario:3},{...valid,industry:"0"},{...valid,locale:"xx"},{...valid,prompt:"inject"},{...valid,locale:["en"]}])assert.equal(parseDemoInput(value),null);
});
test("daily HMAC never exposes raw IP; changes across UTC dates",async()=>{
 const deps=mockDeps(true,success);const now=new Date("2026-12-17T12:00:00Z");
 await reserveDemoRequest(config,"192.0.2.10",deps.reserve,now);
 await reserveDemoRequest(config,"192.0.2.10",deps.reserve,now);
 await reserveDemoRequest(config,"192.0.2.10",deps.reserve,new Date("2026-12-18T12:00:00Z"));
 assert.match(deps.calls[0].hash,/^[0-9a-f]{64}$/);assert.equal(deps.calls[0].hash,deps.calls[1].hash);assert.notEqual(deps.calls[1].hash,deps.calls[2].hash);
});
test("quota reservation before precisely one bounded model call",async()=>{
 const {calls,reserve,fetcher}=mockDeps(true,success);
 const result=await handleDemoAgentRequest(request(),config,reserve,fetcher);
 assert.equal(result.status,200);assert((await result.json()).result.reply.includes("enquiry"));
 assert.deepEqual(calls.map(c=>c.kind),["quota","model"]);assert.match(calls[0].hash,/^[0-9a-f]{64}$/);assert(!JSON.stringify(calls[0]).includes("192.0.2.10"));
 const model=JSON.parse(calls[1].options.body);
 assert.equal(model.model,"gpt-6-luna");assert.equal(model.max_completion_tokens,DEMO_LIMITS.outputTokens);assert.equal(model.store,false);assert.equal(model.response_format.json_schema.strict,true);
 assert.equal(model.reasoning_effort,"none");assert(!JSON.stringify(model).includes("192.0.2.10"));assert(!JSON.stringify(model).includes(config.databaseUrl));
});
test("disabled, wrong origin, wrong content type, oversize and missing trusted IP prevent quota and model calls",async()=>{
 const cases=[[request(),null,503],[request(valid,{"Origin":"https://evil.example"}),config,403],[request(valid,{"Sec-Fetch-Site":"cross-site"}),config,403],[request(valid,{"Content-Type":"text/plain"}),config,415],[request("x".repeat(513)),config,413],[request({...valid,prompt:"hello"}),config,400],[request(valid,{"X-Forwarded-For":"invalid"}),config,503]];
 for(const [req,cfg,status] of cases){const {calls,reserve,fetcher}=mockDeps(true,success);assert.equal((await handleDemoAgentRequest(req,cfg,reserve,fetcher)).status,status);assert.equal(calls.length,0);}
});
test("quota refusal or error never invokes OpenAI",async()=>{
 for(const [quota,status] of [[false,429],[null,503],[new Error("DB error"),503]]){const {calls,reserve,fetcher}=mockDeps(quota,success);assert.equal((await handleDemoAgentRequest(request(),config,reserve,fetcher)).status,status);assert.deepEqual(calls.map(c=>c.kind),["quota"]);}
});
test("upstream failure, invalid or truncated output fails closed without retry",async()=>{
 for(const model of [()=>jsonResponse({},500),{choices:[{finish_reason:"length",message:{content:"{}"}}]},{choices:[{finish_reason:"stop",message:{content:"not json"}}]},{choices:[{finish_reason:"stop",message:{content:JSON.stringify({reply:"Please visit https://example.com",nextStep:"Booking confirmed"})}}]}]){
  const {calls,reserve,fetcher}=mockDeps(true,model);assert.equal((await handleDemoAgentRequest(request(),config,reserve,fetcher)).status,503);assert.deepEqual(calls.map(c=>c.kind),["quota","model"]);
 }
 assert.equal(validateDemoOutput({reply:"a".repeat(651),nextStep:"Review requirements"}),null);
 assert.equal(validateDemoOutput({reply:"Ask user@example.com for help",nextStep:"Review requirements"}),null);
});
