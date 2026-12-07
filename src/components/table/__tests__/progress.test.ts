import { describe, expect, it } from 'vitest';
import { getProgress } from '../progress';

describe('getProgress', () => {
  it('converts a ratio to a percentage', () => {
    expect(getProgress(13, 47).percentage).toBeCloseTo(27.66, 2);
    expect(getProgress(22, 24).percentage).toBeCloseTo(91.67, 2);
  });

  it.each([
    [5, 0],
    [0, 0],
    [3, null],
    [undefined, undefined],
    [4, -2],
  ])('treats %s / %s as an empty bar, never NaN or Infinity', (num, den) => {
    const p = getProgress(num, den);
    expect(p.percentage).toBe(0);
    expect(p.rating).toBe(0);
    expect(p.fullStars).toBe(0);
    expect(p.hasHalfStar).toBe(false);
    expect(p.emptyStars).toBe(5);
  });

  it('clamps values outside 0..denominator', () => {
    expect(getProgress(12, 10).percentage).toBe(100);
    expect(getProgress(-3, 10).percentage).toBe(0);
  });

  it('rounds the rating label to one decimal', () => {
    // 34/87 * 5 = 1.954...
    expect(getProgress(34, 87).rating).toBe(2);
    // 55/98 * 5 = 2.806...
    expect(getProgress(55, 98).rating).toBe(2.8);
  });

  it('draws half stars instead of flooring them away', () => {
    // 50/75 * 5 = 3.33 -> 3.5 stars
    expect(getProgress(50, 75)).toMatchObject({ fullStars: 3, hasHalfStar: true, emptyStars: 1 });
    // 8/12 * 5 = 3.33 -> 3.5 stars
    expect(getProgress(8, 12)).toMatchObject({ fullStars: 3, hasHalfStar: true, emptyStars: 1 });
    // 25/100 * 5 = 1.25 -> 1.5 stars
    expect(getProgress(25, 100)).toMatchObject({ fullStars: 1, hasHalfStar: true, emptyStars: 3 });
    // 3/3 -> 5 full stars
    expect(getProgress(3, 3)).toMatchObject({ fullStars: 5, hasHalfStar: false, emptyStars: 0 });
    // 1/5 * 5 = 1 -> exactly one star
    expect(getProgress(1, 5)).toMatchObject({ fullStars: 1, hasHalfStar: false, emptyStars: 4 });
  });

  it('always draws five stars in total', () => {
    for (let n = 0; n <= 20; n++) {
      const p = getProgress(n, 20);
      expect(p.fullStars + (p.hasHalfStar ? 1 : 0) + p.emptyStars).toBe(5);
    }
  });
});
