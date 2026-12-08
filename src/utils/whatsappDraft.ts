export function isWhatsAppDraftUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'wa.me' && !url.username && !url.password
      && !url.port && /^\/[1-9]\d{7,14}$/.test(url.pathname) && Boolean(url.searchParams.get('text'));
  } catch { return false; }
}

// Reserve a tab during the submit click so the later async response is not popup-blocked.
export function reserveWhatsAppWindow(browser: Pick<Window, 'open'> = window): Window | null {
  try {
    const tab = browser.open('about:blank', '_blank');
    if (tab) {
      tab.opener = null;
      tab.document.title = 'Preparing your WhatsApp enquiry';
      tab.document.body.textContent = 'Preparing your enquiry… Please keep this tab open.';
    }
    return tab;
  } catch { return null; }
}

export function showWhatsAppDraft(tab: Window | null, url: string): boolean {
  if (!tab || tab.closed || !isWhatsAppDraftUrl(url)) return false;
  try { tab.location.replace(url); return true; } catch { return false; }
}
