import { Capacitor } from '@capacitor/core'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'

export type Buzz = 'tap' | 'good' | 'bad' | 'big'
let on = true
export const setHaptics = (v: boolean) => { on = v }
const WEB: Record<Buzz, number | number[]> = { tap: 8, good: [12, 40, 18], bad: [30, 50, 30], big: [20, 50, 20, 50, 60] }

/** A short vibration. Silent where the device has no motor. */
export function buzz(kind: Buzz) {
  if (!on) return
  if (Capacitor.isNativePlatform()) {
    const p = kind === 'tap' ? Haptics.impact({ style: ImpactStyle.Light }) : Haptics.notification({ type: kind === 'bad' ? NotificationType.Warning : NotificationType.Success })
    p.catch(() => {})
  } else if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(WEB[kind])
}
