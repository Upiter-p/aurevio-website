// No real provider, webhook, DB or user data is accessed.
const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),ts=require("typescript"),path=require("node:path");
const root=path.join(__dirname,"..");
function load(relative,stubs){
 const output=ts.transpileModule(fs.readFileSync(path.join(root,relative),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const module={exports:{}};
 new Function("require","module","exports",output)(name=>Object.hasOwn(stubs,name)?stubs[name]:require(name),module,module.exports);
 return module.exports;
}
const fakeNext={NextResponse:{json:(body,init)=>Response.json(body,init)}};
const {NextRequest}=require("next/server");
const request=(path,body,headers={})=>new NextRequest("https://aurevio.pro"+path,{method:"POST",headers:{Origin:"https://aurevio.pro","Content-Type":"application/json","X-Forwarded-For":"192.0.2.100",...headers},body:JSON.stringify(body)});
test("consultant validates before global quota, fails closed and never calls model after refusal",async()=>{
 const orig=global.fetch,env=process.env.VERCEL_ENV;
 process.env.VERCEL_ENV="production";
 let quota=true,calls=[];
 const config={openaiKey:"fake-key",previewTest:false};
 const {POST}=load("src/app/api/consultant/route.ts",{
  "next/server":fakeNext,
  "@/components/home/pricing-catalog":{categories:["web"],offersFor:()=>[{name:"Website",price:"From £1,000",description:"Example"}]},
  "@/components/home/translations":{homeTranslations:{en:{contact:{email:"example@example.invalid"},work:{items:[]}}}},
  "@/components/services/service-pages":{servicePages:[{title:"Website Design",description:"Responsive business websites"}]},
  "@/components/home/business-solutions-copy":{businessSolutionsCopy:{en:{items:[]}}},
  "@/lib/demo-agent":{getDemoLiveConfig:()=>config,reserveDemoRequest:async(c,ip,reserver)=>{assert.equal(c,config);assert.equal(ip,"192.0.2.100");return reserver();}},
  "@/lib/demo-quota":{reserveQuota:async()=>{calls.push("quota");return quota;}}
 });
 global.fetch=async(url,init)=>{calls.push("model");assert.equal(url,"https://api.openai.com/v1/chat/completions");const b=JSON.parse(init.body);assert.equal(b.max_completion_tokens,1000);assert.equal(b.store,false);assert(Buffer.byteLength(JSON.stringify(b.messages))<=24000);return Response.json({choices:[{finish_reason:"stop",message:{content:"We build websites. What type of business is yours?"}}]});};
 const valid={locale:"en",messages:[{role:"user",content:"I need a website"}]};
 try{
  assert.equal((await POST(request("/api/consultant",valid,{Origin:"https://evil.invalid"}))).status,403);
  assert.equal((await POST(request("/api/consultant",null))).status,400);
  assert.deepEqual(calls,[]);
  quota=false;assert.equal((await POST(request("/api/consultant",valid))).status,429);assert.deepEqual(calls,["quota"]);
  quota=null;assert.equal((await POST(request("/api/consultant",valid))).status,503);assert.deepEqual(calls,["quota","quota"]);
  quota=true;assert.equal((await POST(request("/api/consultant",valid))).status,200);assert.deepEqual(calls,["quota","quota","quota","model"]);
 }finally{global.fetch=orig;if(env===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=env;}
});
test("lead route rejects invalid/cross-origin/spam and sends only explicit consent through existing payload",async()=>{
 const oldFetch=global.fetch,oldEnv=process.env.VERCEL_ENV,oldUrl=process.env.LEAD_WEBHOOK_URL;
 process.env.VERCEL_ENV="production";process.env.LEAD_WEBHOOK_URL="https://example.invalid/test";
 const {POST}=load("src/app/api/leads/route.ts",{"next/server":fakeNext});
 let calls=[];
 global.fetch=async(url,init)=>{calls.push(String(url));const body=JSON.parse(init.body);assert.equal(body.name,"QA TEST");assert.equal(body.lead.name,"QA TEST");assert.equal(body.consent,true);assert.equal(body.rawPayload.message,"Synthetic request.");assert.equal(init.redirect,"error");return Response.json({ok:true});};
 const lead={name:"QA TEST",email:"test@example.invalid",message:"Synthetic request.",source:"qa",locale:"en",consent:true};
 try{
  assert.equal((await POST(request("/api/leads",lead,{Origin:"https://evil.invalid"}))).status,403);
  assert.equal((await POST(request("/api/leads",lead,{"Content-Type":"text/plain"}))).status,415);
  assert.equal((await POST(request("/api/leads",null))).status,400);
  assert.equal((await POST(request("/api/leads",{...lead,consent:false}))).status,400);
  assert.equal((await POST(request("/api/leads",{...lead,honeypot:"spam"}))).status,400);
  assert.deepEqual(calls,[]);
  const result=await POST(request("/api/leads",lead));assert.equal(result.status,200);assert.equal((await result.json()).deliveryMethod,"webhook");assert.equal(calls.length,1);
 }finally{global.fetch=oldFetch;if(oldEnv===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=oldEnv;if(oldUrl===undefined)delete process.env.LEAD_WEBHOOK_URL;else process.env.LEAD_WEBHOOK_URL=oldUrl;}
});
