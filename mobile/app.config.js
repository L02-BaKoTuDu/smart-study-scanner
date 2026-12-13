/** @type {import('expo/config').ExpoConfig} */
const config = {
  name: 'Smart Study Scanner',
  slug: 'smart-study-scanner',
  version: '1.0.0',
  scheme: 'smart-study-scanner',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  platforms: ['android'],
  android: {
    package: 'com.smartstudyscanner.mobile',
    versionCode: 1,
    allowBackup: false,
  },
  plugins: [
    ['expo-sqlite', { enableFTS: true }],
    'expo-asset',
    'expo-router',
    'expo-status-bar',
    ['expo-font', { fonts: ['./assets/fonts/Inter_400Regular.ttf', './assets/fonts/Inter_600SemiBold.ttf', './assets/fonts/Inter_700Bold.ttf'] }],
    'expo-image',
    [
      '@sentry/react-native/expo',
      {
        organization: process.env.SENTRY_ORG,
        project: process.env.SENTRY_PROJECT,
        // An auth token belongs only in the build environment, never in config.
        // SDK error delivery uses the public DSN and does not need this token.
        disableAutoUpload: !process.env.SENTRY_AUTH_TOKEN,
      },
    ],
    './plugins/withPrivateDataBackup.js',
  ],
  extra: {
    automatedBuild: ['true', '1'].includes(process.env.CI || '') || process.env.NODE_ENV === 'test',
    ...(process.env.EAS_PROJECT_ID ? { eas: { projectId: process.env.EAS_PROJECT_ID } } : {}),
  },
};

module.exports = config;
