import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync, cpSync, existsSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

// Plugin que empacota o mesmo app React como extensão Manifest V3 (Chrome ou Firefox):
// - remove script externo de analytics e manifest web do index.html (CSP MV3)
// - copia manifest.json e ícones 16/48/128 para o diretório de saída
// - remove arquivos exclusivos da versão web (sw.js, manifest.webmanifest, preview.png)
function orbitExtensionPlugin(target) {
  const outDir = target === 'firefox' ? 'dist-firefox' : 'dist-extension'
  const manifestSrc =
    target === 'firefox' ? 'extension/manifest.firefox.json' : 'extension/manifest.json'

  return {
    name: 'orbit-extension-build',
    transformIndexHtml(html) {
      return html
        .replace(/<script[^>]*umami\.is[^>]*><\/script>\s*/gi, '')
        .replace(/<link[^>]*rel="manifest"[^>]*>\s*/gi, '')
    },
    closeBundle() {
      const root = process.cwd()
      const targetDir = resolve(root, outDir)

      copyFileSync(resolve(root, manifestSrc), resolve(targetDir, 'manifest.json'))
      cpSync(resolve(root, 'extension/icons'), resolve(targetDir, 'icons'), { recursive: true })

      for (const webOnly of ['sw.js', 'manifest.webmanifest', 'preview.png']) {
        const filePath = resolve(targetDir, webOnly)
        if (existsSync(filePath)) rmSync(filePath)
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  const isExt = mode === 'extension' || mode === 'firefox'

  return {
    base: isExt ? './' : '/',
    plugins: [react(), ...(isExt ? [orbitExtensionPlugin(mode)] : [])],
    build: {
      outDir: mode === 'firefox' ? 'dist-firefox' : mode === 'extension' ? 'dist-extension' : 'dist',
    },
  }
})
