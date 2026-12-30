import { getStore } from "@netlify/blobs";
import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { initialContent, sourceAssets, roles, permissions, type Content, type Role } from "../../../lib/school";
const PRINCIPAL="principal@pragati-demo.invalid";
const PRINCIPAL_HASH="2ed33799e95402bdd867c5406c28f895db137a30988cef09802f87a46d5d0ccc";
const hash=(s:string)=>createHash("sha256").update(s).digest("hex");
const safe=(a:string,b:string)=>a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const store=()=>getStore({name:"pragati-proposal-v2",consistency:"strong"});
type Entry=Content;
type Account={email:string,role:Role,hash:string,enabled:boolean};
const initial=initialContent;
const json=(x:unknown,status=200)=>new Response(JSON.stringify(x),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
const err=(message:string,status=400)=>json({error:message},status);
const alias=(e:unknown)=>typeof e==="string"&&/^[a-z0-9._-]{1,50}@pragati-demo\.invalid$/.test(e);
const contentKey=(id:string)=>"content/"+id;
const accountKey=(email:string)=>"access/"+email;
async function get(key:string){return await store().get(key,{type:"json"})}
async function collection(prefix:string){
 const {blobs}=await store().list({prefix});
 return (await Promise.all(blobs.map(b=>get(b.key)))).filter(Boolean);
}
async function allEntries():Promise<Entry[]> {
 const edits=await collection("content/") as Entry[];
 return [...initial.filter(e=>!edits.some(x=>x.id===e.id)),...edits];
}
async function authorize(req:Request):Promise<{email:string,role:Role}|null>{
 const a=req.headers.get("authorization")||"";
 if(!a.startsWith("Basic ")||a.length>350)return null;
 let raw:string;try{raw=Buffer.from(a.slice(6),"base64").toString("utf8")}catch{return null}
 const pos=raw.indexOf(":");if(pos<0)return null;
 const email=raw.slice(0,pos).toLowerCase(),pass=raw.slice(pos+1);
 if(!alias(email)||!/^([0-9a-f]{40})$/.test(pass))return null;
 const h=hash(pass);
 if(email===PRINCIPAL)return safe(h,PRINCIPAL_HASH)?{email,role:"superadmin"}:null;
 const x=await get(accountKey(email)) as Account|null;
 return x&&x.enabled&&roles.includes(x.role)&&x.role!=="superadmin"&&safe(h,x.hash)?{email,role:x.role}:null;
}
const log=async(email:string,action:string)=>store().setJSON("audit/"+Date.now()+"-"+randomUUID(),{actor:email,action,created_at:new Date().toISOString()});
const allowedLink=(s:string)=>!s||/^https:\/\/(www\.pragatipublicschool\.in|pps\.campussoft\.in|saras\.cbse\.gov\.in)(?:\/|$)/.test(s);
const allowedImage=(s:string)=>!s||s==="/media/proposal.svg"||Object.keys(sourceAssets).some(key=>s==="/media/"+key);
export default async function handler(req:Request){
 try{
  const url=new URL(req.url);
  if(req.method==="GET"&&!url.searchParams.has("admin"))return json({entries:(await allEntries()).filter(e=>e.published)});
  const actor=await authorize(req);
  if(!actor)return err("Sign in with an authorised demo account.",401);
  const {email,role}=actor,can=(kind:string)=>permissions[role]?.includes(kind);
  if(req.method==="GET"){
    const entries=(await allEntries()).filter(e=>can(e.kind));
    const staff=role==="superadmin"?[{email:PRINCIPAL,role:"superadmin"},...(await collection("access/") as Account[]).filter(a=>a.enabled).map(({email,role})=>({email,role}))]:[];
    const audit=role==="superadmin"?(await collection("audit/")).sort((a,b)=>b.created_at.localeCompare(a.created_at)).slice(0,100):[];
    return json({email,role,entries,staff,audit,inbox:[]});
  }
  if(req.method!=="POST")return err("Method not allowed",405);
  if(req.headers.get("origin")&&req.headers.get("origin")!==url.origin)return err("Origin not allowed",403);
  if(url.searchParams.has("upload"))return err("Public demo uploads are disabled until school media approval.",403);
  if(!(req.headers.get("content-type")||"").startsWith("application/json"))return err("JSON required",415);
  const raw=await req.text();if(raw.length>12000)return err("Request too large",413);
  let b:any;try{b=JSON.parse(raw)}catch{return err("Invalid JSON")}
  if(b.action==="save"){
    const x=b.entry;
    if(!x||typeof x.kind!=="string"||!can(x.kind))return err("You cannot edit this category.",403);
    if(typeof x.id!=="string"||x.id&&!/^[a-zA-Z0-9-]{1,80}$/.test(x.id))return err("Invalid item ID");
    const id=x.id||randomUUID(),old=(await get(contentKey(id)))||initial.find(e=>e.id===id);
    if(old&&!can(old.kind))return err("You cannot edit this item.",403);
    if(typeof x.title!=="string"||!x.title.trim()||x.title.length>180||typeof x.body!=="string"||x.body.length>3000||
      typeof x.date!=="string"||x.date&&!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||typeof x.link!=="string"||!allowedLink(x.link)||typeof x.image!=="string"||!allowedImage(x.image)||typeof x.published!=="boolean")return err("Check content fields. Use demo text, official school links, and the listed school media only.");
    const entry:Entry={id,kind:x.kind,title:x.title.trim(),body:x.body,date:x.date,link:x.link,image:x.image,published:x.published};
    await store().setJSON(contentKey(id),entry);await log(email,"Saved "+entry.kind+": "+entry.title);
    return json({ok:true,id});
  }
  if(b.action==="staff"||b.action==="revoke"){
    if(role!=="superadmin")return err("Only the principal can manage staff access.",403);
    if(!alias(b.email)||b.email===PRINCIPAL)return err("Use a fictional address ending @pragati-demo.invalid.");
    const prev=await get(accountKey(b.email)) as Account|null;
    if(b.action==="revoke"){
      if(!prev)return err("Account not found",404);
      await store().setJSON(accountKey(b.email),{...prev,enabled:false});await log(email,"Revoked "+b.email);return json({ok:true});
    }
    if(!roles.includes(b.role)||b.role==="superadmin")return err("Choose a department.");
    const password=(!prev||!prev.enabled||b.reset===true)?randomBytes(20).toString("hex"):null;
    await store().setJSON(accountKey(b.email),{email:b.email,role:b.role,hash:password?hash(password):prev!.hash,enabled:true});
    await log(email,"Assigned "+b.role+" to "+b.email);return json({ok:true,password});
  }
  return err("This action is not available in the public proposal demo.",403);
 }catch(e){console.error("school API:",e instanceof Error?e.message:"unknown");return err("Demo storage unavailable. Please retry.",503)}
}
export const config={path:"/api/school"};
