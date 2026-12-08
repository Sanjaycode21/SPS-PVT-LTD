# SPS-PVT-LTD

## Enquiry delivery

The Contact form and product enquiry form POST to `/api/enquiries`. The server sends a full email to **info@shitalprathikshasciences.in** using Resend and a WhatsApp notification to **+91 7416163582** using Meta's WhatsApp Cloud API. There is no database, admin portal, or enquiry file storage.

### Configure delivery

Copy `.env.example` to `.env` locally, or set its values in your hosting platform's server environment. Keep all credentials server-side; never use `VITE_` variables for API keys.

- `RESEND_API_KEY`: a sending API key from Resend. Verify `shitalprathikshasciences.in` in Resend and set `ENQUIRY_FROM_EMAIL` to a sender on that verified domain. Visitor email addresses are used as Reply-To, never From.
- `WHATSAPP_ACCESS_TOKEN`: a WhatsApp Cloud API token with permission to send messages.
- `WHATSAPP_PHONE_NUMBER_ID`: the registered **sender's** phone-number ID. The sender must be able to message the recipient, +91 7416163582; do not configure that same number as both sender and recipient.
- `WHATSAPP_GRAPH_VERSION`: a supported Graph API version for the configured Meta app.
- `WHATSAPP_TEMPLATE_NAME` and `WHATSAPP_TEMPLATE_LANGUAGE`: the approved notification template and its exact language code. Ensure the recipient has opted in to these enquiry alerts.
- `ENQUIRY_ALLOWED_ORIGIN`: the production website origin, including `https://`.
- `TRUST_PROXY`: enable only if the hosting proxy overwrites X-Forwarded-For. The endpoint has an in-memory per-IP limit; this is per function instance, not a distributed limit. Use the host's firewall/rate limiting for public production traffic.

Create an approved WhatsApp body template with these **nine positional variables**, in order:

```text
New SPS website enquiry. Reference: {{1}}
Name: {{2}}
Company: {{3}}
Email: {{4}}
Phone: {{5}}
Enquiry: {{6}}
Product code: {{7}}
Quantity: {{8}}
Message: {{9}}
Full details are in the enquiry email.
```

WhatsApp fields are shortened to fit notification limits. The email includes the complete message and, for product enquiries, the product name, code, CAS number, and quantity.

### Run and deploy

Use Node 22 or newer. Run `npm run dev:api` in one terminal and `npm run dev` in another. Vite proxies `/api` to the local API on port 3001. Run delivery tests with `npm run test:enquiries` (all provider calls are mocked).

Vercel is configured in `vercel.json`: Vite build (`npm run build`), output `dist`, and a 30-second function limit. Deploy the repository with `api/enquiries.js` and `server/enquiries.mjs` included. In Vercel Project Settings → Environment Variables, add the values from `.env.example` for the Production environment (and Preview if needed), then redeploy. The `/api/enquiries` function serves both forms. Set `ENQUIRY_ALLOWED_ORIGIN` to the deployed website's origin. Set `TRUST_PROXY=true` only when requests reach this function through Vercel's trusted proxy. A static-only deployment cannot send notifications. The standalone development API binds to localhost and is intended to sit behind a same-origin proxy.

The server reports success only after at least one provider accepts the message and returns its message ID. If only one channel accepts, the form explicitly identifies the unavailable channel. If both fail or configuration is missing, the form retains the visitor's input and shows an error. Provider acceptance does not guarantee final inbox/handset delivery; no delivery-webhook history or automatic retry queue is stored. Submitting again after an uncertain network failure can send duplicate notifications.

Provider documentation: [Resend Send Email](https://resend.com/docs/api-reference/emails/send-email), [WhatsApp template messages](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/overview), [Vercel Node functions](https://vercel.com/docs/functions/runtimes/node-js).
