import { isWhatsAppDraftUrl } from './whatsappDraft.ts';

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
  delivery: { email: 'sent' | 'failed'; whatsapp: 'manual' };
  whatsappUrl: string;
}

export function deliveryMessage(receipt: EnquiryReceipt): string {
  return receipt.delivery.email === 'sent'
    ? 'Your enquiry was sent by email. Tap Send in WhatsApp to send the prefilled message too.'
    : 'Your email could not be sent. Please open the WhatsApp draft and tap Send to send your enquiry.';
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
    || receipt.delivery.whatsapp !== 'manual'
    || !('whatsappUrl' in receipt) || !isWhatsAppDraftUrl(receipt.whatsappUrl)) {
    throw new Error('No valid WhatsApp draft was returned');
  }
  return receipt as EnquiryReceipt;
}
