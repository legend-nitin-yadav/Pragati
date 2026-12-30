# Pragati Public School — redesign proposal

Independent, private demonstration for Pragati Public School, Sector 13, Dwarka. Not an official school website. School name, factual details, brand artwork and official photography originate from https://www.pragatipublicschool.in/; obtain school and photographer approval before public release or republishing. This public source repository intentionally omits copied photographic assets, secrets, account information and database records.

## What is implemented
- Responsive English public information site with verified school information, admissions links, news and circulars, calendar, gallery, disclosures, board results, CampusCare links, search and installable PWA metadata.
- No-code staff administration with reception, fees, academics, admissions, compliance and media scopes. Staff identity and department permissions are verified for each server write. Superadmin can assign access, preview department UI and audit actions. The sample content is editable; unpublishing removes it from public listings.
- D1 persistence for drafts, published content, enquiries, staff permissions and audit history. R2 storage for approved public JPEG/PNG/WebP/PDF assets. Private student records remain in CampusCare.
- Demonstration admission/contact enquiry capture with validation, consent, basic rate limiting, inbox and status workflow. Optional email notification through Resend only after a verified sender and authorised recipient are configured; no live school email is sent by default.
- A deterministic school FAQ assistant grounded in official links, no paid AI usage. Generative AI is not activated.

## Architecture and security
React + TypeScript (Vinext), Cloudflare Workers, D1 and R2, plus ChatGPT Sites' hosted authentication. Authentication and site access are platform-managed; an authorised gateway must strip client-supplied identity headers and inject verified identity. **Do not expose this app directly to the public Internet without that trusted authentication layer.** A production deployment outside Sites needs its own secure identity-provider integration, CSRF/rate limit review, access policies and backups. The working proposal is owner-private. The PWA caches only non-sensitive static assets.

Environment secrets (configure in the hosting dashboard; never commit):
- ADMIN_SETUP_CODE: randomized one-time initialisation code; the first authorised user who enters the code becomes superadmin, and subsequent setup is refused.
- RESEND_API_KEY, ENQUIRY_EMAIL_FROM, ENQUIRY_EMAIL_TO: optional; email stays unconfigured until all are present and the school authorises delivery.

Configure bindings DB (D1) and BUCKET (R2); apply the SQL under drizzle before running. Use an authenticated private Sites deployment to test the full workflow. The public code does not contain the deployment project identity or school images. Remote public asset URLs are fallbacks; replace with the school's approved local assets for production. Do not submit real personal data during the demonstration.

## Workflow
Sign in at /admin, enter the private activation code once, edit or add a content item, choose draft/published, and save. Superadmin can assign existing approved sign-in accounts to departments; the owner must also grant the corresponding Site access. For the enquiry workflow use fictional details only, then review in the admin inbox. View report cards and communicate with teachers through the existing CampusCare portal.

## Sources
- School site: https://www.pragatipublicschool.in/
- Mandatory disclosure: https://www.pragatipublicschool.in/mpd.php
- CBSE SARAS: https://saras.cbse.gov.in/SARAS/AffiliatedList/AfflicationDetails/2730415
- Official registration and existing parent/student portal: https://pps.campussoft.in/

## Local source setup

Node 22.13+ is required. Run npm install, npm run typecheck and npm run build. For hosted use, configure the actual D1/R2 resource IDs, apply migrations and wire the trusted identity gateway as described above. Local UI preview: npm run dev. The placeholder DB ID is only for local development. Do not fake authenticated identity headers in production.

## Interactive school entrance
The homepage includes a first-visit-per-tab cinematic Earth-to-Delhi arrival, followed by an original illustrative 3D gate overlay on the official campus photo. Visitors may knock to enter, skip the intro, or replay it from the footer. Reduced-motion users go directly to the gate. The satellite shot is an archival, regional view, not an exact live aerial view of the school.

Satellite imagery: NASA Earth Observatory (Blue Marble eastern hemisphere, https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/) and NASA/GSFC/METI/ERSDAC/JAROS, U.S./Japan ASTER Science Team (Delhi PIA10621, https://science.nasa.gov/photojournal/delhi-india/). The knock sound is generated locally using Web Audio; no external media playback is required.

For self-hosting, copy the NASA images into `public/media/entrance/earth.jpg` and `public/media/entrance/delhi.jpg` using the credited sources; the app also falls back to the original NASA image URLs.

## Netlify private review build
The separate `netlify-preview` Vite build preserves the existing React frontend, entrance animation and admin interface without the incompatible Cloudflare Worker build. It is a password-gated, browser-only demo with fictional enquiries and local sample content changes (not a production school database). It deliberately does not trust spoofable ChatGPT headers, accept real personal data, send notifications, upload files, or provision staff accounts. The edge gate checks a committed SHA-256 verifier of a randomly generated high-entropy review password (the password itself is not committed). To rotate, set a new high-entropy `PRAGATI_REVIEW_PASSWORD` in Netlify's environment, or replace the verifier and redeploy. The review username is `review`. Do not remove the gate without school/photographer approval and a production backend with verified identity, persistent data storage and security review. Original Cloudflare/Sites source remains unchanged.

### Public proposal and principal demo (Netlify)
The visitor-facing Netlify proposal no longer requests a viewing password. School-owned photos and crest are replaced by original illustrative artwork; it is not the official school site. Use the original school website for real enquiries. The /admin page has its own fictional principal login and department accounts. Server-side role checks restrict each content category, and approved demo text updates are stored in Netlify Blobs as content documents; the principal controls the separate demo access configuration. The principal can generate/reset fictional department passwords, change roles and revoke access. Only high-entropy generated credentials are accepted and only their SHA-256 verifiers are stored. Sign-in credentials are retained in the page's memory only, not local storage. There is no production school identity system, real student data, file uploading, or notification delivery. This is a proposal environment, not a production school MIS.
