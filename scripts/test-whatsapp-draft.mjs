import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isWhatsAppDraftUrl, reserveWhatsAppWindow, showWhatsAppDraft } from '../src/utils/whatsappDraft.ts';
import { whatsappDraftUrl, validateEnquiry } from '../server/enquiries.mjs';

test('draft includes complete product and contact details with safe URL encoding', () => {
  const enquiry = validateEnquiry({ source: 'product', name: 'Visitor & Team', company: 'A+B Sciences', email: 'visitor@example.com', phone: '', enquiryType: 'Quote', quantity: '25 kg', message: 'Line 1\nPurity ≥99% & delivery?', product: { code: 'SPSN-0001', name: 'Example (R)-compound', cas: '318487-86-4' } });
  const url = new URL(whatsappDraftUrl(enquiry, 'test-reference', '918807892068'));
  const message = url.searchParams.get('text');
  for (const value of [enquiry.name, enquiry.company, enquiry.email, enquiry.message, 'SPSN-0001', '318487-86-4', '25 kg']) assert.ok(message.includes(value));
  assert.equal(url.pathname, '/918807892068');
  assert.ok(isWhatsAppDraftUrl(url.toString()));
});

test('reserves a tab on click, removes its opener, then navigates to the draft', () => {
  let navigated;
  const tab = { opener: {}, closed: false, document: { title: '', body: {} }, location: { replace: value => { navigated = value; } } };
  const opened = reserveWhatsAppWindow({ open: (url, target) => {
    assert.equal(url, 'about:blank'); assert.equal(target, '_blank'); return tab;
  } });
  assert.equal(opened, tab);
  assert.equal(tab.opener, null);
  const draft = 'https://wa.me/918807892068?text=Example';
  assert.equal(showWhatsAppDraft(tab, draft), true);
  assert.equal(navigated, draft);
});

test('blocked or closed tabs safely leave the fallback link usable', () => {
  assert.equal(reserveWhatsAppWindow({ open: () => null }), null);
  assert.equal(showWhatsAppDraft(null, 'https://wa.me/918807892068?text=Example'), false);
  assert.equal(showWhatsAppDraft({ closed: true }, 'https://wa.me/918807892068?text=Example'), false);
});

test('never navigates to unsafe or malformed WhatsApp draft URLs', () => {
  for (const url of ['javascript:alert(1)', 'https://wa.me.evil.example/123?text=x', 'https://wa.me/123?text=x', 'https://wa.me/918807892068', 'https://user@wa.me/918807892068?text=x']) {
    assert.equal(isWhatsAppDraftUrl(url), false);
  }
  assert.equal(showWhatsAppDraft({ closed: false, location: { replace: () => assert.fail('Unsafe navigation') } }, 'https://evil.example/'), false);
});
