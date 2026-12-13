import { validateTelemetryEvent } from '../../src/core/infrastructure/monitoring/validateTelemetryEvent';
import { filterManualLog } from '../../src/core/infrastructure/monitoring/filterManualLog';
import { monitoringPolicy } from '../../src/core/infrastructure/monitoring/monitoringPolicy';
import { SentryTelemetry } from '../../src/core/infrastructure/monitoring/SentryTelemetry';
import { FakeTelemetry } from '../../test-support/monitoring/FakeTelemetry';
import type { TelemetryEvent } from '../../src/core/contracts/telemetry';
import { monotonicClock } from '../../src/core/infrastructure/monitoring/monotonicClock';

const approved:TelemetryEvent[]=[
  { name:'document.saved',attributes:{ source:'camera' } },{ name:'document.save_failed',attributes:{ error_code:'storage_full' } },
  { name:'ocr.started',attributes:{ engine:'mlkit_latin' } },{ name:'ocr.completed',attributes:{ engine:'mlkit_latin',duration_ms:1.5,outcome:'no_text' } },
  { name:'ocr.failed',attributes:{ engine:'mlkit_latin',duration_ms:0,error_code:'recognition_failed' } },{ name:'ocr.retried' },
  { name:'search.performed',attributes:{ duration_ms:20,result_count:0,scope:'global' } },
  { name:'catalog.import_completed',attributes:{ imported_count:1 } },{ name:'catalog.import_failed',attributes:{ error_code:'database_unavailable' } },
];
test.each(approved)('accepts exactly the approved event $name',(event) => { expect(validateTelemetryEvent(event)?.name).toBe(event.name); });
test.each([
  null,{}, { name:'route.opened',attributes:{} },{ name:'ocr.retried',attributes:{} },
  { name:'document.saved',attributes:{ source:'remote' } },{ name:'document.saved',attributes:{ source:'gallery',title:'private-sentinel' } },
  { name:'ocr.completed',attributes:{ engine:'mlkit_latin',duration_ms:-1,outcome:'recognized' } },
  { name:'ocr.completed',attributes:{ engine:'mlkit_latin',duration_ms:Infinity,outcome:'recognized' } },
  { name:'ocr.completed',attributes:{ engine:'mlkit_latin',duration_ms:86_400_001,outcome:'recognized' } },
  { name:'search.performed',attributes:{ duration_ms:NaN,result_count:0,scope:'global' } },
  { name:'search.performed',attributes:{ duration_ms:1,result_count:0.5,scope:'global' } },
  { name:'catalog.import_completed',attributes:{ imported_count:0 } },
])('rejects unapproved names, fields and numeric samples (%p)',(event) => { expect(validateTelemetryEvent(event)).toBeNull(); });
test('rejects accessors and symbols without evaluating private values',() => {
  const getter=jest.fn(() => 'document.saved');
  expect(validateTelemetryEvent({ get name() { return getter(); },attributes:{ source:'gallery' } })).toBeNull(); expect(getter).not.toHaveBeenCalled();
  expect(validateTelemetryEvent({ name:'document.saved',attributes:{ source:'gallery',[Symbol('private')]:1 } })).toBeNull();
});
test('fake engine is recorded only by FakeTelemetry, never the remote adapter',() => {
  const event:TelemetryEvent={ name:'ocr.started',attributes:{ engine:'fake' } }, fake=new FakeTelemetry(), info=jest.fn();
  fake.emit(event); new SentryTelemetry({ info,warn:jest.fn() }).emit(event);
  expect(fake.events).toHaveLength(1); expect(info).not.toHaveBeenCalled();
});
test('SDK throw/rejection is isolated, and fixed messages contain no operation data',async () => {
  const info=jest.fn().mockImplementationOnce(() => { throw new Error('SDK sentinel'); }).mockRejectedValueOnce(new Error('transport sentinel'));
  const telemetry=new SentryTelemetry({ info,warn:jest.fn() });
  expect(() => telemetry.emit(approved[0])).not.toThrow(); expect(() => telemetry.emit(approved[0])).not.toThrow(); await Promise.resolve();
  expect(info).toHaveBeenLastCalledWith('document.saved',{ source:'camera' });
});
test.each(['development','automated','fake','unknown'])('mode %s cannot initialize remote monitoring despite inherited DSN',(mode) => {
  expect(monitoringPolicy({ mode,dsn:'https://public@example.invalid/1',consent:true,privacyReady:true,accountReady:true,automated:false }).enabled).toBe(false);
});
test.each(['consent','privacyReady','accountReady'] as const)('missing %s keeps monitoring off',(key) => {
  const input={ mode:'production',dsn:'https://public@example.invalid/1',consent:true,privacyReady:true,accountReady:true,automated:false };
  input[key]=false; expect(monitoringPolicy(input).enabled).toBe(false);
});
test('SDK metadata cannot smuggle user or trace fields through the callback allowlist',() => {
  const context={ environment:'production',release:'verified',sdkName:'sdk',sdkVersion:'version' };
  expect(filterManualLog({ level:'info',message:'document.saved',attributes:{ source:'camera','user.id':'private' } },context)).toBeNull();
});
test('duration clock preserves fractional performance time independently of epoch time',() => {
  const wall=jest.spyOn(Date,'now').mockReturnValue(1);
  const elapsed=jest.spyOn(performance,'now').mockReturnValueOnce(10).mockReturnValueOnce(10.5);
  expect(monotonicClock.nowMs()).toBe(10); expect(monotonicClock.nowMs()).toBe(10.5);
  expect(wall).not.toHaveBeenCalled(); elapsed.mockRestore(); wall.mockRestore();
});
