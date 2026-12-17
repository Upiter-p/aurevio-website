import {getDemoLiveConfig} from "@/lib/demo-agent";
import {handleVoiceRequest} from "@/lib/demo-voice";
import {reserveVoiceQuota} from "@/lib/demo-quota";
export const runtime="nodejs";
export const maxDuration=35;
export async function POST(request:Request){
  return handleVoiceRequest(request,getDemoLiveConfig(),reserveVoiceQuota);
}
