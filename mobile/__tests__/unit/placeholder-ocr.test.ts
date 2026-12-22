import { createOcrModule } from '../../src/features/ocr/placeholder-module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('historical placeholder reports unavailable without fabricated text',async () => {
  const { engine }=createOcrModule();
  const input={ image:{ kind:'stored' as const,key:'fixture',width:10,height:20,mimeType:'image/png' as const },script:'latin' as const };
  expect(engine.descriptor.id).toBe('placeholder-unavailable');
  for(const cancelled of [false,true]) expect(await engine.recognize(input,{ isCancelled:()=>cancelled })).toEqual({ ok:false,error:{ code:'Unavailable' } });
});
test('placeholder factory stays isolated from native and verification imports',() => {
  for(const file of ['src/features/ocr/placeholder-module.ts','src/features/ocr/data/PlaceholderOcrEngine.ts']) {
    const source=readFileSync(resolve(__dirname,'../..',file),'utf8');
    expect(source).not.toMatch(/from\s+['"][^'"]*(?:GoogleMlKit|native-module|production-module|test-support|FakeOcr)/);
    expect(source).not.toMatch(/requireNativeModule|EXPO_PUBLIC_OCR_ENGINE/);
  }
});
