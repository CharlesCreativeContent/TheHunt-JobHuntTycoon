import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'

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
/** Calls back when the app is hidden or shown, so timers can pause. */
export function onVisibility(callback: (visible: boolean) => void): () => void {
  const listener = () => callback(!document.hidden)
  document.addEventListener('visibilitychange', listener)
  return () => document.removeEventListener('visibilitychange', listener)
}
export function startPlatform() {
  if (Capacitor.isNativePlatform()) {
    void App.addListener('backButton', () => {
      for (let i = handlers.length - 1; i >= 0; i--) if (handlers[i]()) return
      void App.minimizeApp()
    })
  } else if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    // Offline play on the web. The apps already ship every file.
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  }
}
