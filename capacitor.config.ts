import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pawpath.app',
  appName: 'PawPath',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
