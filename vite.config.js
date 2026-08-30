import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // 1. Import it

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // 2. Add it here
  ],
  
optimizeDeps: {
    // Paksa Vite untuk menyatukan dependency Tiptap agar tidak bentrok export-nya
    include: [
      '@tiptap/react', 
      '@tiptap/starter-kit', 
      '@tiptap/extension-text-style', 
      '@tiptap/extension-color'
    ],
  },
  
})