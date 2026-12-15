import { createOcrModule } from '../../src/features/ocr/module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('normal engine always reports unavailable without recognition or no_text success',async () => {
  const { engine }=createOcrModule();
  const input={ image:{ kind:'stored' as const,key:'fixture',width:10,height:20,mimeType:'image/png' as const },script:'latin' as const };
  expect(engine.descriptor.id).toBe('placeholder-unavailable');
  for(const cancelled of [false,true]) expect(await engine.recognize(input,{ isCancelled:()=>cancelled })).toEqual({ ok:false,error:{ code:'Unavailable' } });
});
test('normal module and placeholder have no native, Fake, or verification import',() => {
  for(const file of ['src/features/ocr/module.ts','src/features/ocr/data/PlaceholderOcrEngine.ts','src/bootstrap/createApplication.ts']) {
    const source=readFileSync(resolve(__dirname,'../..',file),'utf8');
    expect(source).not.toMatch(/from\s+['"][^'"]*(?:GoogleMlKit|native-module|production-module|test-support|FakeOcr)/);
    expect(source).not.toMatch(/requireNativeModule|EXPO_PUBLIC_OCR_ENGINE/);
  }
});
