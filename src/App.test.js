import { render, screen } from '@testing-library/react';
import App from './App';

test('mounts the game with its default range', () => {
  render(<App />);

  const track = screen.getByRole('progressbar');
  expect(track).toHaveAttribute('aria-valuemin', '0');
  expect(track).toHaveAttribute('aria-valuemax', '10');
  expect(
    screen.getByRole('heading', { name: 'Hit the Target' })
  ).toBeInTheDocument();
});
