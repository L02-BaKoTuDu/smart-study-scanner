import type { ReactNativeOptions } from '@sentry/react-native';

jest.mock('@sentry/react-native', () => ({ init: jest.fn(), wrap: jest.fn((component) => component) }));
jest.mock('expo', () => ({ registerRootComponent: jest.fn() }));
jest.mock('../../App', () => ({ __esModule: true, default: jest.fn(() => null) }));

const originalDsn = process.env.EXPO_PUBLIC_SENTRY_DSN;
const originalEnvironment = process.env.EXPO_PUBLIC_APP_ENV;

afterEach(() => {
  if (originalDsn === undefined) delete process.env.EXPO_PUBLIC_SENTRY_DSN;
  else process.env.EXPO_PUBLIC_SENTRY_DSN = originalDsn;
  if (originalEnvironment === undefined) delete process.env.EXPO_PUBLIC_APP_ENV;
  else process.env.EXPO_PUBLIC_APP_ENV = originalEnvironment;
});

function loadEntry(dsn?: string, environment?: string, dev = false) {
  if (dsn === undefined) delete process.env.EXPO_PUBLIC_SENTRY_DSN;
  else process.env.EXPO_PUBLIC_SENTRY_DSN = dsn;
  if (environment === undefined) delete process.env.EXPO_PUBLIC_APP_ENV;
  else process.env.EXPO_PUBLIC_APP_ENV = environment;
  Object.defineProperty(globalThis, '__DEV__', { value: dev, configurable: true, writable: true });
  let loaded!: {
    sdk: { init: jest.Mock<void, [ReactNativeOptions]>; wrap: jest.Mock };
    register: jest.Mock;
    app: unknown;
  };
  jest.isolateModules(() => {
    const sdk = jest.requireMock('@sentry/react-native');
    const register = jest.requireMock('expo').registerRootComponent;
    const app = jest.requireMock('../../App').default;
    jest.requireActual('../../index');
    loaded = { sdk, register, app };
  });
  return loaded;
}

test.each([undefined, '', ' \n\t '])('missing/blank DSN (%p) never initializes or wraps Sentry', (dsn) => {
  const { sdk, register, app } = loadEntry(dsn);
  expect(sdk.init).not.toHaveBeenCalled();
  expect(sdk.wrap).not.toHaveBeenCalled();
  expect(register).toHaveBeenCalledTimes(1);
  expect(register).toHaveBeenCalledWith(app);
});

test.each([
  [false, undefined, 'production'],
  [true, undefined, 'development'],
  [false, 'monitoring-verification', 'monitoring-verification'],
])('configured DSN uses the selected build environment', (dev, environment, expected) => {
  const { sdk, register, app } = loadEntry(' https://public@example.invalid/1 ', environment, dev);
  expect(sdk.init).toHaveBeenCalledTimes(1);
  expect(sdk.init.mock.calls[0][0]).toMatchObject({ dsn: 'https://public@example.invalid/1', environment: expected });
  expect(sdk.wrap).toHaveBeenCalledWith(app, {
    touchEventBoundaryProps: { maxComponentTreeSize: 0, enableRageTapDetection: false, extractTextFromChildren: false },
  });
  expect(register).toHaveBeenCalledTimes(1);
});

test('retains opt-out defaults for automatic collection', () => {
  const { sdk } = loadEntry('https://public@example.invalid/1');
  const options = sdk.init.mock.calls[0][0];
  expect(options).toMatchObject({
    sendDefaultPii: false, enableAutoSessionTracking: false, enableAutoPerformanceTracing: false,
    enableUserInteractionTracing: false, enableCaptureFailedRequests: false, enableLogs: false,
    attachScreenshot: false, attachViewHierarchy: false, tracePropagationTargets: [], maxBreadcrumbs: 0,
  });
  expect(options.beforeBreadcrumb?.({ message: 'private sentinel' }, {})).toBeNull();
});

test('removes private scope/request payloads before handing an event to the mocked SDK', () => {
  const { sdk } = loadEntry('https://public@example.invalid/1');
  const options = sdk.init.mock.calls[0][0];
  const event = {
    type: undefined,
    message: 'Safe diagnostic', user: { email: 'sentinel@example.invalid' },
    request: { url: 'https://private.invalid/?q=private-sentinel' },
    extra: { title: 'private-title-sentinel' }, breadcrumbs: [{ message: 'private-ocr-sentinel' }],
  };
  const sanitized = options.beforeSend?.(event, {});
  expect(sanitized).toEqual({ type: undefined, message: 'Safe diagnostic' });
  expect(JSON.stringify(sanitized)).not.toContain('private-');
});

test('excludes automatic breadcrumb and HTTP context integrations', () => {
  const { sdk } = loadEntry('https://public@example.invalid/1');
  const integrations = sdk.init.mock.calls[0][0].integrations;
  expect(typeof integrations).toBe('function');
  if (typeof integrations !== 'function') throw new Error('Expected integration filter');
  expect(integrations([{ name: 'Breadcrumbs' }, { name: 'Dedupe' }, { name: 'HttpContext' }])).toEqual([{ name: 'Dedupe' }]);
});
