import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { createEnquiryHandler, ENQUIRY_EMAIL, ENQUIRY_WHATSAPP } from '../server/enquiries.mjs';

const env = {
  RESEND_API_KEY: 'test-email-secret', ENQUIRY_FROM_EMAIL: 'Website <website@example.com>',
};
const enquiry = {
  source: 'contact', name: 'Test Visitor', company: 'Example Company', email: 'visitor@example.com',
  phone: '+91 9000000000', enquiryType: 'Custom Synthesis', message: 'Please quote for our project.',
};

async function start(t, options = {}) {
  const calls = [];
  const fetchImpl = options.fetchImpl || (async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return Response.json(url.includes('resend.com') ? { id: 'email-1' } : { messages: [{ id: 'wamid.1' }] });
  });
  const server = createServer(createEnquiryHandler({ env: options.env || env, fetchImpl }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); }));
  const url = `http://127.0.0.1:${server.address().port}/api/enquiries`;
  const send = (body = enquiry, init = {}) => fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), ...init,
  });
  return { send, calls, url };
}

test('contact submission emails the client and prepares a manual WhatsApp draft', async t => {
  const { send, calls } = await start(t);
  const response = await send({ ...enquiry, to: 'attacker@example.com', whatsapp: '99999999' });
  assert.equal(response.status, 201);
  const receipt = await response.json();
  assert.equal(receipt.success, true);
  assert.deepEqual(receipt.delivery, { email: 'sent', whatsapp: 'manual' });
  const mail = calls.find(call => call.url.includes('resend.com'));
  assert.deepEqual(mail.body.to, [ENQUIRY_EMAIL]);
  assert.equal(mail.body.reply_to, enquiry.email);
  assert.ok(mail.body.text.includes(enquiry.message));
  assert.ok(mail.body.html.includes('A new enquiry has arrived.'));
  assert.ok(mail.body.html.includes('cid:sps-company-logo'));
  assert.equal(mail.body.attachments[0].content_id, 'sps-company-logo');
  assert.equal(mail.body.attachments[0].content_type, 'image/jpeg');
  assert.ok(Buffer.from(mail.body.attachments[0].content, 'base64').subarray(0, 2).equals(Buffer.from([0xff, 0xd8])));
  assert.ok(mail.init.headers['Idempotency-Key'].includes(receipt.enquiryId));
  const draft = new URL(receipt.whatsappUrl);
  assert.equal(draft.hostname, 'wa.me');
  assert.equal(draft.pathname, '/' + ENQUIRY_WHATSAPP);
  assert.ok(draft.searchParams.get('text').includes(enquiry.message));
  assert.equal(calls.length, 1); // Only email is sent automatically.
});

test('product notifications include product identifiers and the requested quantity', async t => {
  const { send, calls } = await start(t);
  const response = await send({ ...enquiry, source: 'product', quantity: '25 kg', product: { code: 'SPSN-0001', name: 'Test compound', cas: '318487-86-4' } });
  assert.equal(response.status, 201);
  const mail = calls.find(call => call.url.includes('resend.com')).body.text;
  for (const value of ['SPSN-0001', 'Test compound', '318487-86-4', '25 kg']) assert.ok(mail.includes(value));
  const html = calls.find(call => call.url.includes('resend.com')).body.html;
  for (const value of ['SPSN-0001', 'Test compound', '318487-86-4', '25 kg']) assert.ok(html.includes(value));
});

test('invalid visitor data and honeypot submissions never contact a provider', async t => {
  const { send, calls } = await start(t);
  for (const bad of [{ ...enquiry, email: 'invalid' }, { ...enquiry, name: 'bad\r\nheader' }, { ...enquiry, website: 'bot.example' }, { ...enquiry, source: 'product' }]) {
    assert.equal((await send(bad)).status, 400);
  }
  assert.equal(calls.length, 0);
});

test('method, content type, origin and body size are checked before sending', async t => {
  const { send, calls, url } = await start(t);
  assert.equal((await fetch(url)).status, 405);
  assert.equal((await send(enquiry, { headers: { 'Content-Type': 'text/plain' } })).status, 415);
  assert.equal((await send(enquiry, { headers: { 'Content-Type': 'application/json', Origin: 'https://other.example' } })).status, 403);
  assert.equal((await send({ ...enquiry, message: 'x'.repeat(21000) })).status, 413);
  assert.equal(calls.length, 0);
});

test('email failure keeps the WhatsApp draft available for manual sending', async t => {
  const { send } = await start(t, { fetchImpl: async () => Response.json({ error: 'Rejected' }, { status: 401 }) });
  const response = await send();
  assert.equal(response.status, 202);
  const receipt = await response.json();
  assert.deepEqual(receipt.delivery, { email: 'failed', whatsapp: 'manual' });
  assert.ok(new URL(receipt.whatsappUrl).searchParams.get('text').includes(enquiry.name));
});

test('email provider failures never claim email delivery or expose credentials', async t => {
  const { send } = await start(t, { fetchImpl: async () => { throw Error(env.RESEND_API_KEY); } });
  const response = await send();
  assert.equal(response.status, 202);
  const body = await response.text();
  assert.equal(JSON.parse(body).delivery.email, 'failed');
  assert.ok(!body.includes(env.RESEND_API_KEY));
});

test('manual WhatsApp works without any API credentials and email is reported unavailable', async t => {
  let count = 0;
  const { send } = await start(t, { env: {}, fetchImpl: async () => { count++; throw Error('Unexpected request'); } });
  const receipt = await (await send()).json();
  assert.deepEqual(receipt.delivery, { email: 'failed', whatsapp: 'manual' });
  assert.ok(receipt.whatsappUrl.startsWith('https://wa.me/'));
  assert.equal(count, 0);
});

test('provider HTTP success without message IDs is not treated as delivery', async t => {
  const { send } = await start(t, { fetchImpl: async () => Response.json({}) });
  assert.equal((await (await send()).json()).delivery.email, 'failed');
});

test('repeated submissions are rate limited', async t => {
  const { send, calls } = await start(t);
  for (let i = 0; i < 10; i++) assert.equal((await send()).status, 201);
  assert.equal((await send()).status, 429);
  assert.equal(calls.length, 10);
});

test('accepts the pre-parsed request body supplied by a Vercel Function', async () => {
  let result;
  let status;
  const response = {
    setHeader() {},
    writeHead(value) { status = value; },
    end(value) { result = JSON.parse(value); },
  };
  const handler = createEnquiryHandler({ env, fetchImpl: async url => Response.json(url.includes('resend.com')
    ? { id: 'email-vercel' } : { messages: [{ id: 'wamid.vercel' }] }) });
  await handler({
    method: 'POST', body: enquiry, headers: { 'content-type': 'application/json', host: 'example.vercel.app', origin: 'https://example.vercel.app' },
    socket: { remoteAddress: '127.0.0.1' },
  }, response);
  assert.equal(status, 201);
  assert.deepEqual(result.delivery, { email: 'sent', whatsapp: 'manual' });
});

test('server-side test mode routes both channels to test destinations only', async t => {
  const { send, calls } = await start(t, { env: { ...env, ENQUIRY_TEST_MODE: 'true', ENQUIRY_TEST_EMAIL: 'tester@example.com', ENQUIRY_TEST_WHATSAPP: '+919999999999' } });
  const response = await send();
  assert.equal(response.status, 201);
  const mail = calls.find(call => call.url.includes('resend.com'));
  assert.deepEqual(mail.body.to, ['tester@example.com']);
  assert.ok(mail.body.subject.startsWith('[TEST]'));
  const draft = new URL((await response.json()).whatsappUrl);
  assert.equal(draft.pathname, '/919999999999');
  assert.equal(calls.length, 1);
});

test('incomplete test mode never falls back to the client destinations', async t => {
  const { send, calls } = await start(t, { env: { ...env, ENQUIRY_TEST_MODE: 'true', ENQUIRY_TEST_EMAIL: 'tester@example.com' } });
  assert.equal((await send()).status, 500);
  assert.equal(calls.length, 0);
});
