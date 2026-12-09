# SPS-PVT-LTD

## Enquiry delivery

Both the Contact form and product enquiry form use `/api/enquiries` to email **info@shitalprathikshasciences.in** through Resend. The server also prepares a WhatsApp click-to-chat URL addressed to **+91 7416163582**, containing the full enquiry and product details. The visitor must tap **Send** inside WhatsApp; opening the draft never counts as WhatsApp delivery.

There is no database, admin portal, or enquiry file storage. WhatsApp does not require API credentials, an approved template, or a paid messaging integration.

Email notifications use a responsive, table-based HTML layout in the company's green and gold colours, with an inline CID logo, grouped contact details, an optional product quotation section, and a reply action. Every user-supplied value is escaped. The original plain-text message remains available as a fallback. Vercel includes the logo asset in the function bundle via `includeFiles`.

### Configure email

Copy `.env.example` to `.env` locally, or add the values in Vercel Project Settings > Environment Variables. Keep credentials server-side; never prefix API keys with `VITE_`.

- `RESEND_API_KEY`: a Resend sending key.
- `ENQUIRY_FROM_EMAIL`: a sender on your verified domain, such as `Shital Prathiksha Sciences <website@shitalprathikshasciences.in>`. Visitor email is used as Reply-To.
- `ENQUIRY_ALLOWED_ORIGIN`: the production website origin, including `https://`.
- `TRUST_PROXY`: enable only behind a proxy that overwrites X-Forwarded-For. The endpoint's in-memory rate limit is per instance; use Vercel's firewall/rate limiting for production traffic.

### Test before contacting the client

Set `ENQUIRY_TEST_MODE=true`, `ENQUIRY_TEST_EMAIL` to your own email, and `ENQUIRY_TEST_WHATSAPP` to your own international phone number (`+91...`). Both test destinations must be valid; incomplete settings never fall back to the client's destinations. Test email subjects start with `[TEST]`.

For an unverified Resend trial account, use `SPS Website Test <onboarding@resend.dev>` as the sender and the account owner's email as the test recipient. Disable test mode and restore the verified production sender before accepting real enquiries.

### Visitor flow

Submitting builds and opens the actual WhatsApp draft immediately, before requesting email delivery. It does not depend on the API being available and never waits in a blank tab. The confirmation screen always includes an **Open WhatsApp draft** link if popups are blocked. The visitor reviews the message and taps **Send** in WhatsApp. The recipient number is shown beside the submit button.

If email fails, is not configured, or the API is unavailable, the WhatsApp draft and its fallback link remain available; the screen states that email was not sent or could not be confirmed. Provider acceptance confirms email submission, not final inbox delivery. The website cannot confirm whether the visitor sent the WhatsApp message. There is no retry queue or delivery history; retrying after an uncertain network failure can produce duplicate emails.

Vite exposes only the public WhatsApp recipient number selected by the same `ENQUIRY_TEST_*` settings used on the server. No email API key enters the browser bundle. Changing recipient settings requires a Vercel redeployment so the browser and function use the same configuration.

### Run and deploy

Use Node 22 or newer. Run `npm run dev:api` and `npm run dev` in separate terminals. Vite proxies `/api` to the local backend on port 3001.

Run `npm run test:enquiries` for API, form-receipt and WhatsApp-draft tests. Provider requests and browser windows are mocked in this suite. `scripts/test-live-email.mjs` is an explicit single-email test that reads its configuration from stdin; do not use a real API key in a command argument or tracked file.

Vercel uses `vercel.json`: Vite build (`npm run build`), output `dist`, and `api/enquiries.js` with `server/enquiries.mjs`. Add the email environment variables to Vercel and redeploy. A static-only deployment cannot send email. The standalone development API binds to localhost and is intended to sit behind a same-origin proxy.

Documentation: [Resend Send Email](https://resend.com/docs/api-reference/emails/send-email), [Vercel Node functions](https://vercel.com/docs/functions/runtimes/node-js).
