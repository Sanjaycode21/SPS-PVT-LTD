import type { EnquiryPayload } from './submitEnquiry.ts';

export function buildWhatsAppDraft(enquiry: EnquiryPayload, phone: string): string {
  if (!/^[1-9]\d{7,14}$/.test(phone)) throw new Error('Invalid WhatsApp recipient');
  const message = [
    `New ${enquiry.source === 'product' ? 'product' : 'contact'} enquiry`,
    `Name: ${enquiry.name}`, `Company: ${enquiry.company}`, `Email: ${enquiry.email}`,
    `Phone: ${enquiry.phone || 'Not provided'}`, `Enquiry: ${enquiry.enquiryType}`,
    ...(enquiry.product ? [`Product code: ${enquiry.product.code}`, `Product: ${enquiry.product.name}`, `CAS: ${enquiry.product.cas}`] : []),
    `Quantity: ${enquiry.quantity || 'Not specified'}`, '', 'Message:', enquiry.message || 'Not provided',
  ].join('\n');
  const url = new URL(`https://wa.me/${phone}`);
  url.searchParams.set('text', message);
  return url.toString();
}

export function isWhatsAppDraftUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'wa.me' && !url.username && !url.password
      && !url.port && /^\/[1-9]\d{7,14}$/.test(url.pathname) && Boolean(url.searchParams.get('text'));
  } catch { return false; }
}

// Open the real draft synchronously from the click; email/server failures cannot block it.
export function openWhatsAppDraft(url: string, browser: Pick<Window, 'open'> = window): void {
  if (!isWhatsAppDraftUrl(url)) return;
  try { browser.open(url, '_blank', 'noopener,noreferrer'); } catch { /* The page retains a direct draft link. */ }
}
