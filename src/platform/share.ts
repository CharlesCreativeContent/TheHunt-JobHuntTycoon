import { Capacitor } from '@capacitor/core'
import { Share } from '@capacitor/share'

/** Opens the phone's share sheet. Returns false where there is none, so the caller can copy instead. */
export async function shareText(text: string): Promise<boolean> {
  try {
    if (Capacitor.isNativePlatform()) { await Share.share({ text }); return true }
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text }); return true }
  } catch (e) {
    // Closing the sheet is a choice, not a failure.
    if ((e as Error).name === 'AbortError' || /cancel/i.test((e as Error).message)) return true
  }
  return false
}
