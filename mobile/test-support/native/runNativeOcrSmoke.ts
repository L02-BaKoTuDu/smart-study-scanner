import { Asset } from 'expo-asset';
import type { StoredImageRef } from '../../src/core/contracts/images';
import { PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { randomIds } from '../../src/core/infrastructure/randomIds';
import { createNativeOcrModule } from '../../src/features/ocr/native-module';
import englishAsset from '../fixtures/ocr/english.png';
import vietnameseAsset from '../fixtures/ocr/vietnamese.png';
import blankAsset from '../fixtures/ocr/blank.png';

type Fixture = { kind: 'english' | 'vietnamese' | 'blank'; image: StoredImageRef };
let prepared: { files: PrivateImageFiles; fixtures: Fixture[] } | undefined;
const active = { isCancelled: () => false };
const canonical = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
function check(value: unknown): asserts value { if (!value) throw new Error('NativeOcrProbeFailed'); }

/** Asset preparation cannot create an OCR engine or initialize ML Kit. */
export async function prepareNativeOcrFixtures() {
  if (prepared) {
    for (const fixture of prepared.fixtures) await prepared.files.removeStored(fixture.image, async () => false);
    prepared = undefined;
  }
  const files = new PrivateImageFiles(randomIds, 'verification-ocr');
  const fixtures: Fixture[] = [];
  const assets = [
    { kind: 'english' as const, module: englishAsset },
    { kind: 'vietnamese' as const, module: vietnameseAsset },
    { kind: 'blank' as const, module: blankAsset },
  ];
  try {
    for (const source of assets) {
      const asset = await Asset.fromModule(source.module).downloadAsync();
      check(asset.localUri);
      const draft = await files.stage(asset.localUri, { width: 1000, height: 420, mimeType: 'image/png' });
      const promoted = await files.promote(draft, randomIds.next(), 1);
      try { fixtures.push({ kind: source.kind, image: promoted.image }); }
      finally { promoted.release(); }
      check(files.discardDraft(draft));
    }
    prepared = { files, fixtures };
    return { passed: fixtures.length, total: 3 };
  } catch {
    for (const fixture of fixtures) await files.removeStored(fixture.image, async () => false);
    throw new Error('NativeOcrFixturesUnavailable');
  }
}

/** First call is intentionally separate from preparation for fresh-offline checks. */
export async function runNativeOcrSmoke() {
  check(prepared);
  const { files, fixtures } = prepared;
  prepared = undefined;
  const module = createNativeOcrModule(files);
  const times: number[] = [];
  let passed = 0, englishChars = 0, vietnameseChars = 0;
  try {
    for (const fixture of fixtures) {
      const started = performance.now();
      const result = await module.engine.recognize({ image: fixture.image, script: 'latin' }, active);
      times.push(performance.now() - started);
      check(result.ok);
      const text = canonical(result.value.text);
      if (fixture.kind === 'english') {
        check(text.includes('smart study scanner') && text.includes('library document 12345'));
        englishChars = result.value.text.length;
      } else if (fixture.kind === 'vietnamese') {
        check(text.includes('ky thuat dien tu') && text.includes('tai lieu hoc tap') && text.includes('nhan dang chu ngoai tuyen'));
        vietnameseChars = result.value.text.length;
      } else check(text === '');
      passed += 1;
    }
    const missing = await module.engine.recognize({ image: { ...fixtures[0].image, key: 'missing_native_probe' }, script: 'latin' }, active);
    check(!missing.ok && missing.error.code === 'UnsupportedInput'); passed += 1;
    const cancelled = await module.engine.recognize({ image: fixtures[0].image, script: 'latin' }, { isCancelled: () => true });
    check(!cancelled.ok && cancelled.error.code === 'Unavailable'); passed += 1;
    for (let repeat = 0; repeat < 5; repeat += 1) {
      const started = performance.now();
      const result = await module.engine.recognize({ image: fixtures[0].image, script: 'latin' }, active);
      times.push(performance.now() - started);
      check(result.ok && canonical(result.value.text).includes('smart study scanner'));
    }
    passed += 1;
    await module.dispose();
    const disposed = await module.engine.recognize({ image: fixtures[0].image, script: 'latin' }, active);
    check(!disposed.ok && disposed.error.code === 'Unavailable'); passed += 1;
  } catch { throw new Error(`NativeOcrProbe${passed + 1}`); }
  finally {
    await module.dispose();
    for (const fixture of fixtures) check(await files.removeStored(fixture.image, async () => false));
  }
  passed += 1; // Cleanup after disposal proves no reader lease remains held.
  times.sort((a, b) => a - b);
  return { passed, total: 8, englishChars, vietnameseChars, medianMs: Math.round(times[Math.floor(times.length / 2)]), engine: module.engine.descriptor };
}
