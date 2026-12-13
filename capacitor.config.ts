import type { CapacitorConfig } from '@capacitor/cli';

// iOS app wrapper (docs/IOS_RELEASE.md). The web build in dist-app/ is copied into the app; nothing is loaded from GitHub Pages.
const config: CapacitorConfig = {
  appId: 'com.maimaiisland.app', // change before the first upload if you want another bundle ID — it can't be changed later
  appName: '마이마이섬',
  webDir: 'dist-app',
  backgroundColor: '#f4efe6',
  ios: {
    contentInset: 'never',
    scrollEnabled: false,
    limitsNavigationsToAppBoundDomains: false,
  },
};

export default config;
