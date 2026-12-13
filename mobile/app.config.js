/** @type {import('expo/config').ExpoConfig} */
const config = {
  name: 'Smart Study Scanner',
  slug: 'smart-study-scanner',
  version: '1.0.0',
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
  ...(process.env.EAS_PROJECT_ID
    ? { extra: { eas: { projectId: process.env.EAS_PROJECT_ID } } }
    : {}),
};

module.exports = config;
