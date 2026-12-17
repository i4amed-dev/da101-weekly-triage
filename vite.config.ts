import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

export default defineConfig(({ mode }) => ({
  plugins: [tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    // Inline local fonts and the course artwork so a standalone copy can run offline.
    assetsInlineLimit: 120_000,
    rollupOptions: {
      // A separate immutable snapshot can stay cached across interface changes.
      output: mode === 'offline' ? undefined : { manualChunks: { course: ['./data/course.json'] } },
      onwarn(warning, warn) {
        // This app has only a client entry point. React Server Component
        // directives in UI dependencies have no effect on this build.
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE' && warning.id?.includes('node_modules/')
          && warning.message.includes('"use client"')) return
        warn(warning)
      },
    },
  },
}))
