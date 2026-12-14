import { render, screen, fireEvent } from '@testing-library/react-native';
import { Asset } from 'expo-asset';
import { createNativeOcrModule } from '../../src/features/ocr/native-module';
import { VerificationApp } from '../../test-support/native/VerificationApp';

// Import the REAL native-probe driver so accidental eager factory/preparation
// calls fail this test. Only platform entry points are deterministic doubles.
jest.mock('expo-file-system', () => jest.requireActual('../support/FakeFiles'));
jest.mock('expo-asset', () => ({ Asset: { fromModule: jest.fn() } }));
jest.mock('../../src/features/ocr/native-module', () => ({ createNativeOcrModule: jest.fn(() => { throw new Error('Native OCR forbidden in Fake flow'); }) }));
jest.mock('../../test-support/native/runStorageSmoke', () => ({ runStorageSmoke: jest.fn(), verifyStorageRestart: jest.fn() }));
jest.mock('../../test-support/native/runSaveSmoke', () => ({ runSaveSmoke: jest.fn(), runSaveRestartSmoke: jest.fn() }));

test('real verification composition can render and run Fake OCR without touching native factory or fixtures', async () => {
  await render(<VerificationApp />);
  await fireEvent.press(screen.getByRole('button', { name: 'Run OCR contract checks' }));
  expect(await screen.findByText('PASS 3/3: success, no text, failure')).toBeVisible();
  expect(createNativeOcrModule).not.toHaveBeenCalled();
  expect(Asset.fromModule).not.toHaveBeenCalled();
// This exercises the real Expo composition/renderer, not a latency requirement.
// Keep a bounded allowance for native builds contending on the Windows host.
}, 15_000);
