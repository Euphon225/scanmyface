# ScanMyFace FC27 waitlist

## Run and check

Node 22 or newer. `npm ci`, `npm run dev`. Production on Azure/Node: `npm start`.
`npm run build` creates a strict public allow-list in `public-site/`. `npm test` validates consent, persistence failures, deduplication, validation and HTTP exposure.

## Vercel

Keep the existing ScanMyFace project and repository. Framework preset: Other; root: repository root. The tracked vercel.json supplies the build command and output. Preview this branch before merging to main. Do not create a second Vercel project or change DNS before checking the existing domain mapping.

Required environment variables for **both Preview and Production**:

- `MONGODB_URI`: existing MongoDB connection string, via encrypted environment settings only. Never commit or paste it into a chat.
- `MONGODB_DB`: optional; defaults to `scanmyface`.

The MongoDB account needs access to the `waitlist` collection and permission to create a unique email index and an expiry TTL index. The runtime must be able to connect to the database. No Stripe key is needed. Without storage, the endpoint returns 503 and the UI honestly reports a failed registration.

Enable Web Analytics in the Vercel project dashboard. The build detects `VERCEL=1` and loads the standard `/_vercel/insights/script.js` on every public page. Verify pageview delivery in the deployed browser network panel. The integration does not claim that dashboard activation has already occurred. Keep any Hobby/Pro commercial-use requirements in mind when enabling the commercial service.

## Simple Analytics

The existing script is loaded once on each public page, only on `scanmyface.tech` and `www.scanmyface.tech`. Local and preview visits do not pollute production Simple Analytics. No email or user-entered field is ever sent to analytics by our code. Events:

- `waitlist_cta_nav`, `waitlist_cta_hero`, `waitlist_cta_project`
- `waitlist_view`, `waitlist_start`, `waitlist_submit`, `waitlist_success`, `waitlist_error`
- `faq_open`, `contact_click`, `language_switch`
- `demo_phase`, `demo_toggle`

Use Simple Analytics goals for `waitlist_success`; compare with `waitlist_submit` and `waitlist_error`. Events carry only the language. Vercel is used for pageviews; custom events stay in Simple Analytics, so they do not depend on a Vercel paid custom-events tier. Preview deployments use Vercel's environment separation.

## Waitlist operations

Subscriptions live in MongoDB collection `waitlist`. Unique email, optional platform, language, consent version/time, expiry after 365 days. Duplicate submissions return the same generic success without revealing membership or changing existing records. No photographs or IPs are stored. The form is same-origin and includes a honeypot; this is not a full anti-abuse service. Add provider-level rate limiting if public abuse appears.

There is no automatic email sending, welcome message or unsubscribe token service in this release. To notify subscribers, export/use this collection through the database's authenticated admin tools and connect an email provider with an unsubscribe mechanism before sending. Honor deletion/withdrawal requests at support@scanmyface.tech promptly. Test a real controlled subscription in the **preview database** before production.

## Legacy withdrawal

`/app` and `/app/*` redirect to `/#waitlist` on Vercel and Express. The previous app remains in Git history/source for recovery but is excluded from public output and Vercel uploads; no model, old page, calibration data or source databases are publicly served. The server no longer exposes checkout or face-matching endpoints. Old checkout function files are removed. The Azure workflow still deploys on main: merging affects Azure too. No production deployment or DNS change is required to review this branch.
