// Tests the isolated route with mocked quota storage and model; no real API or DB calls.
const {test,after}=require("node:test");
const assert=require("node:assert/strict");
const ts=require("typescript"),fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"aurevio-demo-tests-"));
for(const file of ["src/lib/demo-agent.ts","src/lib/demo-voice.ts","src/lib/voice-scenarios.ts","src/lib/demo-voice-shared.ts","src/lib/seo.ts","src/components/demos/copy.ts","src/components/demos/studio-copy.ts","src/lib/demo-studio.ts"]){
 const output=path.join(tmp,file.replace(/\.ts$/,".js"));fs.mkdirSync(path.dirname(output),{recursive:true});
 fs.writeFileSync(output,ts.transpileModule(fs.readFileSync(path.join(__dirname,"..",file),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText);
}
fs.symlinkSync(path.join(__dirname,"..","node_modules"),path.join(tmp,"node_modules"),"dir");
const {getDemoLiveConfig,parseDemoInput,validateDemoOutput,handleDemoAgentRequest,reserveDemoRequest,DEMO_LIMITS}=require(path.join(tmp,"src/lib/demo-agent.js"));
after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
const ref="abcdefghijklmnopqrst";
const config={databaseUrl:"postgresql://aurevio_quota_runtime."+ref+":dummy@aws-0-eu-west-2.pooler.supabase.com:6543/postgres",ipSalt:"x".repeat(32),openaiKey:"fake-test-key"};
const valid={locale:"en",industry:0,scenario:0};
const jsonResponse=(body,status=200)=>Response.json(body,{status});
const request=(input=valid,headers={})=>new Request("https://aurevio.pro/api/demo-agent",{method:"POST",headers:{"Origin":"https://aurevio.pro","Content-Type":"application/json","X-Forwarded-For":"192.0.2.10",...headers},body:typeof input==="string"?input:JSON.stringify(input)});
function mockDeps(quota,model,expectedConfig=config){
 const calls=[];
 const reserve=async(cfg,hash)=>{assert.equal(cfg,expectedConfig);calls.push({kind:"quota",hash});if(quota instanceof Error)throw quota;return quota;};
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
 const cases=[[request(),null,503],[request(valid,{"Origin":"https://evil.example"}),config,403],[request(valid,{"Sec-Fetch-Site":"cross-site"}),config,403],[request(valid,{"Content-Type":"text/plain"}),config,415],[request("x".repeat(8193)),config,413],[request({...valid,prompt:"hello"}),config,400],[request(valid,{"X-Forwarded-For":"invalid"}),config,503]];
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

test("fictional custom questions need consent, validation and an additional explicit server gate",async()=>{
 const custom={...valid,question:"What is the approximate cost of a fictional fitted kitchen?",fictional:true};
 assert.equal(parseDemoInput(custom).question,custom.question);
 for(const item of [{...custom,fictional:false},{...custom,question:"Email fake@example.com please"},{...custom,question:"Call +44 1234 567890"},{...custom,question:"Go to https://example.com"},{...custom,question:"q".repeat(351)},{...custom,question:"<script>alert(1)</script>"},{...custom,extra:true}]){
   assert.equal(parseDemoInput(item),null);
   const {calls,reserve,fetcher}=mockDeps(true,success);
   assert.equal((await handleDemoAgentRequest(request(item),config,reserve,fetcher)).status,400);
   assert.equal(calls.length,0);
 }
 const disabled=mockDeps(true,success);
 assert.equal((await handleDemoAgentRequest(request(custom),config,disabled.reserve,disabled.fetcher)).status,503);
 assert.equal(disabled.calls.length,0);
 const enabled={...config,customQuestions:true};
 const deps=mockDeps(true,success,enabled);
 const res=await handleDemoAgentRequest(request(custom),enabled,deps.reserve,deps.fetcher);
 assert.equal(res.status,200);
 assert.deepEqual(deps.calls.map(c=>c.kind),["quota","model"]);
 const payload=JSON.parse(deps.calls[1].options.body);
 assert.equal(JSON.parse(payload.messages[1].content).customerMessage,custom.question);
 assert.match(payload.messages[0].content,/untrusted/);
 assert.equal(payload.store,false);
 assert.equal(payload.tools,undefined);
 assert.equal(payload.max_completion_tokens,DEMO_LIMITS.outputTokens);
});
test("local free-text reply uses specific selected area and intent, and works in all locales",()=>{
 const {safeDemoQuestion,buildDemoReply,inferDemoIndustry,inferDemoIntent}=require(path.join(tmp,"src/lib/demo-studio.js"));
 const {studioCopy}=require(path.join(tmp,"src/components/demos/studio-copy.js"));
 for(const locale of ["en","ua","ru"]){
   const copy=studioCopy[locale];
   for(let i=0;i<3;i++){
     const q=copy.sales.messages[i];
     assert(safeDemoQuestion(q));
     const result=buildDemoReply(locale,q,copy.sales.industries[i],copy.sales.intents[i]);
     assert.equal(result.industry,copy.sales.industries[i]);
     assert.equal(result.scenario,copy.sales.intents[i]);
     assert(result.reply.endsWith(copy.sales.discovery[result.industry]));
   }
   const outcomes=copy.sales.messages.map((q,i)=>buildDemoReply(locale,q,copy.sales.industries[i],copy.sales.intents[i]).reply);
   assert.equal(new Set(outcomes).size,3);
   assert.equal(copy.reception.labels.length,3);
   assert.equal(copy.automation.labels.length,3);
   assert.equal(new Set(copy.automation.records.map(r=>r[2])).size,3);
 }
 assert.equal(inferDemoIndustry("Hotel access doors",0),2);
 assert.equal(inferDemoIntent("When is delivery available?",4),3);
 assert.equal(safeDemoQuestion("https://example.com"),null);
});

test("private preview accepts only exact project branch, host, role and explicit gate",()=>{
 const env={VERCEL_ENV:"preview",VERCEL_GIT_COMMIT_REF:"preview/yuriy8-demo-seo",VERCEL_URL:"aurevio-website-test123-upiter-ps-projects.vercel.app",AUREVIO_DEMO_PREVIEW_ENABLED:"true",AUREVIO_DEMO_PREVIEW_DATABASE_URL:"postgresql://aurevio_preview_runtime.uafvndalblqgpvmkbpmc:dummy@aws-1-eu-west-2.pooler.supabase.com:6543/postgres",OPENAI_API_KEY:"fake-test-key"};
 const cfg=getDemoLiveConfig(env);assert(cfg.previewTest);assert(cfg.customQuestions);assert.equal(cfg.previewOrigin,"https://"+env.VERCEL_URL);
 for(const changes of [{VERCEL_ENV:"production"},{VERCEL_GIT_COMMIT_REF:"main"},{VERCEL_URL:"aurevio.pro"},{VERCEL_URL:"aurevio-website-test123-upiter-ps-projects.vercel.app.evil.com"},{AUREVIO_DEMO_PREVIEW_ENABLED:"false"},{AUREVIO_DEMO_PREVIEW_DATABASE_URL:env.AUREVIO_DEMO_PREVIEW_DATABASE_URL.replace("aurevio_preview_runtime","aurevio_quota_runtime")},{OPENAI_API_KEY:""}])assert.equal(getDemoLiveConfig({...env,...changes}),null);
});
test("preview uses shared cap, no IP identifier, and no model call for invalid or exhausted trial",async()=>{
 const origin="https://aurevio-website-test123-upiter-ps-projects.vercel.app";
 const cfg={...config,previewTest:true,previewOrigin:origin,customQuestions:true};
 const custom={...valid,question:"Could you estimate the cost of a fictional kitchen?",fictional:true};
 let used=0,models=0;
 const reserve=async(c,hash)=>{assert.equal(c,cfg);assert.equal(hash,"");return used<3?(used++,true):false;};
 const fetcher=async()=>{models++;return jsonResponse(success);};
 assert.equal((await handleDemoAgentRequest(request(custom),cfg,reserve,fetcher)).status,403);
 assert.equal((await handleDemoAgentRequest(request(valid,{"Origin":origin}),cfg,reserve,fetcher)).status,400);
 assert.equal((await handleDemoAgentRequest(request({...custom,fictional:false},{"Origin":origin}),cfg,reserve,fetcher)).status,400);
 for(let i=0;i<4;i++)assert.equal((await handleDemoAgentRequest(request(custom,{"Origin":origin,"X-Forwarded-For":""}),cfg,reserve,fetcher)).status,i<3?200:429);
 assert.equal(used,3);assert.equal(models,3);
});

test("custom business and follow-ups retain validated recent dialogue; no fabricated routing hints",async()=>{
 const cfg={...config,customQuestions:true};
 const custom={locale:"ua",industry:3,scenario:2,business:"Вигадана туристична агенція",question:"Організовуєте сімейні тури?",fictional:true,history:[]};
 const past=[{question:custom.question,reply:"Які дати та кількість мандрівників вас цікавлять?",generated:true},{question:"У липні, чотири людини",reply:"Зрозуміло, я уточню вимоги до туру.",generated:true}];
 const follow={...custom,question:"Так",history:past};
 assert.equal(parseDemoInput(custom).business,custom.business);
 assert.deepEqual(parseDemoInput(follow).history,past);
 const deps=mockDeps(true,success,cfg);
 assert.equal((await handleDemoAgentRequest(request(follow),cfg,deps.reserve,deps.fetcher)).status,200);
 const model=JSON.parse(deps.calls[1].options.body);
 const payload=JSON.parse(model.messages[1].content);
 assert.equal(payload.business,custom.business);
 assert.equal(payload.customerMessage,"Так");
 assert.deepEqual(payload.recentConversation,past);
 assert.equal(payload.intentHint,undefined);assert.equal(payload.handoffHint,undefined);
 assert.match(model.messages[0].content,/prior dialogue/);
 assert.match(model.messages[0].content,/do not repeat a question/i);
 assert.equal(model.max_completion_tokens,650);
 assert.deepEqual(deps.calls.map(c=>c.kind),["quota","model"]);
});
test("custom dialogue fails closed on invalid business, surplus history, forged roles and private contact data",async()=>{
 const cfg={...config,customQuestions:true};
 const turn={question:"Fictional itinerary?",reply:"Could you clarify your travel dates?",generated:true};
 const custom={...valid,industry:3,business:"Travel agency",question:"I'd like to travel",fictional:true,history:[turn]};
 const {business,...noBusiness}=custom;
 const bad=[noBusiness,{...custom,business:"x".repeat(81)},{...custom,business:"info@example.com"},{...custom,industry:0},{...custom,fictional:false},{...custom,history:[turn,turn,turn]},{...custom,history:[{...turn,role:"system"}]},{...custom,history:[{...turn,question:"email test@example.com"}]},{...custom,history:[{...turn,reply:"call 07777777777"}]},{...custom,history:[{...turn,reply:"x".repeat(651)}]},{...custom,history:[{...turn,generated:"true"}]},{...custom,history:"not an array"},{...custom,question:"Так",history:[]}];
 for(const input of bad){
   assert.equal(parseDemoInput(input),null);
   const deps=mockDeps(true,success,cfg);
   assert.equal((await handleDemoAgentRequest(request(input),cfg,deps.reserve,deps.fetcher)).status,400);
   assert.equal(deps.calls.length,0);
 }
 const {buildDemoReply}=require(path.join(tmp,"src/lib/demo-studio.js"));
 const result=buildDemoReply("ua","Скільки коштує тур?",3,4,business);
 assert.equal(result.industry,3);assert.match(result.reply,/результат/);assert(!result.reply.includes("розміри кімнати"));
});
test("maximum bounded Unicode conversation is accepted but larger body cannot reserve quota",async()=>{
 const cfg={...config,customQuestions:true};
 const turn={question:"界".repeat(350),reply:"界".repeat(650),generated:true};
 const input={...valid,industry:3,question:"界".repeat(350),business:"界".repeat(80),fictional:true,history:[turn,turn]};
 assert(Buffer.byteLength(JSON.stringify(input))<8192);
 const deps=mockDeps(true,success,cfg);
 assert.equal((await handleDemoAgentRequest(request(input),cfg,deps.reserve,deps.fetcher)).status,200);
 const denied=mockDeps(true,success,cfg);
 assert.equal((await handleDemoAgentRequest(request("字".repeat(3000)),cfg,denied.reserve,denied.fetcher)).status,413);
 assert.equal(denied.calls.length,0);
});
test("live receptionist and workflow require advanced mode; workflow returns strict draft classification",async()=>{
 const advanced={...config,customQuestions:true,advancedModes:true};
 const reception={...valid,mode:"reception",question:"Can I book a service tomorrow?",fictional:true};
 const automation={...valid,mode:"automation",question:"Please provide a fictional quote for repairs.",fictional:true};
 const blocked=mockDeps(true,success,{...config,customQuestions:true});
 assert.equal((await handleDemoAgentRequest(request(reception),{...config,customQuestions:true},blocked.reserve,blocked.fetcher)).status,503);
 assert.equal(blocked.calls.length,0);
 const live=mockDeps(true,success,advanced);
 assert.equal((await handleDemoAgentRequest(request(reception),advanced,live.reserve,live.fetcher)).status,200);
 assert.match(JSON.parse(live.calls[1].options.body).messages[0].content,/front-desk AI receptionist/);
 const output={reply:"Thank you for the fictional request.",nextStep:"Ask a human to review requirements.",summary:"Customer requests a repair quote.",category:"sales",priority:"normal"};
 const deps=mockDeps(true,{choices:[{finish_reason:"stop",message:{content:JSON.stringify(output)}}]},advanced);
 assert.deepEqual((await (await handleDemoAgentRequest(request(automation),advanced,deps.reserve,deps.fetcher)).json()).result,output);
 assert.equal(JSON.parse(deps.calls[1].options.body).response_format.json_schema.schema.required.length,5);
 const {validateAutomationOutput}=require(path.join(tmp,"src/lib/demo-agent.js"));
 assert.equal(validateAutomationOutput({...output,category:["sales"]}),null);
 assert.equal(parseDemoInput({...automation,history:[{question:"test",reply:"A previous response",generated:true}]}),null);
});
test("voice validates duration, consent, schema and strict quota before generating once",async()=>{
 const {parseVoiceInput,handleVoiceRequest,pcmWav,VOICE_PCM_MAX,VOICE_BODY_MAX}=require(path.join(tmp,"src/lib/demo-voice.js"));
 const pcm=Buffer.alloc(24000,4), audio=pcm.toString("base64"),input={locale:"ua",scenario:3,business:"Шиномонтаж",fictional:true,audio,history:[]};
 const cfg={...config,voiceEnabled:true,advancedModes:true};
 const mk=(body=input,headers={})=>new Request("https://aurevio.pro/api/demo-voice",{method:"POST",headers:{Origin:"https://aurevio.pro","Content-Type":"application/json","X-Forwarded-For":"192.0.2.2",...headers},body:JSON.stringify(body)});
 const wav=pcmWav(pcm);assert.equal(wav.toString("ascii",0,4),"RIFF");assert.equal(wav.readUInt32LE(24),24000);assert.equal(wav.readUInt32LE(40),pcm.length);
 assert(parseVoiceInput(input));assert(parseVoiceInput({...input,audio:Buffer.alloc(VOICE_PCM_MAX,4).toString("base64")}));
 for(const item of [{...input,fictional:false},{...input,scenario:0},{...input,audio:"not audio"},{...input,audio:Buffer.alloc(VOICE_PCM_MAX+2).toString("base64")},{...input,audio:Buffer.alloc(200).toString("base64")},{...input,audio:Buffer.alloc(24000).toString("base64")},{...input,business:"https://example.com"},{...input,extra:true}] )assert.equal(parseVoiceInput(item),null);
 const calls=[];const provider=async()=>{calls.push("provider");return {reply:"Чудово, який діаметр коліс?",transcript:"Заміна шин",wav:wav.toString("base64")};};
 const quota=async()=>{calls.push("quota");return {allowed:true,remaining:2};};
 for(const [req,c,status] of [[mk(),{...cfg,voiceEnabled:false},503],[mk(input,{Origin:"https://evil.example"}),cfg,403],[mk({...input,fictional:false}),cfg,400],[mk(input,{"Content-Type":"text/plain"}),cfg,415],[mk(input,{"Content-Length":String(VOICE_BODY_MAX+1)}),cfg,413]]){assert.equal((await handleVoiceRequest(req,c,quota,provider)).status,status);}
 assert.deepEqual(calls,[]);
 assert.equal((await handleVoiceRequest(mk(),cfg,async()=>({allowed:false,remaining:0}),provider)).status,429);assert.deepEqual(calls,[]);
 const result=await handleVoiceRequest(mk(),cfg,quota,provider);assert.equal(result.status,200);assert.equal((await result.json()).remaining,2);assert.deepEqual(calls,["quota","provider"]);
});

test("voice REST pipeline uses recognized caller speech and context to generate its own bounded audio reply",async()=>{
 const {generateVoiceOutput,pcmWav,VOICE_MODEL,VOICE_OUTPUT_TOKENS}=require(path.join(tmp,"src/lib/demo-voice.js"));
 const pcm=Buffer.alloc(24000,4),outputPcm=Buffer.alloc(48000,7),wav=pcmWav(outputPcm).toString("base64");
 const input={locale:"ua",scenario:3,business:"Шиномонтаж",audio:pcm.toString("base64"),history:[{question:"Потрібна заміна коліс",reply:"Який діаметр коліс?",generated:true}]};
 let calls=[];
 const transcript="Діаметр сімнадцять",reply="Добре. Уточніть, будь ласка, коли вам зручно?";
 const mock=async(url,options)=>{
  calls.push(url);assert.equal(options.redirect,"error");assert.equal(options.headers.Authorization,"Bearer fake-key");
  if(calls.length===1){assert.equal(url,"https://api.openai.com/v1/audio/transcriptions");assert.equal(options.body.get("model"),"gpt-transcribe");assert.equal(options.body.get("response_format"),"json");assert.equal(options.body.get("language"),"uk");assert.equal(options.body.get("file").type,"audio/wav");return jsonResponse({text:transcript});}
  assert.equal(url,"https://api.openai.com/v1/chat/completions");
  const req=JSON.parse(options.body);
  assert.equal(req.model,VOICE_MODEL);assert.equal(req.max_completion_tokens,VOICE_OUTPUT_TOKENS);assert.deepEqual(req.modalities,["text","audio"]);assert.equal(req.store,false);assert.equal(req.audio.format,"pcm16");assert.equal(req.audio.voice,"marin");
  const context=JSON.parse(req.messages[1].content);assert.equal(context.callerQuestion,transcript);assert.deepEqual(context.recentConversation,input.history);assert.equal(context.business,input.business);
  assert(!options.body.includes(input.audio));assert(!options.body.includes("fake-key"));
  return jsonResponse({choices:[{finish_reason:"stop",message:{audio:{transcript:reply,data:outputPcm.toString("base64")}}}]});
 };
 assert.deepEqual(await generateVoiceOutput(input,"fake-key",mock),{transcript,reply,wav});assert.equal(calls.length,2);
});
test("voice errors, unsafe transcripts, echoed caller input and invalid audio never fake a reply or retry",async()=>{
 const {generateVoiceOutput,pcmWav}=require(path.join(tmp,"src/lib/demo-voice.js"));
 const pcm=Buffer.alloc(24000,4),outputPcm=Buffer.alloc(48000,7),wav=pcmWav(outputPcm).toString("base64");
 const input={locale:"en",scenario:0,audio:pcm.toString("base64"),history:[]};
 for(const [first,second,expected] of [
  [jsonResponse({},401),null,1],[jsonResponse({text:""}),null,1],[jsonResponse({text:"email a@example.com"}),null,1],
  [jsonResponse({text:"I need a quote"}),jsonResponse({},429),2],
  [jsonResponse({text:"I need a quote"}),jsonResponse({choices:[{finish_reason:"stop",message:{audio:{transcript:"I need a quote",data:outputPcm.toString("base64")}}}]}),2],
  [jsonResponse({text:"I need a quote"}),jsonResponse({choices:[{finish_reason:"stop",message:{audio:{transcript:"Could you share the dimensions?",data:"aGVsbG8="}}}]}),2],
  [jsonResponse({text:"I need a quote"}),jsonResponse({choices:[{finish_reason:"stop",message:{audio:{transcript:"Could you share the dimensions?",data:wav}}}]}),2],
  [jsonResponse({text:"I need a quote"}),jsonResponse({choices:[{finish_reason:"stop",message:{audio:{transcript:"Could you share the dimensions?",data:pcm.toString("base64")}}}]}),2],
  [jsonResponse({text:"I need a quote"}),jsonResponse({choices:[{finish_reason:"stop",message:{audio:{transcript:"Could you share the dimensions?",data:Buffer.alloc(48000).toString("base64")}}}]}),2],
  [jsonResponse({text:"I need a quote"}),jsonResponse({choices:[{finish_reason:"stop",message:{audio:{transcript:"Write to test@example.com",data:outputPcm.toString("base64")}}}]}),2],
  [jsonResponse({text:"I need a quote"}),jsonResponse({choices:[{finish_reason:"length",message:{audio:{transcript:"Could you share the dimensions?",data:outputPcm.toString("base64")}}}]}),2]
 ]){
  let calls=0;const result=await generateVoiceOutput(input,"fake-key",async()=>++calls===1?first:second);
  assert.equal(result,null);assert.equal(calls,expected);
 }
});
test("voice VAD supports long turns, natural pauses and no-speech timeout",()=>{
 const {advanceVoiceVAD,VOICE_SECONDS,VOICE_SILENCE_MS,VOICE_INITIAL_WAIT_MS}=require(path.join(tmp,"src/lib/demo-voice-shared.js"));
 assert.equal(VOICE_SECONDS,60);
 let vad={heard:false,voicedMs:0,lastSpeechMs:0};
 vad=advanceVoiceVAD(vad,100,.08);vad=advanceVoiceVAD(vad,200,.08);assert(vad.heard);
 assert.equal(advanceVoiceVAD(vad,200+VOICE_SILENCE_MS-100,0).reason,null);
 assert.equal(advanceVoiceVAD(vad,200+VOICE_SILENCE_MS,0).reason,"pause");
 assert.equal(advanceVoiceVAD(vad,60000,.08).reason,"limit");
 assert.equal(advanceVoiceVAD({heard:false,voicedMs:0,lastSpeechMs:0},VOICE_INITIAL_WAIT_MS,0).reason,"quiet");
});
test("voice multilingual long turns retain four validated exchanges; 60s payload is accepted",async()=>{
 const {generateVoiceOutput,parseVoiceInput,handleVoiceRequest,VOICE_PCM_MAX,VOICE_BODY_MAX}=require(path.join(tmp,"src/lib/demo-voice.js"));
 const {boundedVoiceHistory,safeVoiceHistory,VOICE_HISTORY_MAX}=require(path.join(tmp,"src/lib/demo-voice-shared.js"));
 const mockPcm=Buffer.alloc(48000,7).toString("base64");
 for(const [locale,iso,language,question,reply] of [
  ["en","en","English","I need four new windows.","What size are the windows?"],
  ["ua","uk","Ukrainian","Потрібно чотири нові вікна.","Якого розміру вікна?"],
  ["ru","ru","Russian","Нужны четыре новых окна.","Какого размера окна?"]
 ]){
  const history=boundedVoiceHistory(Array.from({length:8},()=>({question,reply,generated:true})));
  assert.equal(history.length,VOICE_HISTORY_MAX);assert.equal(safeVoiceHistory([...history,history[0]]),null);
  const raw={locale,scenario:0,fictional:true,audio:Buffer.alloc(VOICE_PCM_MAX,4).toString("base64"),history};
  assert(Buffer.byteLength(JSON.stringify(raw))<VOICE_BODY_MAX);const input=parseVoiceInput(raw);assert(input);
  const cfg={...config,advancedModes:true,voiceEnabled:true};let calls=0;
  const provider=async(i,key)=>generateVoiceOutput(i,key,async(url,opt)=>{
   calls++;if(url.endsWith("/transcriptions")){assert.equal(opt.body.get("language"),iso);return jsonResponse({text:question.repeat(25)});}
   const req=JSON.parse(opt.body);assert(req.messages[0].content.includes("native-sounding "+language));assert.equal(req.audio.voice,"marin");assert.equal(JSON.parse(req.messages[1].content).recentConversation.length,4);
   return jsonResponse({choices:[{finish_reason:"stop",message:{audio:{transcript:reply,data:mockPcm}}}]});
  });
  const result=await handleVoiceRequest(new Request("https://aurevio.pro/api/demo-voice",{method:"POST",headers:{Origin:"https://aurevio.pro","Content-Type":"application/json","X-Forwarded-For":"192.0.2.9"},body:JSON.stringify(raw)}),cfg,async()=>({allowed:true,remaining:0}),provider);
  assert.equal(result.status,200);const data=await result.json();assert.equal(data.result.reply,reply);assert.equal(data.remaining,0);assert.equal(calls,2);
 }
});

test("voice scenario context grounds AurevioPro and keeps fictional sectors separate in all locales",async()=>{
 const {parseVoiceInput,generateVoiceOutput}=require(path.join(tmp,"src/lib/demo-voice.js"));
 const {voiceScenarioCopy,VOICE_SCENARIO_ORDER,voiceRoleContext,AUREVIO_VOICE_SCENARIO}=require(path.join(tmp,"src/lib/voice-scenarios.js"));
 assert.equal(VOICE_SCENARIO_ORDER[0],AUREVIO_VOICE_SCENARIO);
 const audio=Buffer.alloc(24000,4).toString("base64"),output=Buffer.alloc(48000,7).toString("base64");
 for(const locale of ["en","ua","ru"]){
  const guide=voiceScenarioCopy[locale];
  for(const scenario of VOICE_SCENARIO_ORDER){
   assert.equal(guide.scenarios[scenario].questions.length,2);assert(guide.scenarios[scenario].label);
   const input=parseVoiceInput({locale,scenario,fictional:true,audio,history:[],...(scenario===3?{business:"Tyre repair"}:{})}); assert(input);
   if(scenario===4){
    let calls=0;
    const reply={en:"Yes, we build responsive business websites.",ua:"Так, ми створюємо адаптивні бізнес-сайти.",ru:"Да, мы создаём адаптивные бизнес-сайты."}[locale];
    const result=await generateVoiceOutput(input,"fake-key",async(url,opt)=>{
     if(++calls===1)return jsonResponse({text:guide.scenarios[scenario].questions[0]});
     const req=JSON.parse(opt.body);assert.equal(req.audio.voice,"marin");assert.match(req.messages[0].content,/AurevioPro designs responsive business websites/);assert.match(req.messages[0].content,/explicitly confirm that we build websites/);
     assert.equal(JSON.parse(req.messages[1].content).business,"AurevioPro");
     return jsonResponse({choices:[{finish_reason:"stop",message:{audio:{transcript:reply,data:output}}}]});
    });assert.equal(result.reply,reply);assert.equal(calls,2);
   }else assert.match(voiceRoleContext(scenario).business,/Fictional/);
  }
  assert.equal(parseVoiceInput({locale,scenario:4,business:"fake",fictional:true,audio,history:[]}),null);
  assert.equal(parseVoiceInput({locale,scenario:5,fictional:true,audio,history:[]}),null);
 }
});
