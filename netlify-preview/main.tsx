import React from "react";
import {createRoot} from "react-dom/client";
import SchoolHome from "./app/page";
import Admin from "./app/admin/page";
import "./app/globals.css";
const admin = location.pathname.startsWith("/admin");
createRoot(document.getElementById("root")!).render(<><div role="note" style={{position:"relative",zIndex:10,background:"#142f32",color:"white",padding:"9px 16px",font:"600 12px/1.4 Arial,sans-serif",textAlign:"center"}}>PRIVATE REDESIGN PROPOSAL · NOT THE OFFICIAL SCHOOL WEBSITE{admin ? " · BROWSER-ONLY ADMIN DEMO" : " · Demonstration only"}</div>{admin?<Admin/>:<SchoolHome/>}</>);
