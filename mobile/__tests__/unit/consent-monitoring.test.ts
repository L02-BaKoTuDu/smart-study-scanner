import { ConsentMonitoring } from '../../src/bootstrap/ConsentMonitoring';
import { integratedMonitoringTarget } from '../../src/bootstrap/integratedMonitoringTarget';
import { deferred } from '../../test-support/testing/deferred';

const event={name:'ocr.started' as const,attributes:{engine:'mlkit_latin' as const}};
test('default refusal never initializes SDK or forwards events; explicit opt-in and withdrawal are immediate',async()=>{
  const emit=jest.fn(),close=jest.fn(async()=>undefined),stop=jest.fn(),start=jest.fn(async()=>({telemetry:{emit},close}));
  const c=new ConsentMonitoring({ready:true,start,stopRequests:stop});
  c.telemetry.emit(event);await c.setConsent(false);
  expect(start).not.toHaveBeenCalled();expect(emit).not.toHaveBeenCalled();
  await c.setConsent(true);c.telemetry.emit(event);expect(emit).toHaveBeenCalledTimes(1);
  const withdrawing=c.setConsent(false);c.telemetry.emit(event);
  expect(stop).toHaveBeenCalled();expect(c.getSnapshot().enabled).toBe(false);
  expect(emit).toHaveBeenCalledTimes(1);await withdrawing;expect(close).toHaveBeenCalledTimes(1);
});
test('withdrawal during initialization closes stale SDK without enabling or forwarding',async()=>{
  const port=deferred<{telemetry:{emit:jest.Mock};close:jest.Mock}>(),emit=jest.fn(),close=jest.fn(async()=>undefined);
  const c=new ConsentMonitoring({ready:true,start:()=>port.promise,stopRequests:jest.fn()});
  const pending=c.setConsent(true);await Promise.resolve();await c.setConsent(false);
  port.resolve({telemetry:{emit},close});await pending;c.telemetry.emit(event);
  expect(c.getSnapshot()).toMatchObject({consent:false,enabled:false,busy:false});expect(emit).not.toHaveBeenCalled();expect(close).toHaveBeenCalledTimes(1);
});
test('unavailable build or failed SDK never affects document telemetry caller',async()=>{
  const start=jest.fn(async()=>{throw Error('private native path');});
  const unavailable=new ConsentMonitoring({ready:false,start,stopRequests:jest.fn()});
  await unavailable.setConsent(true);expect(start).not.toHaveBeenCalled();
  const c=new ConsentMonitoring({ready:true,start,stopRequests:jest.fn()});await c.setConsent(true);
  expect(()=>c.telemetry.emit(event)).not.toThrow();expect(c.getSnapshot()).toMatchObject({enabled:false,error:true,busy:false});
  expect(JSON.stringify(c.getSnapshot())).not.toContain('private');
});
test('build approval binds normal identity/release and refuses automated/test/old or wrong-project targets',()=>{
  const config={version:'1.0.0-m7.7',android:{package:'com.smartstudyscanner.mobile',versionCode:7},extra:{automatedBuild:false,monitoringReviewed:true,monitoringAudit:true}};
  const input={config,dsn:'https://public@o0.ingest.us.sentry.io/4512627430522880',automated:false};
  expect(integratedMonitoringTarget(input)).toMatchObject({release:'com.smartstudyscanner.mobile@1.0.0-m7.7+7',dist:'7',environment:'evaluation',audit:true});
  for(const changed of [{...input,automated:true},{...input,dsn:'https://public@other.invalid/4512627430522880'},{...input,dsn:input.dsn.replace('4512627430522880','1')},{...input,config:{...config,android:{...config.android,package:config.android.package+'.test'}}},{...input,config:{...config,extra:{...config.extra,monitoringReviewed:false}}},{...input,config:{...config,android:{...config.android,versionCode:6}}}])expect(integratedMonitoringTarget(changed)).toBeNull();
});
