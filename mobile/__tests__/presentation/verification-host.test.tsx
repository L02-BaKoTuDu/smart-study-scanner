import { render, screen, fireEvent } from '@testing-library/react-native';
import { VerificationApp } from '../../test-support/native/VerificationApp';

test('labelled host runs the controlled OCR contract checks', async () => {
  await render(<VerificationApp />);
  expect(screen.getByRole('header', { name: 'Verification • Fake OCR' })).toBeVisible();
  expect(screen.getByText('Debug test app • No telemetry • No native OCR')).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Run OCR contract checks' }));
  expect(await screen.findByText('PASS 3/3: success, no text, failure')).toBeVisible();
});
