import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',
  define: {
    'process.env.API_KEY': JSON.stringify(process.env.VITE_API_KEY),
    'process.env.REACT_APP_GOOGLE_CLIENT_ID': JSON.stringify(process.env.VITE_REACT_APP_GOOGLE_CLIENT_ID),
  },
  build: {
    outDir: 'dist',
  }
})
