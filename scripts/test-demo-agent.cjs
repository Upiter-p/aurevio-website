// Compiles the isolated pure server module with the project's TypeScript. Tests never use real credentials or network.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),"aurevio-demo-tests-"));
for (const file of ["src/lib/demo-agent.ts","src/lib/seo.ts","src/components/demos/copy.ts"]) {
  const output = path.join(tmp,file.replace(/\.ts$/,".js"));
  fs.mkdirSync(path.dirname(output),{recursive:true});
  fs.writeFileSync(output,ts.transpileModule(fs.readFileSync(path.join(__dirname,"..",file),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText);
}
const {getDemoLiveConfig,parseDemoInput,validateDemoOutput,handleDemoAgentRequest,DEMO_LIMITS}=require(path.join(tmp,"src/lib/demo-agent.js"));
after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
const config={redisUrl:"https://example.upstash.io",redisToken:"fake-test-token",ipSalt:"x".repeat(32),openaiKey:"fake-test-key"};
const valid={locale:"en",industry:0,scenario:0};
const jsonResponse=(body,status=200)=>Response.json(body,{status});
const request=(input=valid,headers={})=>new Request("https://aurevio.pro/api/demo-agent",{method:"POST",headers:{"Origin":"https://aurevio.pro","Content-Type":"application/json","X-Forwarded-For":"192.0.2.10",...headers},body:typeof input==="string"?input:JSON.stringify(input)});
function mockFetch(redis,model) {
  const calls=[];
  const fn=async(url,options)=>{
    calls.push({url,options});
    if(url===config.redisUrl) return jsonResponse(redis);
    assert.equal(url,"https://api.openai.com/v1/chat/completions");
    return typeof model==="function"?model():jsonResponse(model);
  };
  return {calls,fn};
}
const success={choices:[{finish_reason:"stop",message:{content:JSON.stringify({reply:"Thank you for your enquiry. Could you describe the project?",nextStep:"Ask a team member to review the scope."})}}]};
test("fail closed without production flag, secret config, or allowed host",()=>{
 const env={VERCEL_ENV:"production",AUREVIO_DEMO_LIVE_ENABLED:"true",AUREVIO_DEMO_REDIS_URL:config.redisUrl,AUREVIO_DEMO_REDIS_TOKEN:config.redisToken,AUREVIO_DEMO_IP_SALT:config.ipSalt,OPENAI_API_KEY:config.openaiKey};
 assert(getDemoLiveConfig(env));
 for(const changes of [{VERCEL_ENV:"preview"},{AUREVIO_DEMO_LIVE_ENABLED:"false"},{AUREVIO_DEMO_REDIS_URL:"https://upstash.io.evil.com"},{AUREVIO_DEMO_REDIS_URL:"https://example.upstash.io/path"},{AUREVIO_DEMO_IP_SALT:"short"},{OPENAI_API_KEY:""}]) assert.equal(getDemoLiveConfig({...env,...changes}),null);
});
test("only enumerated synthetic scenarios; no arbitrary prompts or extra fields",()=>{
 for(const locale of ["en","ua","ru"])for(let industry=0;industry<3;industry++)for(let scenario=0;scenario<3;scenario++) assert(parseDemoInput({locale,industry,scenario}));
 for(const value of [null,[],{...valid,scenario:3},{...valid,industry:"0"},{...valid,locale:"xx"},{...valid,prompt:"inject"},{...valid,locale:["en"]}]) assert.equal(parseDemoInput(value),null);
});
test("valid request reserves daily, monthly and visitor quota BEFORE one bounded model call",async()=>{
 const {calls,fn}=mockFetch({result:1},success);
 const result=await handleDemoAgentRequest(request(),config,fn);
 assert.equal(result.status,200); assert((await result.json()).result.reply.includes("enquiry"));
 assert.equal(calls.length,2);
 const quota=JSON.parse(calls[0].options.body);
 assert.equal(quota[0],"EVAL"); assert.equal(quota[2],"3"); assert.deepEqual(quota.slice(-3),["30","450","3"]);
 assert(!JSON.stringify(quota).includes("192.0.2.10")); assert.equal(calls[0].options.redirect,"error");
 const model=JSON.parse(calls[1].options.body);
 assert.equal(model.model,"gpt-6-luna"); assert.equal(model.max_completion_tokens,DEMO_LIMITS.outputTokens); assert.equal(model.store,false); assert.equal(model.response_format.json_schema.strict,true);
 assert.equal(model.reasoning_effort,"none"); assert(!JSON.stringify(model).includes("192.0.2.10")); assert(!JSON.stringify(model).includes(config.redisToken));
});
test("disabled, origin, content type, body cap, malformed payload and missing trusted IP make zero upstream calls",async()=>{
 const cases=[
   [request(),null,503],[request(valid,{"Origin":"https://evil.example"}),config,403],
   [request(valid,{"Sec-Fetch-Site":"cross-site"}),config,403],[request(valid,{"Content-Type":"text/plain"}),config,415],
   [request("x".repeat(513)),config,413],[request({...valid,prompt:"hello"}),config,400],
   [request(valid,{"X-Forwarded-For":"invalid"}),config,503],
 ];
 for(const [req,cfg,status] of cases) {
   const {calls,fn}=mockFetch({result:1},success);
   assert.equal((await handleDemoAgentRequest(req,cfg,fn)).status,status);
   assert.equal(calls.length,0);
 }
});
test("quota refusal and quota errors never call OpenAI",async()=>{
 for(const [redis,status] of [[{result:0},429],[{error:"failed"},503],[{result:"1"},503]]) {
  const {calls,fn}=mockFetch(redis,success);assert.equal((await handleDemoAgentRequest(request(),config,fn)).status,status);assert.equal(calls.length,1);
 }
});
test("upstream failure, invalid or truncated JSON fail closed without retry",async()=>{
 for(const model of [()=>jsonResponse({},500),{choices:[{finish_reason:"length",message:{content:"{}"}}]},{choices:[{finish_reason:"stop",message:{content:"not json"}}]},{choices:[{finish_reason:"stop",message:{content:JSON.stringify({reply:"Please visit https://example.com",nextStep:"Booking confirmed"})}}]}]){
  const {calls,fn}=mockFetch({result:1},model);
  assert.equal((await handleDemoAgentRequest(request(),config,fn)).status,503);assert.equal(calls.length,2);
 }
 assert.equal(validateDemoOutput({reply:"a".repeat(651),nextStep:"Review requirements"}),null);
 assert.equal(validateDemoOutput({reply:"Ask user@example.com for help",nextStep:"Review requirements"}),null);
});
