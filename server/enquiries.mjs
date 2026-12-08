import { randomUUID } from 'node:crypto';

export const ENQUIRY_EMAIL = 'info@shitalprathikshasciences.in';
export const ENQUIRY_WHATSAPP = '917416163582';
const MAX_BYTES = 20000;

class RequestError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function text(input, key, limit, required = true, multiline = false) {
  const value = input?.[key];
  if (value === undefined && !required) return '';
  if (typeof value !== 'string' || value.length > limit || (required && !value.trim())
    || (!multiline && /[\r\n\u0000]/.test(value))) {
    throw new RequestError(400, `Please check the ${key} field.`);
  }
  return value.trim();
}

export function validateEnquiry(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new RequestError(400, 'Invalid enquiry.');
  if (input.website) throw new RequestError(400, 'Invalid enquiry.');
  if (!['contact', 'product'].includes(input.source)) throw new RequestError(400, 'Invalid enquiry source.');
  const enquiry = {
    source: input.source,
    name: text(input, 'name', 120), company: text(input, 'company', 160),
    email: text(input, 'email', 254), phone: text(input, 'phone', 40, input.source === 'contact'),
    enquiryType: text(input, 'enquiryType', 120), message: text(input, 'message', 4000, input.source === 'contact', true),
    quantity: text(input, 'quantity', 100, false),
  };
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(enquiry.email)) throw new RequestError(400, 'Please enter a valid email address.');
  if (enquiry.phone && !/^\+?[0-9 ()\-.]{6,40}$/.test(enquiry.phone)) throw new RequestError(400, 'Please enter a valid phone number.');
  if (enquiry.source === 'product') {
    enquiry.product = {
      code: text(input.product, 'code', 40), name: text(input.product, 'name', 500), cas: text(input.product, 'cas', 80),
    };
  }
  return enquiry;
}

function emailText(enquiry, reference) {
  return [
    `New ${enquiry.source === 'product' ? 'product' : 'contact'} enquiry`, `Reference: ${reference}`,
    `Name: ${enquiry.name}`, `Company: ${enquiry.company}`, `Email: ${enquiry.email}`,
    `Phone: ${enquiry.phone || 'Not provided'}`, `Enquiry: ${enquiry.enquiryType}`,
    ...(enquiry.product ? [`Product code: ${enquiry.product.code}`, `Product: ${enquiry.product.name}`, `CAS: ${enquiry.product.cas}`] : []),
    `Quantity: ${enquiry.quantity || 'Not specified'}`, '', 'Message:', enquiry.message || 'Not provided',
  ].join('\n');
}

function whatsappParameters(enquiry, reference) {
  const short = (value, limit) => {
    const flat = value.replace(/\s+/g, ' ').trim();
    return flat.length > limit ? `${flat.slice(0, limit - 3)}...` : flat;
  };
  return [
    reference, short(enquiry.name, 60), short(enquiry.company, 60), short(enquiry.email, 100),
    short(enquiry.phone || 'Not provided', 32), short(enquiry.enquiryType, 60),
    short(enquiry.product?.code || 'General enquiry', 32), short(enquiry.quantity || 'Not specified', 40),
    short(enquiry.message || 'See email for product enquiry details.', 300),
  ].map(value => ({ type: 'text', text: value }));
}

async function sendEmail(enquiry, reference, env, fetchImpl) {
  if (!env.RESEND_API_KEY || !env.ENQUIRY_FROM_EMAIL) throw new Error('email_not_configured');
  const response = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `enquiry-${reference}` },
    body: JSON.stringify({
      from: env.ENQUIRY_FROM_EMAIL, to: [ENQUIRY_EMAIL], reply_to: enquiry.email,
      subject: `Website enquiry: ${enquiry.product?.code || enquiry.enquiryType}`,
      text: emailText(enquiry, reference),
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error('email_provider_rejected');
  const result = await response.json();
  if (typeof result.id !== 'string' || !result.id) throw new Error('email_receipt_missing');
}

async function sendWhatsApp(enquiry, reference, env, fetchImpl) {
  if (!env.WHATSAPP_ACCESS_TOKEN || !/^\d+$/.test(env.WHATSAPP_PHONE_NUMBER_ID || '')
    || !/^v\d+\.\d+$/.test(env.WHATSAPP_GRAPH_VERSION || '') || !env.WHATSAPP_TEMPLATE_NAME) {
    throw new Error('whatsapp_not_configured');
  }
  const response = await fetchImpl(`https://graph.facebook.com/${env.WHATSAPP_GRAPH_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp', to: ENQUIRY_WHATSAPP, type: 'template',
      template: {
        name: env.WHATSAPP_TEMPLATE_NAME, language: { code: env.WHATSAPP_TEMPLATE_LANGUAGE || 'en' },
        components: [{ type: 'body', parameters: whatsappParameters(enquiry, reference) }],
      },
    }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error('whatsapp_provider_rejected');
  const result = await response.json();
  if (typeof result.messages?.[0]?.id !== 'string' || !result.messages[0].id) throw new Error('whatsapp_receipt_missing');
}

async function readBody(request) {
  if (request.body !== undefined) {
    const raw = typeof request.body === 'string' ? request.body : Buffer.isBuffer(request.body)
      ? request.body.toString('utf8') : JSON.stringify(request.body);
    if (Buffer.byteLength(raw) > MAX_BYTES) throw new RequestError(413, 'Enquiry is too large.');
    try { return JSON.parse(raw); } catch { throw new RequestError(400, 'Invalid enquiry.'); }
  }
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new RequestError(413, 'Enquiry is too large.');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new RequestError(400, 'Invalid enquiry.'); }
}

export function createEnquiryHandler({ env = process.env, fetchImpl = fetch, now = Date.now } = {}) {
  // Short-lived abuse counters only; enquiry content is never stored.
  const limits = new Map();
  return async (request, response) => {
    const reply = (status, body) => {
      response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      response.end(JSON.stringify(body));
    };
    try {
      if (request.method !== 'POST') { response.setHeader('Allow', 'POST'); throw new RequestError(405, 'Use POST to submit an enquiry.'); }
      if (!/^application\/json(?:;|$)/i.test(request.headers['content-type'] || '')) throw new RequestError(415, 'Send the enquiry as JSON.');
      if (request.headers.origin) {
        let allowed;
        try {
          allowed = env.ENQUIRY_ALLOWED_ORIGIN
            ? new URL(request.headers.origin).origin === new URL(env.ENQUIRY_ALLOWED_ORIGIN).origin
            : new URL(request.headers.origin).host === request.headers.host;
        } catch { allowed = false; }
        if (!allowed) throw new RequestError(403, 'Please submit your enquiry from our website.');
      }
      const ip = env.TRUST_PROXY === 'true' ? String(request.headers['x-forwarded-for'] || request.socket?.remoteAddress).split(',')[0].trim() : request.socket?.remoteAddress || 'unknown';
      const time = now();
      for (const [key, value] of limits) if (value.until <= time) limits.delete(key);
      const limit = limits.get(ip) || { count: 0, until: time + 15 * 60 * 1000 };
      if (++limit.count > 10 || (!limits.has(ip) && limits.size >= 2000)) throw new RequestError(429, 'Too many enquiries. Please try again later.');
      limits.set(ip, limit);
      const enquiry = validateEnquiry(await readBody(request));
      const enquiryId = randomUUID();
      const [email, whatsapp] = await Promise.allSettled([
        sendEmail(enquiry, enquiryId, env, fetchImpl), sendWhatsApp(enquiry, enquiryId, env, fetchImpl),
      ]);
      const delivery = { email: email.status === 'fulfilled' ? 'sent' : 'failed', whatsapp: whatsapp.status === 'fulfilled' ? 'sent' : 'failed' };
      if (delivery.email === 'failed' && delivery.whatsapp === 'failed') {
        return reply(503, { success: false, error: 'We could not send your enquiry. Please contact us by phone or email.' });
      }
      reply(delivery.email === 'sent' && delivery.whatsapp === 'sent' ? 201 : 202, { success: true, enquiryId, delivery });
    } catch (error) {
      reply(error instanceof RequestError ? error.status : 500, { success: false, error: error instanceof RequestError ? error.message : 'We could not send your enquiry. Please try again.' });
    }
  };
}
