import type {Metadata} from "next";
import "./globals.css";
export const metadata:Metadata={title:"Pragati Public School | Dwarka — Redesign Proposal",description:"Explore Pragati Public School, academics, school life, admissions, news, and public disclosure. Independent redesign proposal.",manifest:"/manifest.webmanifest",robots:{index:false,follow:false},icons:{icon:"/icon.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
