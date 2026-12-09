import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { enquiryDestinations } from './shared/enquiryRouting.mjs'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // Only the public recipient number enters the browser bundle, never email API keys.
  define: {
    __ENQUIRY_WHATSAPP_RECIPIENT__: JSON.stringify(enquiryDestinations({
      ...loadEnv(mode, process.cwd(), 'ENQUIRY_'), ...process.env,
    }).whatsapp),
  },
  plugins: [react()],
  server: {
    port: 3000,
    open: false,
    proxy: {
      '/api': 'http://127.0.0.1:3001',
    },
  }
}))
