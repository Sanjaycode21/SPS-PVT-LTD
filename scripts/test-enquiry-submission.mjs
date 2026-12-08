import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deliveryMessage, submitEnquiry } from '../src/utils/submitEnquiry.ts';

const enquiry = {
  source: 'contact', name: 'Test Visitor', company: 'Example Company',
  email: 'visitor@example.com', phone: '+910000000000',
  enquiryType: 'API Intermediates Sourcing', message: 'Test enquiry',
};

test('sends enquiry details and accepts a confirmed receipt', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/enquiries');
    assert.equal(options.method, 'POST');
    assert.deepEqual(JSON.parse(options.body), enquiry);
    return Response.json({ success: true, enquiryId: 'enquiry-test-1', delivery: { email: 'sent', whatsapp: 'sent' } }, { status: 201 });
  });
  assert.equal((await submitEnquiry(enquiry)).enquiryId, 'enquiry-test-1');
});

test('does not report success for rejected or unavailable submissions', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ error: 'Unavailable' }, { status: 503 }));
  await assert.rejects(submitEnquiry(enquiry));
});

test('does not mistake the static site HTML fallback or an unconfirmed response for success', async t => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('<html>Website</html>'));
  await assert.rejects(submitEnquiry(enquiry));
  fetchMock.mock.mockImplementation(async () => Response.json({ success: true }));
  await assert.rejects(submitEnquiry(enquiry));
  fetchMock.mock.mockImplementation(async () => Response.json({ success: false, enquiryId: 'not-saved' }));
  await assert.rejects(submitEnquiry(enquiry));
  fetchMock.mock.mockImplementation(async () => Response.json({ success: true, enquiryId: 'no-delivery', delivery: { email: 'failed', whatsapp: 'failed' } }));
  await assert.rejects(submitEnquiry(enquiry));
});

test('partial delivery explicitly identifies the failed notification channel', async t => {
  const receipt = { success: true, enquiryId: 'partial-1', delivery: { email: 'sent', whatsapp: 'failed' } };
  t.mock.method(globalThis, 'fetch', async () => Response.json(receipt, { status: 202 }));
  const result = await submitEnquiry(enquiry);
  assert.equal(deliveryMessage(result), 'Your enquiry was sent by email. The WhatsApp notification is temporarily unavailable.');
});
