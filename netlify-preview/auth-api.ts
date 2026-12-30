let auth="";
export function setCredentials(email:string,password:string){auth="Basic "+btoa(email.toLowerCase().trim()+":"+password)}
export function clearCredentials(){auth=""}
export async function staffFetch(input:RequestInfo|URL,init?:RequestInit){
 const headers=new Headers(init?.headers);if(auth)headers.set("Authorization",auth);
 const res=await fetch(input,{...init,headers,cache:"no-store"});
 if(res.status===401){clearCredentials();window.dispatchEvent(new Event("pragati:logout"))}
 return res;
}
