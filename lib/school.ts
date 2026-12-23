export const OFFICIAL = "https://www.pragatipublicschool.in";
export const PORTAL = "https://pps.campussoft.in";
export const REGISTER = PORTAL + "/Registration/SelectSchool";
export const ADMISSION_PDF = OFFICIAL + "/couch/uploads/file/admission-criteria-banner-2027-pps.pdf";
export const roles = ["superadmin","reception","fees","academics","admissions","compliance","media"] as const;
export type Role = typeof roles[number];
export const permissions: Record<Role,string[]> = {
 superadmin:["news","event","gallery","circular","fee","disclosure","results","admissions"],
 reception:["news","event","gallery","circular"], fees:["fee"], academics:["results","circular"],
 admissions:["admissions"], compliance:["disclosure"], media:["gallery","event"]
};
export const roleLabels: Record<Role,string> = {superadmin:"School administrator",reception:"Reception",fees:"Fees department",academics:"Academics",admissions:"Admissions",compliance:"Compliance",media:"Media & events"};
export const kindLabels:Record<string,string>={news:"News",event:"Event",gallery:"Gallery",circular:"Circular",fee:"Fee notice",disclosure:"Disclosure",results:"Results",admissions:"Admission notice"};
export type Content = {id:string;kind:string;title:string;body:string;date:string;link:string;image:string;published:boolean};
const c=(id:string,kind:string,title:string,body:string,date="",link="",image=""):Content=>({id,kind,title,body,date,link,image,published:true});
export const sourceAssets: Record<string,string> = {
 "logo.png":OFFICIAL+"/images/logo.png","campus.jpg":OFFICIAL+"/images/IMG_5355.jpg","learning.jpg":OFFICIAL+"/couch/uploads/image/img_0370.JPG",
 "annual-day.jpg":OFFICIAL+"/couch/uploads/image/gallery/82-20kb.jpg","annual-stage.jpg":OFFICIAL+"/couch/uploads/image/gallery/76-20kb.jpg","annual-celebration.jpg":OFFICIAL+"/couch/uploads/image/gallery/70-20kb.jpg",
 "science.jpg":OFFICIAL+"/couch/uploads/image/gallery/img_9255.jpeg","earth.jpg":OFFICIAL+"/couch/uploads/image/gallery/12.JPG","investiture.jpg":OFFICIAL+"/couch/uploads/image/gallery/47.JPG","career.jpg":OFFICIAL+"/couch/uploads/image/gallery/557968821_1332851205294487_2363372948279723584_n.jpg","race.jpg":OFFICIAL+"/couch/uploads/image/gallery/img_8995.JPG","sports.jpg":OFFICIAL+"/couch/uploads/image/gallery/img_8973.jpg"
};
export const initialContent:Content[]=[
 c("admission-27","admissions","Entry-level registration 2027–28","Pre-primary entry-level registration and admission criteria are available through the school’s official portal.","",ADMISSION_PDF),
 c("digital-award","news","Excellence in Digital Learning","Pragati received the Edu India Award 2026 for Excellence in Digital Learning at India’s Leading Education Expo.","2026-12-09",OFFICIAL),
 c("happy-school","news","Recognised among North India’s best schools","Recognised in the High Happiness Quotient Schools category at the North Educators’ Summit & Awards 2026.","2026-09-10",OFFICIAL),
 c("taekwondo","news","35 medals at the Victory Cup","The school secured first runner-up overall at the 2026 Victory Cup Open National Taekwondo Championship.","2026-11-02",OFFICIAL),
 c("science-news","news","Second position at zonal science exhibition","Young innovators brought pride to the school at the 2026 zonal science exhibition.","",OFFICIAL),
 c("datesheet","circular","PA-III date sheet","Classes III–IX and XI, session 2026–27.","",OFFICIAL+"/couch/uploads/file/datesheet_pa_3_session_2026-27.jpg"),
 c("preboard","circular","Pre-board II date sheet","Examination schedule for session 2026–27.","",OFFICIAL+"/couch/uploads/file/pre-board-2-datesheet-2026-27.jpeg"),
 c("fee-committee","fee","School Level Fee Regulation Committee","Read the school’s official fee regulation committee information.", "",OFFICIAL+"/slfrc.php"),
 c("recognition","event","Recognition Day","Celebrating student achievements and talents.","2026-12-19",OFFICIAL),
 c("carnival","event","Winter Carnival","School community celebration.","2026-12-07",OFFICIAL),
 c("annual","event","Silver Jubilee Annual Day","Celebrating 25 years of learning and growth.","2026-10-24",OFFICIAL+"/gallery.php?f=55"),
 c("gallery-annual","gallery","Silver Jubilee Annual Day","Performing arts and celebration.","2026-10-24",OFFICIAL+"/gallery.php?f=55","/media/annual-day.jpg"),
 c("gallery-science","gallery","Science Exhibition","Ideas and innovation in action.","",OFFICIAL+"/gallery.php?f=39","/media/science.jpg"),
 c("gallery-sport","gallery","Sports & fitness","Celebrating teamwork and sporting spirit.","",OFFICIAL+"/gallery.php?f=33","/media/sports.jpg"),
 c("gallery-earth","gallery","Earth Day","Learning to care for our environment.","2026-04-22",OFFICIAL+"/gallery.php?f=46","/media/earth.jpg"),
 c("gallery-invest","gallery","Investiture Ceremony","Building confidence and leadership.","",OFFICIAL+"/gallery.php?f=49","/media/investiture.jpg"),
 c("gallery-career","gallery","Career Fair","Exploring possibilities for senior students.","",OFFICIAL+"/gallery.php?f=29","/media/career.jpg"),
 c("disclosure","disclosure","Mandatory Public Disclosure (Appendix IX)","Official CBSE disclosures including school information, certificates, infrastructure and staff information.","",OFFICIAL+"/mpd.php"),
 c("saras","disclosure","CBSE SARAS affiliation","Senior secondary affiliation 2730415; school code 25277.","","https://saras.cbse.gov.in/SARAS/AffiliatedList/AfflicationDetails/2730415"),
 c("saras-doc","disclosure","Mandatory disclosure document","School-published CBSE disclosure PDF.","",OFFICIAL+"/couch/uploads/file/mandatory-disclosure-details-_-saras-5-0.pdf"),
 c("class-x","results","Class X board results","View the school’s published Class X examination achievements.","",OFFICIAL+"/x.php"),
 c("class-xii","results","Class XII board results","View the school’s published Class XII examination achievements.","",OFFICIAL+"/xii.php"),
 c("hall-fame","results","Hall of Fame","Celebrate the school’s student achievements.","",OFFICIAL+"/hof.php"),
];
export const formatDate=(d:string)=>d?new Date(d+"T12:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"";
export const canEdit=(role:Role,kind:string)=>permissions[role]?.includes(kind);
export const isInbox=(role:Role)=>["superadmin","admissions","reception"].includes(role);
