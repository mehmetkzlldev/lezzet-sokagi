import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lezzetsokagi.game',
  appName: 'Lezzet Sokağı',
  webDir: 'dist',
  backgroundColor: '#1d1430',
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#1d1430',
      showSpinner: false,
    },
  },
  android: {
    backgroundColor: '#1d1430',
  },
  ios: {
    contentInset: 'never',
    backgroundColor: '#1d1430',
  },
};

export default config;
