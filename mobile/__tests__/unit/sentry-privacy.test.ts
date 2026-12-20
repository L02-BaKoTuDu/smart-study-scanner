import type { ReactNativeOptions } from '@sentry/react-native';
import { createEntryMonitoring, type EntrySdk } from '../../src/bootstrap/createEntryMonitoring';
import { monitoringPolicy } from '../../src/core/infrastructure/monitoring/monitoringPolicy';

jest.mock('@sentry/react-native',() => ({ init:jest.fn(),wrap:jest.fn((component) => component),getClient:jest.fn(),logger:{ info:jest.fn(),warn:jest.fn() } }));
jest.mock('expo',() => ({ registerRootComponent:jest.fn() }));
jest.mock('expo-constants',() => ({ __esModule:true,default:{ expoConfig:{ extra:{} } } }));
jest.mock('expo-router/entry',() => { jest.requireMock('expo').registerRootComponent('router-root'); return {}; });

const originalDsn=process.env.EXPO_PUBLIC_SENTRY_DSN;
afterEach(() => { if (originalDsn===undefined) delete process.env.EXPO_PUBLIC_SENTRY_DSN; else process.env.EXPO_PUBLIC_SENTRY_DSN=originalDsn; });
test.each([undefined,'',' \n\t ','https://public@example.invalid/1'])('entry registers Router exactly once and never initializes an unapproved/test client (%p)',(dsn) => {
  if (dsn===undefined) delete process.env.EXPO_PUBLIC_SENTRY_DSN; else process.env.EXPO_PUBLIC_SENTRY_DSN=dsn;
  jest.isolateModules(() => {
    const sdk=jest.requireMock('@sentry/react-native'), register=jest.requireMock('expo').registerRootComponent;
    jest.requireActual('../../index');
    expect(sdk.init).not.toHaveBeenCalled(); expect(sdk.wrap).not.toHaveBeenCalled();
    expect(register).toHaveBeenCalledTimes(1); expect(register).toHaveBeenCalledWith('router-root');
  });
});

function ready() {
  const policy=monitoringPolicy({ mode:'monitoring-verification',dsn:' https://public@example.invalid/1 ',consent:true,privacyReady:true,accountReady:true,automated:false });
  const init=jest.fn<void,[ReactNativeOptions]>(), info=jest.fn(), warn=jest.fn(), wrap=jest.fn((component) => component);
  const sdk:EntrySdk={ init,logger:{ info,warn },wrap,getClient:() => ({ getOptions:() => ({ release:'verified-package@1+1' }),getSdkMetadata:() => ({ sdk:{ name:'sentry.javascript.react-native',version:'8.28.1' } }) }) };
  return { policy,sdk,init,info,warn,wrap };
}
test('only a simulated fully approved boundary enables manual JS Logs and retains unrelated opt-outs',() => {
  const s=ready(); createEntryMonitoring(s.policy,true,s.sdk);
  expect(s.init).toHaveBeenCalledTimes(1);
  const options=s.init.mock.calls[0][0];
  expect(options).toMatchObject({ dsn:'https://public@example.invalid/1',environment:'monitoring-verification',sendDefaultPii:false,
    enableAutoSessionTracking:false,enableAutoPerformanceTracing:false,enableUserInteractionTracing:false,enableCaptureFailedRequests:false,
    enableLogs:true,logsOrigin:'js',enableAutoConsoleLogs:false,attachScreenshot:false,attachViewHierarchy:false,tracePropagationTargets:[],maxBreadcrumbs:0 });
  expect(options.beforeBreadcrumb?.({ message:'private sentinel' },{})).toBeNull();
  if (typeof options.integrations!=='function') throw new Error('Expected explicit integration filter');
  expect(options.integrations([{ name:'Breadcrumbs' },{ name:'HttpContext' },{ name:'ConsoleLogs' },{ name:'NativeLogs' },{ name:'Dedupe' }])).toEqual([{ name:'Dedupe' }]);
});
test('diagnostic hook removes private request/scope payloads',async () => {
  const s=ready(); createEntryMonitoring(s.policy,true,s.sdk);
  const options=s.init.mock.calls[0][0];
  const event={ type:undefined,message:'Safe diagnostic',user:{ email:'sentinel@example.invalid' },request:{ url:'https://private.invalid/?q=sentinel' },extra:{ title:'private-title' },breadcrumbs:[{ message:'private-ocr' }] };
  expect(await options.beforeSend?.(event,{})).toEqual({ type:undefined,message:'Safe diagnostic' });
});
test('log hook rejects unknown data and reconstructs approved metadata only',() => {
  const s=ready(); createEntryMonitoring(s.policy,true,s.sdk);
  const hook=s.init.mock.calls[0][0].beforeSendLog;
  const attributes={ source:'gallery','sentry.environment':'monitoring-verification','sentry.release':'verified-package@1+1','sentry.sdk.name':'sentry.javascript.react-native','sentry.sdk.version':'8.28.1' };
  expect(hook?.({ level:'info',message:'document.saved',attributes })).toEqual({ level:'info',message:'document.saved',attributes });
  expect(hook?.({ level:'info',message:'document.saved',attributes:{ ...attributes,document_id:'private-sentinel' } })).toBeNull();
  expect(hook?.({ level:'info',message:'document.saved',attributes:{ ...attributes,'sentry.environment':'evaluation' } })).toBeNull();
  expect(hook?.({ level:'warn',message:'document.saved',attributes })).toBeNull();
});
test('unverified wire, SDK initialization failure and root-wrapper failure cannot break the app',() => {
  const s=ready(), root=() => null;
  expect(createEntryMonitoring(s.policy,false,s.sdk).wrapRoot(root)).toBe(root); expect(s.init).not.toHaveBeenCalled();
  s.init.mockImplementationOnce(() => { throw new Error('private SDK failure'); });
  expect(createEntryMonitoring(s.policy,true,s.sdk).wrapRoot(root)).toBe(root);
  s.wrap.mockImplementationOnce(() => { throw new Error('wrap failure'); });
  expect(createEntryMonitoring(s.policy,true,s.sdk).wrapRoot(root)).toBe(root);
});

test('approved entry transport uses an explicitly injected request port without a global fetch override',async()=>{
  const s=ready(),request=jest.fn<ReturnType<typeof fetch>,Parameters<typeof fetch>>(async()=>({status:200,headers:{get:()=>null}} as unknown as Response));
  createEntryMonitoring(s.policy,true,{...s.sdk,transportRequest:request});
  const options=s.init.mock.calls[0][0],transport=options.transport!({url:'https://example.invalid/api/1/envelope/',recordDroppedEvent:jest.fn()});
  await transport.send([{},[[{type:'log'},{items:[{timestamp:1,level:'info',body:'document.saved',attributes:{source:{type:'string',value:'gallery'}}}]}]]] as unknown as import('@sentry/core').Envelope);
  expect(request).toHaveBeenCalledTimes(1);expect(request.mock.calls[0][1]?.body).toContain('document.saved');
  expect(options).toMatchObject({enableNative:false,enableNativeNagger:false,sendClientReports:false});
});
