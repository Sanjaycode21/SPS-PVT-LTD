export const LOGO_CONTENT_ID = 'sps-company-logo';

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function detail(label, value, href) {
  const content = href
    ? `<a href="${escapeHtml(href)}" style="color:#123F32;text-decoration:underline;">${escapeHtml(value)}</a>`
    : escapeHtml(value);
  return `<div style="font-size:12px;line-height:18px;font-weight:700;color:#61716A;letter-spacing:1px;text-transform:uppercase;margin-bottom:6px;">${escapeHtml(label)}</div>
    <div style="font-size:15px;line-height:23px;font-weight:600;color:#123F32;overflow-wrap:anywhere;word-break:break-word;">${content}</div>`;
}

export function renderEnquiryEmail(enquiry, reference, { testMode = false, receivedAt = new Date() } = {}) {
  const received = new Date(receivedAt).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short',
  });
  const mailAddress = encodeURIComponent(enquiry.email).replace(/%40/gi, '@');
  const replyUrl = `mailto:${mailAddress}?subject=${encodeURIComponent(`Re: ${enquiry.enquiryType} (${reference.slice(0, 8)})`)}`;
  const phoneUrl = enquiry.phone ? `tel:${enquiry.phone.replace(/[^+\d]/g, '')}` : undefined;
  const productSection = enquiry.product ? `
    <tr><td class="email-pad" style="padding:0 32px 28px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #DDE5DF;background:#F5F7F3;">
        <tr><td style="padding:20px 22px 0;font-size:12px;line-height:18px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#567064;">Product quotation</td></tr>
        <tr><td style="padding:12px 22px 20px;font-size:17px;line-height:26px;font-weight:700;color:#123F32;overflow-wrap:anywhere;word-break:break-word;">${escapeHtml(enquiry.product.name)}</td></tr>
        <tr><td style="padding:0 22px 22px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td class="stack" width="50%" valign="top" style="padding:0 12px 14px 0;">${detail('Product code', enquiry.product.code)}</td>
            <td class="stack" width="50%" valign="top" style="padding:0 0 14px;">${detail('CAS number', enquiry.product.cas)}</td>
          </tr><tr><td colspan="2">${detail('Required quantity', enquiry.quantity || 'Not specified')}</td></tr></table>
        </td></tr>
      </table>
    </td></tr>` : '';

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>New enquiry | Shital Prathiksha Sciences</title>
<style>body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}table{border-collapse:collapse;}img{border:0;outline:none;text-decoration:none;}@media only screen and (max-width:620px){.outer-pad{padding:16px 8px!important;}.email-pad{padding-left:22px!important;padding-right:22px!important;}.stack{display:block!important;width:100%!important;padding-right:0!important;}.hero-title{font-size:26px!important;line-height:34px!important;}.brand-logo{width:240px!important;max-width:100%!important;height:auto!important;}}</style>
</head>
<body style="margin:0;padding:0;background:#F1F4EF;color:#26332E;font-family:Arial,Helvetica,sans-serif;">
<div style="display:none;font-size:1px;line-height:1px;color:#F1F4EF;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">New ${enquiry.source === 'product' ? 'product quotation' : 'website enquiry'} from ${escapeHtml(enquiry.name)} at ${escapeHtml(enquiry.company)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F1F4EF;"><tr><td class="outer-pad" align="center" style="padding:32px 16px;">
  <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #DDE5DF;">
    <tr><td class="email-pad" style="padding:25px 32px 22px;border-top:4px solid #C5A65A;">
      <img class="brand-logo" src="cid:${LOGO_CONTENT_ID}" width="270" height="105" alt="Shital Prathiksha Sciences Pvt. Ltd." style="display:block;width:270px;max-width:100%;height:auto;">
      ${testMode ? '<div style="margin-top:16px;font-size:11px;line-height:18px;font-weight:700;letter-spacing:1.5px;color:#61716A;">TEST EMAIL · INTERNAL PREVIEW</div>' : ''}
    </td></tr>
    <tr><td class="email-pad" bgcolor="#123F32" style="padding:28px 32px 30px;background:#123F32;">
      <div style="font-size:12px;line-height:18px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:#D5BC7A;">${enquiry.source === 'product' ? 'Product enquiry' : 'Website enquiry'}</div>
      <h1 class="hero-title" style="margin:12px 0 12px;font-size:30px;line-height:38px;letter-spacing:-0.6px;font-weight:700;color:#FFFFFF;">A new enquiry has arrived.</h1>
      <p style="margin:0;font-size:16px;line-height:25px;color:#DFE9E2;overflow-wrap:anywhere;">${escapeHtml(enquiry.enquiryType)}</p>
      <div style="margin-top:20px;font-size:12px;line-height:20px;color:#C2D0C7;">${escapeHtml(received)} IST</div>
    </td></tr>
    <tr><td class="email-pad" style="padding:28px 32px 20px;">
      <h2 style="margin:0 0 20px;font-size:18px;line-height:26px;font-weight:700;color:#123F32;">Contact details</h2>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td class="stack" width="50%" valign="top" style="padding:0 16px 22px 0;">${detail('Name', enquiry.name)}</td>
        <td class="stack" width="50%" valign="top" style="padding:0 0 22px;">${detail('Company', enquiry.company)}</td>
      </tr><tr>
        <td class="stack" width="50%" valign="top" style="padding:0 16px 12px 0;">${detail('Email', enquiry.email, `mailto:${mailAddress}`)}</td>
        <td class="stack" width="50%" valign="top" style="padding:0 0 12px;">${detail('Phone', enquiry.phone || 'Not provided', phoneUrl)}</td>
      </tr></table>
      ${!enquiry.product && enquiry.quantity ? `<div style="padding-top:10px;">${detail('Required quantity', enquiry.quantity)}</div>` : ''}
    </td></tr>
    ${productSection}
    <tr><td class="email-pad" style="padding:0 32px 28px;">
      <h2 style="margin:0 0 14px;font-size:18px;line-height:26px;font-weight:700;color:#123F32;">Message</h2>
      <div style="padding:20px 22px;background:#F5F7F3;border-left:3px solid #C5A65A;font-size:15px;line-height:25px;color:#26332E;overflow-wrap:anywhere;word-break:break-word;">${escapeHtml(enquiry.message || 'No additional message provided.').replace(/\r\n|\r|\n/g, '<br>')}</div>
    </td></tr>
    <tr><td class="email-pad" style="padding:0 32px 30px;">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#123F32" style="background:#123F32;mso-padding-alt:14px 24px;">
        <a href="${escapeHtml(replyUrl)}" style="display:inline-block;padding:14px 24px;font-size:14px;line-height:20px;font-weight:700;color:#FFFFFF;text-decoration:none;">Reply to enquiry</a>
      </td></tr></table>
      <p style="margin:14px 0 0;font-size:12px;line-height:20px;color:#61716A;">You can also reply directly to this email to contact the sender.</p>
    </td></tr>
    <tr><td class="email-pad" style="padding:22px 32px;background:#F8FAF6;border-top:1px solid #DDE5DF;">
      <div style="font-size:12px;line-height:20px;font-weight:700;color:#123F32;">SHITAL PRATHIKSHA SCIENCES PVT. LTD.</div>
      <div style="margin-top:4px;font-size:12px;line-height:20px;color:#61716A;">Hyderabad, Telangana · Research &amp; Development</div>
      <div style="margin-top:14px;font-size:11px;line-height:18px;color:#61716A;overflow-wrap:anywhere;word-break:break-all;">Reference: ${escapeHtml(reference)}</div>
    </td></tr>
  </table>
  <!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body></html>`;
}
