import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../chatgpt-auth";
import { initialContent, roles, permissions, canEdit, isInbox, type Role, type Content } from "../../../lib/school";
export const dynamic="force-dynamic";
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
const now=()=>new Date().toISOString();
const id=()=>crypto.randomUUID();
const clean=(value:unknown,max=1000)=>typeof value==="string"?value.trim().slice(0,max):"";
const emailValid=(s:string)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)&&s.length<=254;
const safeUrl=(s:string)=>!s||/^https:\/\/[a-z0-9.-]+(?::\d+)?(?:[/?#]|$)/i.test(s)||/^\/api\/school\?asset=[\w.-]+$/.test(s)||/^\/media\/[\w.-]+$/.test(s);
async function identity(){const user=await getChatGPTUser();if(!user||!env.DB)return null;const email=user.email.toLowerCase();const row=await env.DB.prepare("SELECT role FROM staff WHERE email=?").bind(email).first<{role:Role}>();return {email,actor:user.userId,role:row?.role??null};}
async function content(){const map=new Map(initialContent.map(x=>[x.id,x]));const result=await env.DB!.prepare("SELECT id,kind,title,body,date,link,image,published FROM entries").all();for(const r of result.results) map.set(String(r.id),{...r,published:!!r.published} as Content);return [...map.values()];}
async function log(actor:string,action:string){await env.DB!.prepare("INSERT INTO audit VALUES (?,?,?,?)").bind(id(),actor,action,now()).run();}
function originOK(req:Request){const origin=req.headers.get("origin");return !!origin&&origin===new URL(req.url).origin;}
function limitBody(req:Request){const n=Number(req.headers.get("content-length")||0);return n<=9*1024*1024;}
export async function GET(req:Request){
 try{
 const url=new URL(req.url), asset=url.searchParams.get("asset");
 if(asset){if(!/^[\w.-]{1,100}$/.test(asset)||!env.BUCKET)return new Response("Not found",{status:404});const f=await env.BUCKET.get(asset);if(!f)return new Response("Not found",{status:404});return new Response(f.body,{headers:{"Content-Type":f.httpMetadata?.contentType||"application/octet-stream","X-Content-Type-Options":"nosniff","Cache-Control":"public, max-age=86400","Content-Security-Policy":"default-src 'none'; sandbox"}});}
 if(!env.DB)return json({error:"Database not configured"},503);
 if(url.searchParams.get("admin")==="1"){const who=await identity();if(!who)return json({error:"Sign in required"},401);const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM staff").first<{n:number}>();if(!who.role)return json({role:null,setupAvailable:count?.n===0,email:who.email},403);
 const all=await content();const inbox=isInbox(who.role)?(await env.DB.prepare("SELECT id,name,email,phone,grade,message,type,status,created_at,email_state FROM enquiries ORDER BY created_at DESC LIMIT 300").all()).results:[];
 const staff=who.role==="superadmin"?(await env.DB.prepare("SELECT email,role,created_at FROM staff ORDER BY email").all()).results:[];
 const audit=who.role==="superadmin"?(await env.DB.prepare("SELECT actor,action,created_at FROM audit ORDER BY created_at DESC LIMIT 100").all()).results:[];
 return json({role:who.role,email:who.email,entries:all.filter(x=>canEdit(who.role!,x.kind)),inbox,staff,audit});
 }
 return json({entries:(await content()).filter(x=>x.published)});
 }catch(e){console.error(e);return json({error:"Unable to load. Please try again."},500);}
}
export async function POST(req:Request){
 if(!originOK(req))return json({error:"Invalid origin"},403);
 if(!limitBody(req))return json({error:"File too large"},413);
 if(!env.DB)return json({error:"Database unavailable"},503);
 try{
 const url=new URL(req.url);const who=await identity();
 if(url.searchParams.get("upload")==="1"){
 if(!who?.role||!canEdit(who.role,url.searchParams.get("kind")||""))return json({error:"Not authorised"},403);
 if(!env.BUCKET)return json({error:"Storage unavailable"},503);
 const form=await req.formData();const f=form.get("file");if(!(f instanceof File)||f.size>8*1024*1024||!["image/jpeg","image/png","image/webp","application/pdf"].includes(f.type))return json({error:"Use JPG, PNG, WebP or PDF, up to 8 MB"},400);
 const bytes=new Uint8Array(await f.arrayBuffer());const valid=(f.type==="image/jpeg"&&bytes[0]===255&&bytes[1]===216)||(f.type==="image/png"&&bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71)||(f.type==="image/webp"&&String.fromCharCode(...bytes.slice(0,4))==="RIFF"&&String.fromCharCode(...bytes.slice(8,12))==="WEBP")||(f.type==="application/pdf"&&String.fromCharCode(...bytes.slice(0,5))==="%PDF-");if(!valid)return json({error:"File content does not match its type"},400);
 const key=id()+"."+({"image/jpeg":"jpg","image/png":"png","image/webp":"webp","application/pdf":"pdf"}[f.type]||"bin");await env.BUCKET.put(key,bytes,{httpMetadata:{contentType:f.type}});await log(who.email,"Uploaded public asset "+key);return json({url:"/api/school?asset="+key});
 }
 const raw=await req.text();if(raw.length>25000)return json({error:"Request too large"},413);const b=JSON.parse(raw),action=b.action;
 if(action==="enquire"){
 if(!who)return json({error:"Sign in to use this private proposal"},401);
 const name=clean(b.name,100),email=clean(b.email,254),phone=clean(b.phone,30),grade=clean(b.grade,30),message=clean(b.message,1500),type=b.type==="contact"?"contact":"admission";
 if(b.website||!b.consent||!name||!emailValid(email)||!/^\+?[\d -]{7,18}$/.test(phone)||(!grade&&type==="admission"))return json({error:"Check the required fields and consent."},400);
 const n=await env.DB.prepare("SELECT COUNT(*) AS n FROM enquiries WHERE actor=? AND created_at>?").bind(who.actor,new Date(Date.now()-3600000).toISOString()).first<{n:number}>();if((n?.n||0)>=5)return json({error:"Too many enquiries. Try again later."},429);
 const ref=id(),created=now();await env.DB.prepare("INSERT INTO enquiries VALUES (?,?,?,?,?,?,?,?,?,?,?)").bind(ref,name,email,phone,grade,message,type,"New",created,who.actor,"Not configured").run();
 if(env.RESEND_API_KEY&&env.ENQUIRY_EMAIL_TO&&env.ENQUIRY_EMAIL_FROM){let state="Failed";try{const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:env.ENQUIRY_EMAIL_FROM,to:[env.ENQUIRY_EMAIL_TO],subject:"Pragati proposal: new "+type+" enquiry",text:"New enquiry "+ref+". Open the secure admin inbox to review.",reply_to:email})});if(r.ok)state="Sent";}catch{}await env.DB.prepare("UPDATE enquiries SET email_state=? WHERE id=?").bind(state,ref).run();}
 return json({ok:true,reference:ref.slice(0,8).toUpperCase()});
 }
 if(!who)return json({error:"Sign in required"},401);
 if(action==="setup"){
 if(who.role)return json({error:"Already configured"},409);
 if(!env.ADMIN_SETUP_CODE||typeof b.code!=="string"||b.code!==env.ADMIN_SETUP_CODE)return json({error:"Invalid setup code"},403);
 const r=await env.DB.prepare("INSERT INTO staff (email,role,created_at) SELECT ?, 'superadmin', ? WHERE NOT EXISTS (SELECT 1 FROM staff)").bind(who.email,now()).run();
 if(!r.meta.changes)return json({error:"Setup already completed"},409);await log(who.email,"Initial administrator configured");return json({ok:true});
 }
 if(!who.role)return json({error:"Department access required"},403);
 if(action==="save"){
 const x=b.entry||{},kind=clean(x.kind,30),entryId=clean(x.id,100)||id(),title=clean(x.title,180),body=clean(x.body,3000),date=clean(x.date,10),link=clean(x.link,1500),image=clean(x.image,1500);
 if(!title||!canEdit(who.role,kind)||!safeUrl(link)||!safeUrl(image)||(date&&!/^\d{4}-\d{2}-\d{2}$/.test(date)))return json({error:"Invalid fields or department permission"},400);
 const old=(await content()).find(e=>e.id===entryId);if(old&&!canEdit(who.role,old.kind))return json({error:"Not authorised to edit that item"},403);
 await env.DB.prepare("INSERT INTO entries VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET kind=excluded.kind,title=excluded.title,body=excluded.body,date=excluded.date,link=excluded.link,image=excluded.image,published=excluded.published,updated_at=excluded.updated_at").bind(entryId,kind,title,body,date,link,image,x.published?1:0,now()).run();
 await log(who.email,"Saved "+kind+": "+title);return json({ok:true});
 }
 if(action==="status"&&isInbox(who.role)){const status=clean(b.status,20);if(!["New","In review","Contacted","Closed"].includes(status))return json({error:"Invalid status"},400);await env.DB.prepare("UPDATE enquiries SET status=? WHERE id=?").bind(status,clean(b.id,100)).run();await log(who.email,"Updated enquiry "+clean(b.id,100));return json({ok:true});}
 if(action==="deleteEnquiry"&&who.role==="superadmin"){await env.DB.prepare("DELETE FROM enquiries WHERE id=?").bind(clean(b.id,100)).run();await log(who.email,"Deleted enquiry record");return json({ok:true});}
 if(action==="staff"&&who.role==="superadmin"){
 const email=clean(b.email,254).toLowerCase(),role=clean(b.role,30);if(!emailValid(email)||!roles.includes(role as Role)||email===who.email||role==="superadmin")return json({error:"Assign a valid department email, not your administrator account"},400);
 await env.DB.prepare("INSERT INTO staff VALUES(?,?,?) ON CONFLICT(email) DO UPDATE SET role=excluded.role").bind(email,role,now()).run();await log(who.email,"Assigned department: "+email+" ("+role+")");return json({ok:true});}
 if(action==="revoke"&&who.role==="superadmin"){const email=clean(b.email,254).toLowerCase();if(email===who.email)return json({error:"Cannot revoke yourself"},400);await env.DB.prepare("DELETE FROM staff WHERE email=? AND role!='superadmin'").bind(email).run();await log(who.email,"Revoked "+email);return json({ok:true});}
 return json({error:"Not authorised or unsupported action"},403);
 }catch(e){console.error(e);return json({error:"Unable to process request. Please try again."},500);}
}
