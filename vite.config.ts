import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import type { Plugin } from 'vite'

/** Emits a service worker that precaches every built file, so the web app plays offline. */
function offline(): Plugin {
  return {
    name: 'hunt-offline',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.map'))
      const list = ['./', 'icon.svg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', ...files.filter((f) => f !== 'index.html')]
      let hash = 0
      for (const c of list.join()) hash = (hash * 31 + c.charCodeAt(0)) | 0
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const CACHE='hunt-${(hash >>> 0).toString(36)}';const FILES=${JSON.stringify(list)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('hunt-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const y=x.clone();if(x.ok)caches.open(CACHE).then(c=>c.put('./',y));return x}).catch(()=>caches.match('./',{ignoreVary:true})));return}
e.respondWith(caches.match(r,{ignoreVary:true}).then(m=>m||fetch(r)))});`,
      })
    },
  }
}

/** The live site's content policy, so the browser tests run under the same rules. */
const policy = readFileSync('netlify.toml', 'utf8').match(/Content-Security-Policy = "(.+)"/)![1]

export default defineConfig({
  base: './', // relative paths, so the same build runs on any host and inside Capacitor
  plugins: [react(), offline()],
  preview: { headers: { 'Content-Security-Policy': policy } },
  build: { target: 'es2022' },
  test: { include: ['tests/**/*.test.ts'] },
})
