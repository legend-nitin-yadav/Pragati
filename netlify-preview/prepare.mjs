import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
const root = new URL(".", import.meta.url);
const p = path => new URL(path, root);
rmSync(p("src"), { recursive: true, force: true });
rmSync(p("public"), { recursive: true, force: true });
mkdirSync(p("src/app/admin"), { recursive:true });
mkdirSync(p("src/lib"), { recursive:true });
for (const name of ["page.tsx","entrance.tsx","entrance.css","globals.css"]) cpSync(p("../app/"+name), p("src/app/"+name));
cpSync(p("../app/admin/page.tsx"),p("src/app/admin/page.tsx"));
cpSync(p("../lib/school.ts"),p("src/lib/school.ts"));
cpSync(p("../public"),p("public"),{recursive:true});
rmSync(p("public/sw.js"),{force:true});
for(const name of ["app/page.tsx","app/admin/page.tsx"]){
 const target=p("src/"+name);
 let s=readFileSync(target,"utf8");
 s=s.replace('"use client";','"use client";\nimport {demoFetch as fetch} from "'+(name.includes("/admin/")?"../../":"../")+'demo-api";');
 s=s.replace(/if\("serviceWorker" in navigator\)navigator\.serviceWorker\.register\("\/sw\.js"\)\.catch\(\(\)=>\{\}\);/g,"");
 s=s.replace("Private pitch demo. Please use fictional details only. This does not submit an official school admission.","Private pitch demo. Use invented details only. This sample stays in this browser and never sends a real school enquiry.");
 s=s.replace("I understand this is a demo and agree to store my fictional enquiry in the private demonstration inbox.","I understand this is a demo and my fictional entry stays in this browser.");
 s=s.replace("Individual student results and parent-teacher communication remain in CampusCare. Do not upload student report cards or private data to this website.","This is a browser-only admin demonstration. Use fictional records only. Nothing is sent to the school or stored on a live server.");
 s=s.replace("Actual permissions are enforced on the server when a staff member signs in.","This role preview is illustrative. Production staff login is not configured.");
 s=s.replace('href="/signout-with-chatgpt?return_to=%2F"','href="/"').replace("Sign out</a>","Return home</a>");
 s=s.replace("Assigned department</small>","Demo department</small>");
 writeFileSync(target,s);
}
cpSync(p("main.tsx"),p("src/main.tsx"));
cpSync(p("demo-api.ts"),p("src/demo-api.ts"));
