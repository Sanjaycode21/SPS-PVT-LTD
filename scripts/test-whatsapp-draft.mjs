import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildWhatsAppDraft, isWhatsAppDraftUrl, openWhatsAppDraft } from '../src/utils/whatsappDraft.ts';
import { whatsappDraftUrl, validateEnquiry } from '../server/enquiries.mjs';
import { enquiryDestinations } from '../shared/enquiryRouting.mjs';

test('draft includes complete product and contact details with safe URL encoding', () => {
  const enquiry = validateEnquiry({ source: 'product', name: 'Visitor & Team', company: 'A+B Sciences', email: 'visitor@example.com', phone: '', enquiryType: 'Quote', quantity: '25 kg', message: 'Line 1\nPurity ≥99% & delivery?', product: { code: 'SPSN-0001', name: 'Example (R)-compound', cas: '318487-86-4' } });
  const url = new URL(whatsappDraftUrl(enquiry, 'test-reference', '918807892068'));
  const message = url.searchParams.get('text');
  for (const value of [enquiry.name, enquiry.company, enquiry.email, enquiry.message, 'SPSN-0001', '318487-86-4', '25 kg']) assert.ok(message.includes(value));
  assert.equal(url.pathname, '/918807892068');
  assert.ok(isWhatsAppDraftUrl(url.toString()));
});

test('opens the actual draft immediately, without a blank tab or server request', () => {
  let opened;
  const draft = 'https://wa.me/918807892068?text=Example';
  openWhatsAppDraft(draft, { open: (url, target, features) => {
    opened = url;
    assert.equal(target, '_blank');
    assert.equal(features, 'noopener,noreferrer');
    return null;
  } });
  assert.equal(opened, draft);
});

test('popup blocking does not throw away the direct draft link', () => {
  const draft = 'https://wa.me/918807892068?text=Example';
  assert.doesNotThrow(() => openWhatsAppDraft(draft, { open: () => null }));
  assert.doesNotThrow(() => openWhatsAppDraft(draft, { open: () => { throw Error('Blocked'); } }));
  assert.ok(isWhatsAppDraftUrl(draft));
});

test('never navigates to unsafe or malformed WhatsApp draft URLs', () => {
  for (const url of ['javascript:alert(1)', 'https://wa.me.evil.example/123?text=x', 'https://wa.me/123?text=x', 'https://wa.me/918807892068', 'https://user@wa.me/918807892068?text=x']) {
    assert.equal(isWhatsAppDraftUrl(url), false);
  }
  openWhatsAppDraft('https://evil.example/', { open: () => assert.fail('Unsafe navigation') });
});

test('browser draft contains the enquiry even when email and the API are unavailable', () => {
  const payload = { source: 'product', name: 'Visitor & Team', company: 'A+B Sciences', email: 'visitor@example.com', phone: '', enquiryType: 'Quote', quantity: '25 kg', message: 'Purity ≥99% & delivery?', product: { code: 'SPSN-0001', name: 'Example compound', cas: '318487-86-4' } };
  const url = new URL(buildWhatsAppDraft(payload, '918807892068'));
  for (const value of [payload.name, payload.company, payload.email, payload.message, payload.product.code, payload.product.name, payload.product.cas, payload.quantity]) {
    assert.ok(url.searchParams.get('text').includes(value));
  }
  assert.equal(url.pathname, '/918807892068');
});

test('browser and server resolve test recipients from the same configuration', () => {
  const env = { ENQUIRY_TEST_MODE: 'true', ENQUIRY_TEST_EMAIL: 'tester@example.com', ENQUIRY_TEST_WHATSAPP: '+918807892068' };
  assert.equal(enquiryDestinations(env).whatsapp, '918807892068');
  assert.throws(() => enquiryDestinations({ ENQUIRY_TEST_MODE: 'true' }));
  assert.throws(() => buildWhatsAppDraft({}, 'invalid-number'));
});
