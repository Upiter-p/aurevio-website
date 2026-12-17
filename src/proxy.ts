import {NextResponse,type NextRequest} from "next/server";

// Derive the language from the actual page URL, overriding any client-supplied
// internal locale header. No forwarding to a different origin or access changes.
export function proxy(request:NextRequest){
 const choices=request.nextUrl.searchParams.getAll("lang");
 const raw=choices.length===1?choices[0]:"en";
 const locale=raw==="ua"?"uk":raw==="ru"?"ru":"en";
 const requestHeaders=new Headers(request.headers);
 requestHeaders.set("x-aurevio-page-language",locale);
 return NextResponse.next({request:{headers:requestHeaders}});
}
export const config={matcher:["/","/demos","/privacy","/services/:path*"]};
