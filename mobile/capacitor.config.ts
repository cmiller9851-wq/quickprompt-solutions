import type { CapacitorConfig } from '@capacitor/cli';

// TODO(owner): confirm appId before first store submission. Changing it
// after release means a new store listing and new deep-link association.
const config: CapacitorConfig = {
  appId: 'solutions.quickprompt.app',
  appName: 'QuickPrompt Solutions',
  webDir: 'www',
  backgroundColor: '#0b0f17',
  // Bundled shell: static assets ship inside the app from www/.
  // Deliberately NO server.url — the app must not load the live site
  // (https://quickprompt.solutions) as its UI. Deep links to that host
  // are mapped onto the in-app hash router in www/app.js instead.
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
  },
  ios: {
    contentInset: 'always',
  },
  android: {
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: false,
      backgroundColor: '#0b0f17',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0b0f17',
    },
  },
};

export default config;
