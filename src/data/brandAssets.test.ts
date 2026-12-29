import { describe, expect, it } from 'vitest';
import { BRAND_ASSETS, getRitLogoForSurface } from './brandAssets';

describe('Dual RIT logo brand asset mapping', () => {
  it('uses dark-text logo on light surfaces in light mode', () => {
    expect(getRitLogoForSurface('light', false)).toBe(BRAND_ASSETS.ritLogoDarkText);
    expect(getRitLogoForSurface('auto', false)).toBe(BRAND_ASSETS.ritLogoDarkText);
  });

  it('uses light-text logo on dark surfaces and in dark mode', () => {
    expect(getRitLogoForSurface('dark', false)).toBe(BRAND_ASSETS.ritLogoLightText);
    expect(getRitLogoForSurface('dark', true)).toBe(BRAND_ASSETS.ritLogoLightText);
    expect(getRitLogoForSurface('auto', true)).toBe(BRAND_ASSETS.ritLogoLightText);
  });
});
