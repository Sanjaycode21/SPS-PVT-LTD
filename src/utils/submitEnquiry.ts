export interface EnquiryPayload {
  source: 'contact' | 'product';
  name: string;
  company: string;
  email: string;
  phone: string;
  enquiryType: string;
  message: string;
  quantity?: string;
  product?: { code: string; name: string; cas: string };
  website?: string;
}

export interface EnquiryReceipt {
  enquiryId: string;
  delivery: { email: 'sent' | 'failed'; whatsapp: 'sent' | 'failed' };
}

export function deliveryMessage(receipt: EnquiryReceipt): string {
  if (receipt.delivery.email === 'sent' && receipt.delivery.whatsapp === 'sent') return 'Your enquiry was sent by email and WhatsApp.';
  return receipt.delivery.email === 'sent'
    ? 'Your enquiry was sent by email. The WhatsApp notification is temporarily unavailable.'
    : 'Your enquiry was sent to WhatsApp. The email notification is temporarily unavailable.';
}

export async function submitEnquiry(payload: EnquiryPayload, signal?: AbortSignal): Promise<EnquiryReceipt> {
  const response = await fetch('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });
  if (!response.ok) throw new Error('Enquiry submission failed');
  const receipt: unknown = await response.json();
  if (!receipt || typeof receipt !== 'object' || !('success' in receipt) || receipt.success !== true
    || !('enquiryId' in receipt) || typeof receipt.enquiryId !== 'string' || !receipt.enquiryId.trim()) {
    throw new Error('No enquiry receipt was returned');
  }
  if (!('delivery' in receipt) || !receipt.delivery || typeof receipt.delivery !== 'object'
    || !('email' in receipt.delivery) || !('whatsapp' in receipt.delivery)
    || !['sent', 'failed'].includes(String(receipt.delivery.email))
    || !['sent', 'failed'].includes(String(receipt.delivery.whatsapp))
    || (receipt.delivery.email !== 'sent' && receipt.delivery.whatsapp !== 'sent')) {
    throw new Error('No delivery confirmation was returned');
  }
  return receipt as EnquiryReceipt;
}
