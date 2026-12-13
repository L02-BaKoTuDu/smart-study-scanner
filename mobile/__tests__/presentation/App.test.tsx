import { render, screen } from '@testing-library/react-native';
import App from '../../App';

test('renders the accessible baseline without a network or monitoring dependency', async () => {
  await render(<App />);
  expect(screen.getByRole('header', { name: 'Smart Study Scanner' })).toBeOnTheScreen();
  expect(screen.getByText('Your study companion.')).toBeVisible();
});
