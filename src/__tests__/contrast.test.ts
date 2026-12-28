import { describe, expect, it } from 'vitest';
import { getContrastRatio, meetsWcagAA } from '../lib/contrast';

const REQUIRED_PAIRS = [
  { label: 'Body on Cream BG', fg: '#2B1D21', bg: '#F7EEE5' },
  { label: 'Body on White Card', fg: '#2B1D21', bg: '#FFFFFF' },
  { label: 'Primary Heading on Cream BG', fg: '#713B4B', bg: '#F7EEE5' },
  { label: 'White on Primary Button', fg: '#FFFFFF', bg: '#713B4B' },
  { label: 'White on Secondary', fg: '#FFFFFF', bg: '#A65F70' },
  { label: 'Secondary Text on Cream', fg: '#8C4959', bg: '#F7EEE5' },
  { label: 'Dark Text on Accent #DDAEAD', fg: '#2B1D21', bg: '#DDAEAD' },
  { label: 'Dark mode text on BG', fg: '#F7EEE5', bg: '#1A1114' },
  { label: 'Dark mode text on Surface', fg: '#F7EEE5', bg: '#26191D' },
  { label: 'Dark mode heading on Surface', fg: '#DDAEAD', bg: '#26191D' },
  { label: 'Dark mode muted on Surface', fg: '#CBB6B8', bg: '#26191D' },
  { label: 'Dark mode app bar text', fg: '#FFFFFF', bg: '#2D1820' },
];

describe('WCAG AA palette contrast checks', () => {
  for (const pair of REQUIRED_PAIRS) {
    it(`${pair.label} (${pair.fg} on ${pair.bg}) meets WCAG AA (>= 4.5:1)`, () => {
      const ratio = getContrastRatio(pair.fg, pair.bg);
      expect(meetsWcagAA(ratio), `ratio was ${ratio.toFixed(2)}`).toBe(true);
    });
  }

  it('rejects invalid hex strings', () => {
    expect(() => getContrastRatio('#FFF', '#000000')).toThrow();
    expect(() => getContrastRatio('invalid', '#FFFFFF')).toThrow();
  });
});
