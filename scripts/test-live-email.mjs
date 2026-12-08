// Explicit, one-email live test. Read the API key from stdin, never command arguments or a file.
import { createServer } from 'node:http';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import { createEnquiryHandler } from '../server/enquiries.mjs';

console.log('Ready for test configuration on stdin.');
const input = createInterface({ input: process.stdin, terminal: false });
const [line] = await once(input, 'line');
input.close();
process.stdin.pause();
const config = JSON.parse(line);
if (typeof config.key !== 'string' || !config.key.startsWith('re_')
  || typeof config.email !== 'string' || typeof config.whatsapp !== 'string') {
  throw new Error('A test API key, recipient email and WhatsApp number are required.');
}

let emailId;
let providerStatus;
let providerError;
const env = {
  RESEND_API_KEY: config.key,
  ENQUIRY_FROM_EMAIL: 'SPS Website Test <onboarding@resend.dev>',
  ENQUIRY_TEST_MODE: 'true', ENQUIRY_TEST_EMAIL: config.email, ENQUIRY_TEST_WHATSAPP: config.whatsapp,
};
const handler = createEnquiryHandler({ env, fetchImpl: async (url, options) => {
  if (url !== 'https://api.resend.com/emails') throw new Error('Unexpected provider in email-only test.');
  const response = await fetch(url, options);
  const result = await response.clone().json().catch(() => ({}));
  providerStatus = response.status;
  emailId = response.ok ? result.id : undefined;
  providerError = !response.ok && /^[a-z_]{1,80}$/.test(result.name || '') ? result.name : undefined;
  return response;
} });
const server = createServer(handler);
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
try {
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/enquiries`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      source: 'contact', name: 'Sanjay - website delivery test', company: 'SPS website testing',
      email: config.email, phone: config.whatsapp, enquiryType: 'Email delivery test',
      message: 'This is an authorised test of the SPS website contact form backend. It is addressed only to Sanjay. No client notification was requested. A WhatsApp draft is prepared for manual sending. This email test does not open WhatsApp or send any WhatsApp message.',
    }),
    signal: AbortSignal.timeout(20000),
  });
  const receipt = await response.json();
  console.log(JSON.stringify({ httpStatus: response.status, success: receipt.success, delivery: receipt.delivery, emailId, providerStatus, providerError }));
  if (emailId) {
    // This read does not send another email. Some sending-only keys cannot retrieve status.
    for (let attempt = 0; attempt < 3; attempt++) {
      const statusResponse = await fetch(`https://api.resend.com/emails/${encodeURIComponent(emailId)}`, {
        headers: { Authorization: `Bearer ${config.key}` }, signal: AbortSignal.timeout(10000),
      });
      const status = await statusResponse.json().catch(() => ({}));
      console.log(JSON.stringify({ statusCheck: statusResponse.status, lastEvent: statusResponse.ok ? status.last_event : undefined }));
      if (!statusResponse.ok || ['delivered', 'bounced', 'failed', 'complained'].includes(status.last_event)) break;
      if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
} finally {
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
  config.key = '';
  env.RESEND_API_KEY = '';
}
