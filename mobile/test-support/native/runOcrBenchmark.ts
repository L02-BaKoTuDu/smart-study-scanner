import { Directory, File, Paths } from 'expo-file-system';
import { Image } from 'react-native';
import { PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { randomIds } from '../../src/core/infrastructure/randomIds';
import { createNativeOcrModule } from '../../src/features/ocr/native-module';

/**
 * Real ML Kit benchmark on the KAN-7 labelled corpus.
 *
 * The images and the label JSON are pushed into the app's own document
 * directory by the operator; this probe never generates ground truth. Scoring
 * is normalised edit distance, so it is comparable across runs but is not a
 * human acceptance decision.
 */
type Sample = { id: string; file: string; truth: string; imageType?: string; condition?: string; language?: string };
type Score = { id: string; cer: number; wer: number; ms: number; refChars: number; hypChars: number };

const root = 'verification-ocr-bench';
const active = { isCancelled: () => false };

/** Unicode-correct edit distance over arrays (code points or tokens). */
function distance<T>(a: readonly T[], b: readonly T[]): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[b.length];
}

/** Marker lines and layout whitespace are not recognised content. */
export function normalise(text: string): string {
  return text
    .normalize('NFC')
    .replace(/\[UNCLEAR\]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function score(reference: string, hypothesis: string) {
  const ref = [...normalise(reference)];
  const hyp = [...normalise(hypothesis)];
  const refWords = normalise(reference).split(' ').filter(Boolean);
  const hypWords = normalise(hypothesis).split(' ').filter(Boolean);
  return {
    cer: ref.length ? distance(ref, hyp) / ref.length : 0,
    wer: refWords.length ? distance(refWords, hypWords) / refWords.length : 0,
  };
}

function check(value: unknown): asserts value { if (!value) throw new Error('BenchProbe:input'); }

/**
 * Runs every pushed sample. Returns aggregate quality and timing only: no
 * recognised text or file path leaves the device.
 */
export async function runOcrBenchmark() {
  const directory = new Directory(Paths.document, 'bench');
  if (!directory.exists) throw new Error('BenchProbe:corpus');
  const labelsFile = new File(directory, 'labels.json');
  check(labelsFile.exists);
  const samples: Sample[] = JSON.parse(await labelsFile.text());
  check(Array.isArray(samples) && samples.length > 0);

  const files = new PrivateImageFiles(randomIds, root);
  const module = createNativeOcrModule(files);
  const scores: Score[] = [];
  const failures: string[] = [];
  const groups = new Map<string, number[]>();
  let noText = 0;
  let keywordHits = 0;
  let keywordTotal = 0;
  try {
    for (const sample of samples) {
      const source = new File(directory, sample.file);
      if (!source.exists) { failures.push(`${sample.id}:missing`); continue; }
      let image;
      try {
        const size = await new Promise<{ width: number; height: number }>((resolve, reject) => Image.getSize(source.uri, (width, height) => resolve({ width, height }), reject));
        const draft = await files.stage(source.uri, { width: size.width, height: size.height, mimeType: 'image/jpeg' });
        const promoted = await files.promote(draft, randomIds.next(), 1);
        image = promoted.image;
        promoted.release();
        files.discardDraft(draft);
      } catch { failures.push(`${sample.id}:stage`); continue; }
      const started = performance.now();
      const result = await module.engine.recognize({ image, script: 'latin' }, active);
      const ms = performance.now() - started;
      await files.removeStored(image, async () => false);
      if (!result.ok) { failures.push(`${sample.id}:${result.error.code}`); continue; }
      const scored = score(sample.truth, result.value.text);
      const hypothesis = normalise(result.value.text);
      if (!hypothesis) noText += 1;
      // Keyword recall: distinct 4+ character ground-truth tokens found in the output.
      const keywords = [...new Set(normalise(sample.truth).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word.length >= 4))];
      keywordTotal += keywords.length;
      keywordHits += keywords.filter((word) => hypothesis.toLowerCase().includes(word)).length;
      const group = sample.imageType || 'Unlabelled';
      groups.set(group, [...(groups.get(group) ?? []), scored.cer]);
      scores.push({ id: sample.id, cer: scored.cer, wer: scored.wer, ms, refChars: normalise(sample.truth).length, hypChars: hypothesis.length });
    }
  } finally { await module.dispose(); }

  if (!scores.length) throw new Error(`BenchProbe:none-${failures[0]?.split(':')[1] ?? 'unknown'}`);
  const times = scores.map((sample) => sample.ms).sort((a, b) => a - b);
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const at = (fraction: number) => times[Math.min(times.length - 1, Math.floor(fraction * times.length))];
  const round = (value: number, digits = 3) => Math.round(value * 10 ** digits) / 10 ** digits;
  return {
    samples: scores.length, requested: samples.length, failures: failures.length, noText,
    cer: round(mean(scores.map((sample) => sample.cer))), wer: round(mean(scores.map((sample) => sample.wer))),
    keywordRecall: keywordTotal ? round(keywordHits / keywordTotal) : 0,
    exact: scores.filter((sample) => sample.cer === 0).length,
    medianMs: Math.round(at(0.5)), p95Ms: Math.round(at(0.95)), meanMs: Math.round(mean(times)),
    engine: `${module.engine.descriptor.id} ${module.engine.descriptor.version}`,
    groups: [...groups].map(([name, list]) => `${name}=${round(mean(list), 2)}`).join(','),
    worst: scores.slice().sort((a, b) => b.cer - a.cer).slice(0, 5).map((sample) => `${sample.id}=${round(sample.cer, 2)}`).join(','),
  };
}
