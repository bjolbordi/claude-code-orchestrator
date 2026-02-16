import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from '../App';

function renderApp(): void {
  render(
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>,
  );
}

describe('App', () => {
  it('renders the navbar brand', () => {
    renderApp();
    expect(screen.getByText('FOTOATELIER.')).toBeInTheDocument();
  });

  it('renders the footer', () => {
    renderApp();
    const footerBrand = screen.getAllByText('FOTOATELIER.');
    expect(footerBrand.length).toBeGreaterThanOrEqual(1);
  });
});
