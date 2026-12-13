import { render, screen, fireEvent } from '@testing-library/react-native';
import { VerificationApp } from '../../test-support/native/VerificationApp';
import { runStorageSmoke } from '../../test-support/native/runStorageSmoke';
import { prepareNativeOcrFixtures, runNativeOcrSmoke } from '../../test-support/native/runNativeOcrSmoke';
import { runSaveSmoke } from '../../test-support/native/runSaveSmoke';

jest.mock('../../test-support/native/runStorageSmoke', () => ({ runStorageSmoke: jest.fn(), verifyStorageRestart: jest.fn() }));
jest.mock('../../test-support/native/runNativeOcrSmoke', () => ({ prepareNativeOcrFixtures: jest.fn(), runNativeOcrSmoke: jest.fn() }));
jest.mock('../../test-support/native/runSaveSmoke', () => ({ runSaveSmoke: jest.fn(), runSaveRestartSmoke: jest.fn() }));

test('labelled host runs the controlled OCR contract checks', async () => {
  await render(<VerificationApp />);
  expect(screen.getByRole('header', { name: 'Verification • Fake OCR' })).toBeVisible();
  expect(screen.getByText('Debug test app • App telemetry off • Native OCR only by explicit probe')).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Run OCR contract checks' }));
  expect(await screen.findByText('PASS 3/3: success, no text, failure')).toBeVisible();
});

test.each([
  ['StorageProbe3', 'FAIL: native storage StorageProbe3'],
  ['private path/content-sentinel', 'FAIL: native storage check'],
])('native probe failure UI exposes only safe step metadata (driver mocked)', async (message, expected) => {
  jest.mocked(runStorageSmoke).mockRejectedValueOnce(new Error(message));
  await render(<VerificationApp />);
  await fireEvent.press(screen.getByRole('button', { name: 'Run native storage checks' }));
  expect(await screen.findByText(expected)).toBeVisible();
  expect(screen.queryByText('private path/content-sentinel')).toBeNull();
});

test('native OCR stays disabled until explicit fixture preparation (drivers mocked)', async () => {
  jest.mocked(prepareNativeOcrFixtures).mockResolvedValueOnce({ passed: 3, total: 3 });
  jest.mocked(runNativeOcrSmoke).mockResolvedValueOnce({ passed: 8, total: 8, englishChars: 30, vietnameseChars: 40, medianMs: 200, engine: { id: 'google-mlkit-latin', version: '16.0.1' } });
  await render(<VerificationApp />);
  expect(screen.getByRole('button', { name: 'Run native OCR checks' })).toBeDisabled();
  await fireEvent.press(screen.getByRole('button', { name: 'Prepare native OCR fixtures' }));
  expect(await screen.findByText('PASS fixtures 3/3 (local)')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Run native OCR checks' })).toBeEnabled();
  await fireEvent.press(screen.getByRole('button', { name: 'Run native OCR checks' }));
  expect(await screen.findByText('PASS native OCR 8/8; chars 30/40; median 200ms')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Run native OCR checks' })).toBeDisabled();
});

test('public Save probe failure exposes only safe stage and successful retry metadata', async () => {
  jest.mocked(runSaveSmoke).mockRejectedValueOnce(new Error('private path/title sentinel')).mockResolvedValueOnce({ passed:7,total:7 });
  await render(<VerificationApp />);
  await fireEvent.press(screen.getByRole('button',{ name:'Run public Save checks' }));
  expect(await screen.findByText('FAIL: public Save check')).toBeVisible();
  expect(screen.queryByText('private path/title sentinel')).toBeNull();
  await fireEvent.press(screen.getByRole('button',{ name:'Run public Save checks' }));
  expect(await screen.findByText('PASS public Save 7/7 (native)')).toBeVisible();
});
