import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOGO_CONTENT_ID, renderEnquiryEmail } from '../server/enquiryEmail.mjs';

const enquiry = {
  source: 'contact', name: 'Dr. Ananya Rao', company: 'Example Pharma', email: 'ananya@example.com',
  phone: '+91 9000000000', enquiryType: 'API Intermediates Sourcing', message: 'Please share a quotation.\nPurity ≥99% & a 25 kg batch.',
};
const options = { receivedAt: new Date('2026-12-09T12:30:00Z') };

test('contact email includes the branded logo, contact details, message and reply action', () => {
  const html = renderEnquiryEmail(enquiry, 'reference-contact-1', options);
  for (const value of [`cid:${LOGO_CONTENT_ID}`, 'Shital Prathiksha', 'Contact details', enquiry.name, enquiry.company, enquiry.email, enquiry.phone, 'API Intermediates Sourcing', 'Reply to enquiry', 'reference-contact-1', '#123F32', '#C5A65A']) assert.ok(html.includes(value));
  assert.ok(html.includes('quotation.<br>Purity'));
  assert.ok(html.includes('mailto:ananya@example.com'));
  assert.ok(html.includes('tel:+919000000000'));
  assert.ok(html.includes('IST'));
  assert.ok(!html.includes('TEST EMAIL'));
  assert.ok(!html.includes('Product quotation'));
});

test('product quotation includes code, full chemical name, CAS and quantity', () => {
  const html = renderEnquiryEmail({ ...enquiry, source: 'product', quantity: '25 kg', product: { code: 'SPSN-0001', name: 'Example (R)-compound', cas: '318487-86-4' } }, 'reference-product-1', options);
  for (const value of ['Product quotation', 'SPSN-0001', 'Example (R)-compound', '318487-86-4', '25 kg']) assert.ok(html.includes(value));
});

test('visitor HTML and attribute-like input render as text, never executable email markup', () => {
  const html = renderEnquiryEmail({ ...enquiry, name: 'Name <img src=x onerror="alert(1)">', company: 'A & B <Partners>', enquiryType: '<script>alert(1)</script>', message: '<script>alert(2)</script>\n<a href="javascript:alert(3)">click</a>' }, '<b>reference</b>', options);
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('<img src=x'));
  assert.ok(!html.includes('href="javascript:'));
  assert.ok(html.includes('A &amp; B &lt;Partners&gt;'));
  assert.ok(html.includes('&lt;script&gt;alert(2)&lt;/script&gt;'));
  assert.ok(html.includes('&lt;b&gt;reference&lt;/b&gt;'));
});

test('test mode is identified and optional details have readable fallbacks', () => {
  const html = renderEnquiryEmail({ ...enquiry, phone: '', message: '' }, 'test-reference', { ...options, testMode: true });
  assert.ok(html.includes('TEST EMAIL'));
  assert.ok(html.includes('Not provided'));
  assert.ok(html.includes('No additional message provided.'));
  assert.ok(!html.includes('href="tel:'));
  assert.ok(html.includes('@media only screen and (max-width:620px)'));
});
