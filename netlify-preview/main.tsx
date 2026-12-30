import React,{useState,useEffect} from "react";
import {createRoot} from "react-dom/client";
import SchoolHome from "./app/page";
import Admin from "./app/admin/page";
import {setCredentials,clearCredentials,staffFetch} from "./auth-api";
import "./app/globals.css";
function Staff(){
 const [signed,setSigned]=useState(false),[email,setEmail]=useState(""),[pw,setPw]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{const logout=()=>{setSigned(false);setPw("");setError("")};window.addEventListener("pragati:logout",logout);return()=>window.removeEventListener("pragati:logout",logout)},[]);
 if(signed)return <Admin/>;
 return <div className="admin-gate"><div className="gate-card"><a href="/" className="text-link">← Return to website</a><h2>Principal & department login</h2><p>Sign in to the independent school redesign demo. No real student or staff data.</p><form className="enquiry-form" onSubmit={async e=>{e.preventDefault();setBusy(true);setError("");try{setCredentials(email,pw);const r=await staffFetch("/api/school?admin=1");if(!r.ok)throw Error((await r.json()).error||"Sign in failed");setPw("");setSigned(true)}catch(e){clearCredentials();setError((e as Error).message)}finally{setBusy(false)}}}><label>Demo email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={pw} onChange={e=>setPw(e.target.value)}/></label>{error&&<p role="alert" className="error">{error}</p>}<button className="button primary" disabled={busy}>{busy?"Signing in…":"Sign in"}</button></form></div></div>
}
const admin=location.pathname.startsWith("/admin");
createRoot(document.getElementById("root")!).render(<><div role="note" style={{position:"sticky",top:0,zIndex:9999,background:"#142f32",color:"white",padding:"9px 16px",font:"600 12px/1.4 Arial,sans-serif",textAlign:"center"}}>INDEPENDENT REDESIGN PROPOSAL · NOT THE OFFICIAL SCHOOL WEBSITE{admin?" · AUTHORISED DEMO ACCESS":" · Illustrative images · Staff demo only"}</div>{admin?<Staff/>:<SchoolHome/>}</>);
