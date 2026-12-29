/**
 * Central brand asset mapping for Unnat Bharat Abhiyan (UBA) and
 * Rajalakshmi Institute of Technology (RIT).
 *
 * Dual RIT logo strategy:
 * - On dark surfaces (forest navbar, footer, sidebar, event banners) or Dark Mode:
 *   use `ritLogoLightText` (/logos/rit-logo.png)
 * - On light parchment surfaces in Light Mode:
 *   use `ritLogoDarkText` (/logos/rit-logo-dark.png)
 */
export const BRAND_ASSETS = {
  ubaLogoPng: '/logos/uba-logo.png',
  ritLogoLightText: '/logos/rit-logo.png',
  ritLogoDarkText: '/logos/rit-logo-dark.png',
} as const;

export function getRitLogoForSurface(
  surface: 'light' | 'dark' | 'auto',
  isDarkTheme: boolean
): string {
  if (surface === 'dark') return BRAND_ASSETS.ritLogoLightText;
  if (surface === 'light') return BRAND_ASSETS.ritLogoDarkText;
  return isDarkTheme ? BRAND_ASSETS.ritLogoLightText : BRAND_ASSETS.ritLogoDarkText;
}
