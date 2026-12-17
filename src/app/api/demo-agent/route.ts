import { getDemoLiveConfig, handleDemoAgentRequest } from "@/lib/demo-agent";
import { reserveQuota } from "@/lib/demo-quota";
export const runtime = "nodejs";
export const maxDuration = 30;
export async function POST(request: Request) {
  return handleDemoAgentRequest(request,getDemoLiveConfig(),reserveQuota);
}
