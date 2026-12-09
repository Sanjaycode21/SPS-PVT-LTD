export const ENQUIRY_EMAIL = 'info@shitalprathikshasciences.in';
export const ENQUIRY_WHATSAPP = '917416163582';

export function enquiryDestinations(env) {
  if (env.ENQUIRY_TEST_MODE !== 'true') return { email: ENQUIRY_EMAIL, whatsapp: ENQUIRY_WHATSAPP };
  const email = (env.ENQUIRY_TEST_EMAIL || '').trim();
  const whatsapp = (env.ENQUIRY_TEST_WHATSAPP || '').replace(/^\+/, '');
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || !/^[1-9]\d{7,14}$/.test(whatsapp)) {
    throw new Error('test_destinations_not_configured');
  }
  return { email, whatsapp };
}
