const deny=(status=401)=>new Response("Private redesign proposal. Enter the review credentials.",{status,headers:{"Content-Type":"text/plain; charset=utf-8","WWW-Authenticate":'Basic realm="Private Pragati redesign", charset="UTF-8"',"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow, noarchive"}});
// A SHA-256 verifier for a randomly generated 128-bit review password.
const fallbackVerifier="019c37f8ac7f4a48cb9440378f60645dd0f7a8da30058ecb9f45601e9ba32979";
async function digest(a:string){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(a)))).map(x=>x.toString(16).padStart(2,"0")).join("");}
function equal(a:string,b:string){if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
export default async function handler(request:Request,context:any){
 const override=Netlify.env.get("PRAGATI_REVIEW_PASSWORD");const verifier=override&&override.length>=20?await digest("review:"+override):fallbackVerifier;
 const header=request.headers.get("authorization")||"";
 if(!header.startsWith("Basic "))return deny();
 let credentials="";try{credentials=atob(header.slice(6))}catch{return deny()}
 if(!equal(await digest(credentials),verifier))return deny();
 const response=await context.next();const headers=new Headers(response.headers);
 headers.set("Cache-Control","private, no-store");headers.set("X-Robots-Tag","noindex, nofollow, noarchive");headers.set("Referrer-Policy","no-referrer");headers.set("X-Content-Type-Options","nosniff");
 return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}
export const config={path:"/*"};
