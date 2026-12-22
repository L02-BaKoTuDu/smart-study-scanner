import { GoogleMlKitOcrEngine } from '../../src/features/ocr/data/GoogleMlKitOcrEngine';
import { ProcessOcr } from '../../src/features/ocr/domain/ProcessOcr';
import { observeOcrPorts } from '../../src/features/ocr/application/OcrTelemetryObserver';
import { ForegroundOcrRunner } from '../../src/features/ocr/application/ForegroundOcrRunner';
import { InMemoryOcrWork } from '../../test-support/library/InMemoryOcrWork';
import { fixtureClaim, fixtureOwner } from '../../test-support/ocr/fixtures';
import { FakeTelemetry } from '../../test-support/monitoring/FakeTelemetry';
import { deferred } from '../../test-support/testing/deferred';

// Real engine adapter + application worker/observer, native recognizer and storage
// are controlled ports. This does not assert device ML Kit or native SQLite.
test.each(['Private recognized text',''])('ML Kit adapter integrates terminal outcome without sending recognized text (%p)', async text => {
  const claim=fixtureClaim(), release=jest.fn(), work=new InMemoryOcrWork([claim]);
  const engine=new GoogleMlKitOcrEngine({lease:async()=>({uri:'file:///private/input.png',release})},()=>({recognize:async()=>text}));
  const telemetry=new FakeTelemetry();
  const observed=observeOcrPorts({engine,work,telemetry,monotonic:{nowMs:()=>10}});
  const runner=new ForegroundOcrRunner(new ProcessOcr(observed.engine,observed.work),work,{subscribe:()=>()=>undefined},fixtureOwner);
  await runner.start({initiallyActive:true}); await runner.settled(); await runner.stop(); await engine.dispose();
  expect(release).toHaveBeenCalledTimes(1);
  expect(telemetry.events.map(e=>e.name)).toEqual(['ocr.started','ocr.completed']);
  expect(telemetry.events[1].attributes).toMatchObject({engine:'mlkit_latin',outcome:text?'recognized':'no_text'});
  expect(JSON.stringify(telemetry.events)).not.toMatch(/Private recognized text|private\/input/);
});

test('stop awaits native work, releases its lease and suppresses a cancelled terminal event', async () => {
  const native=deferred<string>(), entered=deferred<void>(), release=jest.fn();
  const engine=new GoogleMlKitOcrEngine({lease:async()=>({uri:'file:///private/input.png',release})},()=>({recognize:()=>{entered.resolve();return native.promise;}}));
  const work=new InMemoryOcrWork([fixtureClaim()]),telemetry=new FakeTelemetry();
  const observed=observeOcrPorts({engine,work,telemetry,monotonic:{nowMs:()=>10}});
  const runner=new ForegroundOcrRunner(new ProcessOcr(observed.engine,observed.work),work,{subscribe:()=>()=>undefined},fixtureOwner);
  await runner.start({initiallyActive:true}); await entered.promise;
  const stopped=runner.stop(); expect(release).not.toHaveBeenCalled();
  native.resolve('private late text'); await stopped; await engine.dispose();
  expect(release).toHaveBeenCalledTimes(1);
  expect(telemetry.events.map(e=>e.name)).toEqual(['ocr.started']);
});
