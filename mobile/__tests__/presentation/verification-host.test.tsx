import { render, screen, fireEvent } from '@testing-library/react-native';
import { VerificationApp } from '../../test-support/native/VerificationApp';
import { runStorageSmoke } from '../../test-support/native/runStorageSmoke';

jest.mock('../../test-support/native/runStorageSmoke', () => ({ runStorageSmoke: jest.fn(), verifyStorageRestart: jest.fn() }));

test('labelled host runs the controlled OCR contract checks', async () => {
  await render(<VerificationApp />);
  expect(screen.getByRole('header', { name: 'Verification • Fake OCR' })).toBeVisible();
  expect(screen.getByText('Debug test app • No telemetry • No native OCR')).toBeVisible();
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
