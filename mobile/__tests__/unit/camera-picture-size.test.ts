import { cameraPictureSize } from '../../src/features/capture/presentation/cameraPictureSize';

test('Redmi default 4640x3472 is rejected; largest supported camera size is retained',()=>{
  expect(cameraPictureSize(['1920x1080','4640x3472','4000x3000','640x480'])).toBe('4000x3000');
});
test('exact 16MP is supported, portrait dimensions work, invalid or oversized-only lists fail closed',()=>{
  expect(cameraPictureSize(['4000x4000','3000x4000'])).toBe('4000x4000');
  expect(cameraPictureSize(['0x100','-1x200','4000x4001','NaN','9999999x1'])).toBeUndefined();
  expect(cameraPictureSize([])).toBeUndefined();
});
