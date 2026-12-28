/**
 * WCAG 2.1 relative luminance & contrast ratio utilities.
 * Used both in automated unit tests and in the live Design System showcase.
 */

const HEX_PATTERN = /^#([0-9a-fA-F]{6})$/;

function channelToLinear(byte: number): number {
  const srgb = byte / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const match = HEX_PATTERN.exec(hex.trim());
  if (!match || !match[1]) {
    throw new Error(`Invalid 6-digit hex color: "${hex}"`);
  }
  const value = match[1];
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);

  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

export function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const lumA = getRelativeLuminance(foregroundHex);
  const lumB = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function meetsWcagAA(ratio: number, isLargeText = false): boolean {
  return ratio >= (isLargeText ? 3.0 : 4.5);
}
