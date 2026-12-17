import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { demoCopy } from "../components/demos/copy";
import type { SiteLocale } from "./seo";

export const DEMO_LIMITS = { daily: 30, monthly: 450, perVisitor: 3, outputTokens: 650 } as const;
export type DemoInput = { locale: SiteLocale; industry: number; scenario: number };
export type DemoOutput = { reply: string; nextStep: string };
export type DemoConfig = { redisUrl: string; redisToken: string; ipSalt: string; openaiKey: string };
type Fetcher = typeof fetch;

export function getDemoLiveConfig(env: NodeJS.ProcessEnv = process.env): DemoConfig | null {
  if (env.VERCEL_ENV !== "production" || env.AUREVIO_DEMO_LIVE_ENABLED !== "true") return null;
  const redisToken = env.AUREVIO_DEMO_REDIS_TOKEN;
  const ipSalt = env.AUREVIO_DEMO_IP_SALT;
  const openaiKey = env.OPENAI_API_KEY;
  if (!env.AUREVIO_DEMO_REDIS_URL || !redisToken || !ipSalt || ipSalt.length < 32 || !openaiKey) return null;
  try {
    const u = new URL(env.AUREVIO_DEMO_REDIS_URL);
    // Fixed provider domain; reject arbitrary destinations, credentials, paths and redirects.
    if (u.protocol !== "https:" || !u.hostname.endsWith(".upstash.io") || u.username || u.password || u.port || u.pathname !== "/" || u.search || u.hash) return null;
    return { redisUrl: u.origin, redisToken, ipSalt, openaiKey };
  } catch { return null; }
}
export function parseDemoInput(body: unknown): DemoInput | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const v = body as Record<string,unknown>;
  if (Object.keys(v).length !== 3 || !["en","ua","ru"].includes(String(v.locale))) return null;
  if (typeof v.locale !== "string" || typeof v.industry !== "number" || typeof v.scenario !== "number") return null;
  if (![0,1,2].includes(v.industry) || ![0,1,2].includes(v.scenario)) return null;
  return { locale:v.locale as SiteLocale, industry:v.industry, scenario:v.scenario };
}
const QUOTA_SCRIPT = `
local day = tonumber(redis.call("GET", KEYS[1]) or "0")
local month = tonumber(redis.call("GET", KEYS[2]) or "0")
local visitor = tonumber(redis.call("GET", KEYS[3]) or "0")
if day >= tonumber(ARGV[1]) or month >= tonumber(ARGV[2]) or visitor >= tonumber(ARGV[3]) then return 0 end
redis.call("INCR", KEYS[1])
redis.call("EXPIRE", KEYS[1], 172800)
redis.call("INCR", KEYS[2])
redis.call("EXPIRE", KEYS[2], 3024000)
redis.call("INCR", KEYS[3])
redis.call("EXPIRE", KEYS[3], 172800)
return 1
`;

export async function reserveDemoRequest(config: DemoConfig, ip: string, fetcher: Fetcher = fetch, now = new Date()): Promise<boolean | null> {
  const day = now.toISOString().slice(0,10);
  const month = day.slice(0,7);
  const visitor = createHmac("sha256",config.ipSalt).update(day+"|"+ip).digest("hex");
  // All quota keys share a Redis hash tag so the reservation is atomic.
  const key = "{aurevio-demo-v1}";
  const res = await fetcher(config.redisUrl, {
    method:"POST", headers:{Authorization:"Bearer "+config.redisToken,"Content-Type":"application/json"},
    body:JSON.stringify(["EVAL",QUOTA_SCRIPT,"3",key+":day:"+day,key+":month:"+month,key+":visitor:"+day+":"+visitor,
      String(DEMO_LIMITS.daily),String(DEMO_LIMITS.monthly),String(DEMO_LIMITS.perVisitor)]),
    cache:"no-store", redirect:"error", signal:AbortSignal.timeout(4500),
  });
  if (!res.ok) return null;
  const payload = await res.json() as {result?: unknown;error?: unknown};
  if (payload.error || (payload.result !== 0 && payload.result !== 1)) return null;
  return payload.result === 1;
}

export function validateDemoOutput(raw: unknown): DemoOutput | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const v = raw as Record<string,unknown>;
  if (Object.keys(v).length !== 2 || typeof v.reply !== "string" || typeof v.nextStep !== "string") return null;
  const reply = v.reply.trim(), nextStep = v.nextStep.trim();
  // React renders plain text; reject control characters, URLs, email addresses and overlong output.
  const forbidden = /https?:\/\/|www\.|@|[<>\u0000-\u0008\u000B\u000C\u000E-\u001F]/i;
  if (reply.length < 12 || reply.length > 650 || nextStep.length < 8 || nextStep.length > 300 || forbidden.test(reply) || forbidden.test(nextStep)) return null;
  return {reply,nextStep};
}
export async function generateDemoOutput(input: DemoInput, config: DemoConfig, fetcher: Fetcher = fetch): Promise<DemoOutput | null> {
  const copy = demoCopy[input.locale];
  const language = { en:"English", ua:"Ukrainian", ru:"Russian" }[input.locale];
  const scenario = {
    business: copy.industries[input.industry],
    customerMessage: copy.examples[input.industry][input.scenario],
    intent: copy.intents[input.scenario],
    handoff: copy.routing[input.scenario],
  };
  const res = await fetcher("https://api.openai.com/v1/chat/completions",{
    method:"POST",
    headers:{Authorization:"Bearer "+config.openaiKey,"Content-Type":"application/json"},
    body:JSON.stringify({
      model:"gpt-6-luna", reasoning_effort:"none", max_completion_tokens:DEMO_LIMITS.outputTokens, store:false,
      response_format:{type:"json_schema",json_schema:{name:"sales_demo_reply",strict:true,schema:{
        type:"object",properties:{reply:{type:"string"},nextStep:{type:"string"}},required:["reply","nextStep"],additionalProperties:false,
      }}},
      messages:[
        {role:"system",content:`You are a demonstrative AI sales receptionist for a fictional business, not a real employee. Reply entirely in ${language}. The sample consists only of fictional, predefined data. Give a concise, warm customer-facing reply in 2–4 sentences and at most one useful discovery question. Give a concise internal next-step recommendation for a human, as a suggestion, never a completed action. Do not claim the business offers specific products, certifications, prices, availability, times, guarantees or services it has not established. Do not promise to send a quotation or to call/book/dispatch anyone. Do not invent names, contact details, links, personal information or appointments. Never ask for passwords, payment data or contact details. No Markdown. No external tools. Output only the required JSON object with reply and nextStep.`},
        {role:"user",content:JSON.stringify(scenario)},
      ],
    }), cache:"no-store", redirect:"error", signal:AbortSignal.timeout(20000),
  });
  if (!res.ok) return null;
  const data = await res.json() as {choices?:Array<{finish_reason?:string;message?:{content?:unknown;refusal?:unknown}}>};
  const choice = data.choices?.[0];
  if (choice?.finish_reason !== "stop" || choice.message?.refusal || typeof choice.message?.content !== "string") return null;
  try { return validateDemoOutput(JSON.parse(choice.message.content)); } catch { return null; }
}

const respond = (body:object, status=200) => Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
async function boundedJson(req:Request):Promise<unknown> {
  if (Number(req.headers.get("content-length") || 0)>512) throw new RangeError("too large");
  const reader = req.body?.getReader();
  if (!reader) throw Error("missing body");
  const decoder = new TextDecoder("utf-8",{fatal:true});
  let text = "", size = 0;
  while (true) {
    const {value,done}=await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size>512) { await reader.cancel(); throw new RangeError("too large"); }
    text += decoder.decode(value,{stream:true});
  }
  return JSON.parse(text+decoder.decode());
}
export async function handleDemoAgentRequest(req:Request,config:DemoConfig|null,fetcher:Fetcher=fetch):Promise<Response> {
  if (!config) return respond({error:"unavailable"},503);
  if (!["https://aurevio.pro","https://www.aurevio.pro"].includes(req.headers.get("origin")||"")) return respond({error:"invalid_origin"},403);
  if (req.headers.get("sec-fetch-site")==="cross-site") return respond({error:"invalid_origin"},403);
  if (req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json") return respond({error:"invalid_type"},415);
  let input:DemoInput|null;
  try { input=parseDemoInput(await boundedJson(req)); } catch(e) { return respond({error:"invalid_request"},e instanceof RangeError?413:400); }
  if (!input) return respond({error:"invalid_request"},400);
  // Vercel overwrites this header at ingress. Never store or transmit the raw IP.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "";
  if (!isIP(ip)) return respond({error:"unavailable"},503);
  try {
    const reserved=await reserveDemoRequest(config,ip,fetcher);
    if (reserved===null) return respond({error:"unavailable"},503);
    if (!reserved) return respond({error:"rate_limited"},429);
    // Reservation deliberately remains charged when OpenAI fails or times out.
    const output=await generateDemoOutput(input,config,fetcher);
    if (!output) return respond({error:"unavailable"},503);
    return respond({result:output});
  } catch { return respond({error:"unavailable"},503); }
}
