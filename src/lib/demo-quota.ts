import postgres from "postgres";
import { SUPABASE_ROOT_CA } from "./certs/supabase-ca";
import type { DemoConfig } from "./demo-agent";
import type { VoiceReservation } from "./demo-voice";

type Client = ReturnType<typeof postgres>;
let client: Client | null = null;
let activeUrl = "";

function getClient(config: DemoConfig): Client {
  if (client && config.databaseUrl === activeUrl) return client;
  if (client) void client.end({timeout:1}).catch(()=>{});
  activeUrl = config.databaseUrl;
  client = postgres(activeUrl,{
    // Supabase shared transaction pooler; prepared statements are not supported.
    prepare:false, max:1, max_pipeline:1, idle_timeout:10, connect_timeout:5,
    queue_timeout:4, query_timeout:6, cancel_timeout:1,
    // Verify the official Supabase certificate and hostname; never disable validation.
    ssl:{rejectUnauthorized:true,ca:SUPABASE_ROOT_CA},
  });
  return client;
}

async function reserve(config:DemoConfig, visitorHash:string):Promise<boolean|null> {
  if (config.previewTest ? visitorHash!=="" : !/^[0-9a-f]{64}$/.test(visitorHash)) return null;
  const db=getClient(config);
  // Bound the wait even if the remote pooler becomes unreachable. If a reservation
  // commits after a timeout, no OpenAI call occurs, so quotas fail closed.
  const query=config.previewTest
    ? (config.advancedModes
      ? db<{allowed:boolean}[]>`select aurevio_demo.reserve_advanced_preview_request() as allowed`
      : db<{allowed:boolean}[]>`select aurevio_demo.reserve_preview_request() as allowed`)
    : db<{allowed:boolean}[]>`select aurevio_demo.reserve_request(${visitorHash}) as allowed`;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const rows=await Promise.race([
      query,
      new Promise<null>(resolve=>{timer=setTimeout(()=>{void query.cancel().catch(()=>{}); resolve(null);},7500);}),
    ]);
    if (!rows || rows.length!==1 || typeof rows[0].allowed!=="boolean") return null;
    return rows[0].allowed;
  } catch { return null; }
  finally { if(timer)clearTimeout(timer); }
}

export const reserveQuota=(config:DemoConfig,visitorHash:string)=>reserve(config,visitorHash);
export async function reserveVoiceQuota(config:DemoConfig,visitorHash:string):Promise<VoiceReservation|null>{
 if(config.previewTest?visitorHash!=="":!(/^[0-9a-f]{64}$/).test(visitorHash))return null;
 const db=getClient(config);
 const query=config.previewTest
  ? db<{remaining:number}[]>`select aurevio_demo.reserve_voice_natural_preview_request() as remaining`
  : db<{remaining:number}[]>`select aurevio_demo.reserve_voice_request(${visitorHash}) as remaining`;
 let timer:ReturnType<typeof setTimeout>|undefined;
 try{
  const rows=await Promise.race([query,new Promise<null>(resolve=>{timer=setTimeout(()=>{void query.cancel().catch(()=>{});resolve(null);},7500);})]);
  if(!rows||rows.length!==1||!Number.isInteger(rows[0].remaining)||rows[0].remaining< -1||rows[0].remaining>200)return null;
  return rows[0].remaining===-1?{allowed:false,remaining:0}:{allowed:true,remaining:rows[0].remaining};
 }catch{return null;}finally{if(timer)clearTimeout(timer);}
}
