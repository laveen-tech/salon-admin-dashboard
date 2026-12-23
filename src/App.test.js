import { render, screen } from '@testing-library/react';
import App from './App';

test('renders admin sign-in for an unauthenticated visitor', async () => {
  localStorage.clear();
  render(<App />);
  expect(await screen.findByText(/sign in to access the admin dashboard/i)).toBeInTheDocument();
});
