import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import ProgressBar from '../ProgressBar';

describe('ProgressBar', () => {
  it('exposes a bar as a progressbar with its values', () => {
    render(<ProgressBar progressBarNumerator={13} progressBarDenominator={47} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '47');
    expect(bar).toHaveAttribute('aria-valuenow', '13');
    expect(bar).toHaveAttribute('aria-valuetext', '13 of 47');
  });

  it('renders an empty bar for a zero denominator', () => {
    render(<ProgressBar progressBarNumerator={5} progressBarDenominator={0} />);
    const fill = screen.getByTestId('progress-fill');
    expect(getComputedStyle(fill).width).toBe('0%');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('exposes stars as one labelled image and hides each star SVG', () => {
    const { container } = render(
      <ProgressBar progressBarNumerator={50} progressBarDenominator={75} progressBarAsStars />
    );
    expect(screen.getByRole('img', { name: '3.3 out of 5 stars' })).toBeInTheDocument();
    const stars = container.querySelectorAll('svg[data-star]');
    expect([...stars].map((s) => s.getAttribute('data-star'))).toEqual([
      'full',
      'full',
      'full',
      'half',
      'empty',
    ]);
    stars.forEach((star) => expect(star).toHaveAttribute('aria-hidden', 'true'));
  });

  it('falls back to gray for an unknown colour', () => {
    render(
      <ProgressBar progressBarNumerator={1} progressBarDenominator={2} progressBarColor="Purple" />
    );
    expect(getComputedStyle(screen.getByTestId('progress-fill')).backgroundColor).toBe(
      'rgb(160, 160, 168)'
    );
  });
});
