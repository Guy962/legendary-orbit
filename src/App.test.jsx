import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders JarvisEdu app header', () => {
  render(<App />);
  const heading = screen.getByText(/JarvisEdu — Prototype/i);
  expect(heading).toBeDefined();
});

test('renders login form when not authenticated', () => {
  render(<App />);
  const loginHeading = screen.getByText(/Se connecter/i);
  expect(loginHeading).toBeDefined();
});

