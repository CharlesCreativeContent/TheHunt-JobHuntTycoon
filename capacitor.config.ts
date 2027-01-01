import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.charlescreativecontent.thehunt',
  appName: 'The Hunt',
  webDir: 'dist',
  backgroundColor: '#1d2b3a',
  android: { minWebViewVersion: 111 },
  plugins: {
    // The game hides the launch screen when it is ready. The time limit covers a failed start.
    SplashScreen: { launchShowDuration: 4000, launchFadeOutDuration: 200, backgroundColor: '#1d2b3a' },
    SystemBars: { style: 'DARK', initialViewportFitValueHint: 'cover' },
  },
}

export default config
