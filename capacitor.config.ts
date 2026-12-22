import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // appId tidak bisa diganti setelah aplikasi terbit di Play Store / App Store.
  appId: 'com.ezytekno.hargabbm',
  appName: 'Harga BBM',
  webDir: 'out',
  backgroundColor: '#F4F6FA',
  android: { allowMixedContent: false },
  ios: { contentInset: 'never' },
};

export default config;
