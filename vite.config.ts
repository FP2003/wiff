import { readdirSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** `virtual:models` lists the .glb files in public/models, so the app never probes for missing ones */
function modelsManifest(): Plugin {
  const id = 'virtual:models'
  const dir = 'public/models'
  const list = () => readdirSync(dir).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4))
  return {
    name: 'wiff-models',
    resolveId: (s) => (s === id ? '\0' + id : undefined),
    load: (s) => (s === '\0' + id ? `export default ${JSON.stringify(list())}` : undefined),
    configureServer(server) {
      const reload = (file: string) => {
        if (!file.includes('/public/models/') || !file.endsWith('.glb')) return
        const mod = server.moduleGraph.getModuleById('\0' + id)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', reload)
      server.watcher.on('unlink', reload)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), modelsManifest()],
})
