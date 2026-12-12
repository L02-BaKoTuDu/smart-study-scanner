import * as Sentry from '@sentry/react-native';
import { registerRootComponent } from 'expo';

import App from './App';

// Expo statically inlines EXPO_PUBLIC_* variables into the JS bundle.
const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN?.trim();

if (dsn) {
  Sentry.init({
    dsn,
    environment:
      process.env.EXPO_PUBLIC_APP_ENV || (__DEV__ ? 'development' : 'production'),
    // Keep the SDK's native release/dist detection: installed package, version,
    // and build number stay aligned with its native source-map upload tooling.
    sendDefaultPii: false,
    enableAutoSessionTracking: false,
    enableAutoPerformanceTracing: false,
    enableUserInteractionTracing: false,
    enableCaptureFailedRequests: false,
    enableLogs: false,
    attachScreenshot: false,
    attachViewHierarchy: false,
    tracePropagationTargets: [],
    maxBreadcrumbs: 0,
    beforeBreadcrumb: () => null,
    integrations: (defaults) =>
      defaults.filter(
        (integration) => !['Breadcrumbs', 'HttpContext'].includes(integration.name),
      ),
    beforeSend(event) {
      // Keep error/stack and device diagnostics, without request or user payloads.
      delete event.user;
      delete event.request;
      delete event.extra;
      delete event.breadcrumbs;
      return event;
    },
  });
}

registerRootComponent(
  dsn
    ? Sentry.wrap(App, {
        touchEventBoundaryProps: {
          maxComponentTreeSize: 0,
          enableRageTapDetection: false,
          extractTextFromChildren: false,
        },
      })
    : App,
);
