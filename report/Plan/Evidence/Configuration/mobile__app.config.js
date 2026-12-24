/** @type {import('expo/config').ExpoConfig} */
const config = {
  name: 'Smart Study Scanner',
  icon: './assets/brand/app-logo.png',
  slug: 'smart-study-scanner',
  version: '1.0.0',
  scheme: 'smart-study-scanner',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  platforms: ['android'],
  android: {
    adaptiveIcon: { foregroundImage: './assets/brand/app-logo.png', backgroundColor: '#f1f5f9' },
    package: 'com.smartstudyscanner.mobile',
    versionCode: 1,
    allowBackup: false,
    blockedPermissions: ['android.permission.RECORD_AUDIO', 'android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE', 'android.permission.READ_MEDIA_IMAGES', 'android.permission.READ_MEDIA_VIDEO', 'android.permission.READ_MEDIA_VISUAL_USER_SELECTED'],
  },
  plugins: [
    ['expo-camera', { recordAudioAndroid: false, microphonePermission: false, barcodeScannerEnabled: false }],
    './plugins/withStillCamera.js',
    ['expo-image-picker', { microphonePermission: false }],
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
