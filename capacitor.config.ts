import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'tc.gt.mercurealdatasaver.app',
  appName: 'MercuReal Data Saver',
  webDir: 'dist',
  backgroundColor: '#020617',
  android: {
    allowMixedContent: false,
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#020617',
    },
  },
}

export default config
