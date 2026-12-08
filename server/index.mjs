import { createServer } from 'node:http';
import { createEnquiryHandler } from './enquiries.mjs';

const handleEnquiry = createEnquiryHandler();
const port = Number(process.env.API_PORT || 3001);
createServer((request, response) => {
  if (request.url?.split('?')[0] === '/api/enquiries') return handleEnquiry(request, response);
  response.writeHead(404, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify({ error: 'Not found' }));
}).listen(port, '127.0.0.1', () => console.log(`Enquiry API listening on http://127.0.0.1:${port}`));
