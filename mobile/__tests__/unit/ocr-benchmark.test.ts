import { score } from '../../test-support/native/runOcrBenchmark';

test('a reference without scorable characters is excluded even if OCR produced text', () => {
  expect(score(' [UNCLEAR]\n ', 'Có chữ')).toBeNull();
  expect(score('', '')).toBeNull();
});

test('empty OCR is still an error for a labelled sample and exact Unicode remains exact', () => {
  expect(score('Điện tử', '')).toEqual({ cer: 1, wer: 1 });
  expect(score('Điện tử [UNCLEAR]', 'Điện\n tử')).toEqual({ cer: 0, wer: 0 });
});
