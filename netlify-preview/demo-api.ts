import { initialContent, roles, canEdit, type Content, type Role } from "./lib/school";
const storageKey="pragati-private-preview-v1";
const owner="owner@example.invalid";
type State={entries:Content[];inbox:Array<Record<string,string>>;staff:{email:string;role:Role}[];audit:Array<{actor:string;action:string;created_at:string}>};
const initial=():State=>({entries:structuredClone(initialContent),inbox:[],staff:[{email:owner,role:"superadmin"}],audit:[]});
function state():State{try{const value=localStorage.getItem(storageKey);return value?JSON.parse(value):initial()}catch{return initial()}}
function persist(s:State){localStorage.setItem(storageKey,JSON.stringify(s))}
const out=(v:unknown,status=200)=>Promise.resolve(new Response(JSON.stringify(v),{status,headers:{"Content-Type":"application/json"}}));
export async function demoFetch(input:RequestInfo|URL,init?:RequestInit):Promise<Response>{
 const url=new URL(typeof input==="string"?input:input instanceof URL?input.href:input.url,location.origin);
 if(url.origin!==location.origin||url.pathname!=="/api/school") return window.fetch(input,init);
 const s=state(),method=init?.method||"GET";
 if(method==="GET"){
  if(url.searchParams.get("admin")==="1")return out({role:"superadmin",email:owner,...s});
  return out({entries:s.entries.filter(x=>x.published)});
 }
 if(method!=="POST")return out({error:"Unsupported method"},405);
 if(url.searchParams.get("upload")==="1")return out({error:"Uploads are disabled in this browser-only demonstration. Live storage must be configured."},403);
 let b:any;try{b=JSON.parse(String(init?.body||"{}"))}catch{return out({error:"Invalid request"},400)}
 const now=new Date().toISOString(), ref=crypto.randomUUID();
 const log=(action:string)=>s.audit.unshift({actor:owner,action,created_at:now});
 switch(b.action){
 case "enquire":
  // Never retain names, emails, phone numbers or free-form text entered by a visitor.
  if(!b.consent||b.website)return out({error:"Confirm demo consent."},400);
  s.inbox.unshift({id:ref,name:"Fictional Demo Parent",email:"demo@example.invalid",phone:"0000000000",grade:String(b.grade||"").slice(0,30),message:"Sample enquiry; contact details discarded.",type:b.type==="contact"?"contact":"admission",status:"New",created_at:now,email_state:"Not sent"});
  log("Created fictional enquiry");break;
 case "save": {
  const e=b.entry as Content;if(!e?.title||!canEdit("superadmin",e.kind))return out({error:"Invalid item"},400);
  if(e.link&&!/^https:\/\//.test(e.link)&&!e.link.startsWith("/media/"))return out({error:"Use a valid HTTPS link"},400);
  if(e.image&&!/^https:\/\//.test(e.image)&&!e.image.startsWith("/media/"))return out({error:"Use a valid HTTPS image URL"},400);
  const n={...e,id:e.id||ref};s.entries=s.entries.filter(x=>x.id!==n.id).concat(n);log("Saved sample "+n.kind);break;
 }
 case "status": if(!["New","In review","Contacted","Closed"].includes(b.status))return out({error:"Invalid status"},400);s.inbox=s.inbox.map(x=>x.id===b.id?{...x,status:b.status}:x);log("Updated sample enquiry");break;
 case "deleteEnquiry":s.inbox=s.inbox.filter(x=>x.id!==b.id);log("Deleted sample enquiry");break;
 case "staff":
  if(!roles.includes(b.role)||b.role==="superadmin"||typeof b.email!=="string"||!b.email.endsWith(".invalid"))return out({error:"For this demo, use fictional addresses ending in .invalid (e.g. reception@example.invalid)."},400);
  s.staff=s.staff.filter(x=>x.email!==b.email).concat({email:b.email,role:b.role});log("Assigned fictional department");break;
 case "revoke":s.staff=s.staff.filter(x=>x.email!==b.email||x.role==="superadmin");log("Revoked fictional department");break;
 default:return out({error:"Unsupported demo action"},400);
 }
 try{persist(s)}catch{return out({error:"Browser storage unavailable"},503)}
 return out({ok:true,reference:ref.slice(0,8).toUpperCase()});
}
