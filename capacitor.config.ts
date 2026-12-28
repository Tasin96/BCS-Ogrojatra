import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'bd.ogrojatra.bcs',
  appName: 'বিসিএস অগ্রযাত্রা',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#713B4B',
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      launchShowDuration: 1200,
      backgroundColor: '#713B4B',
      showSpinner: false,
    },
    StatusBar: {
      backgroundColor: '#713B4B',
      style: 'LIGHT',
    },
  },
};

export default config;
