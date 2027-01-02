import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { SplashScreen } from '@capacitor/splash-screen'

type Back = () => boolean
const handlers: Back[] = []

/** Registers a back-button handler. The newest one runs first; return true if it did something. */
export function onBack(handler: Back): () => void {
  handlers.push(handler)
  return () => {
    const i = handlers.lastIndexOf(handler)
    if (i >= 0) handlers.splice(i, 1)
  }
}
/** Runs the newest back handler that does something. Returns false when none did. */
export function goBack(): boolean {
  for (let i = handlers.length - 1; i >= 0; i--) if (handlers[i]()) return true
  return false
}
/** Calls back when the app is hidden or shown, so timers can pause. */
export function onVisibility(callback: (visible: boolean) => void): () => void {
  const listener = () => callback(!document.hidden)
  document.addEventListener('visibilitychange', listener)
  return () => document.removeEventListener('visibilitychange', listener)
}
let updated = false
let tell = () => {}
/** Calls back once a newer version has been downloaded and the next reload will use it. */
export function onUpdate(callback: () => void): () => void {
  tell = callback
  if (updated) callback()
  return () => { tell = () => {} }
}
/** Reveals the game once it has drawn, so players never see a blank screen. */
export function hideLaunch() {
  if (Capacitor.isNativePlatform()) requestAnimationFrame(() => requestAnimationFrame(() => void SplashScreen.hide()))
}
export function startPlatform() {
  if (Capacitor.isNativePlatform()) {
    void App.addListener('backButton', () => {
      if (!goBack()) void App.minimizeApp()
    })
  } else if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    // Offline play on the web. The apps already ship every file.
    const sw = navigator.serviceWorker
    let had = !!sw.controller // The very first install is not an update.
    sw.addEventListener('controllerchange', () => { if (had) { updated = true; tell() } had = true })
    let watching = false
    // One file that fails to download throws the whole offline copy away, so try again a few times.
    const install = (tries: number) => {
      const again = () => { if (tries > 1) setTimeout(() => install(tries - 1), 3000) }
      sw.register('./sw.js').then((r) => {
        r.installing?.addEventListener('statechange', (e) => { if ((e.target as ServiceWorker).state === 'redundant' && !r.active) again() })
        if (!watching) onVisibility((v) => { if (v) r.update().catch(() => {}) })
        watching = true
      }).catch(again)
    }
    install(5)
  }
}
