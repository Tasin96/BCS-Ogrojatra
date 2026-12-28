import { describe, expect, it } from 'vitest';
import { getContrastRatio, meetsWcagAA } from '../lib/contrast';

function blendHex(fgHex: string, alpha: number, bgHex: string): string {
  const parse = (hex: string) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  const fg = parse(fgHex);
  const bg = parse(bgHex);
  const channels = [0, 1, 2].map((i) =>
    Math.round((fg[i] ?? 0) * alpha + (bg[i] ?? 0) * (1 - alpha)),
  );
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

const REQUIRED_PAIRS = [
  // Base palette & glass composited surfaces (Light)
  { label: 'Body on Cream BG', fg: '#2B1D21', bg: '#F7EEE5' },
  { label: 'Body on Light GlassCard (white@65% on #F7EEE5)', fg: '#2B1D21', bg: blendHex('#FFFFFF', 0.65, '#F7EEE5') },
  { label: 'Body on Light GlassCard over #DDAEAD glow', fg: '#2B1D21', bg: blendHex('#FFFFFF', 0.65, '#DDAEAD') },
  { label: 'Heading on Light GlassCard', fg: '#713B4B', bg: blendHex('#FFFFFF', 0.65, '#F7EEE5') },
  { label: 'Secondary Text on Light GlassCard', fg: '#7D3F50', bg: blendHex('#FFFFFF', 0.65, '#F7EEE5') },
  { label: 'White on Light AppBar (#713B4B@90%)', fg: '#FFFFFF', bg: blendHex('#713B4B', 0.90, '#F7EEE5') },
  { label: 'White on Primary Glossy Pill top-half shine', fg: '#FFFFFF', bg: blendHex('#FFFFFF', 0.16, blendHex('#713B4B', 0.92, '#F7EEE5')) },
  { label: 'Dark text on Light #DDAEAD@65% chip', fg: '#2B1D21', bg: blendHex('#DDAEAD', 0.65, '#F7EEE5') },
  { label: 'Body on Reading Surface (white@95%)', fg: '#2B1D21', bg: blendHex('#FFFFFF', 0.95, '#F7EEE5') },

  // Glass composited surfaces (Dark mode bg #1E1216)
  { label: 'Dark mode text on #1E1216', fg: '#F7EEE5', bg: '#1E1216' },
  { label: 'Dark mode text on GlassCard (white@8%)', fg: '#F7EEE5', bg: blendHex('#FFFFFF', 0.08, '#1E1216') },
  { label: 'Dark mode text on GlassCard over #A65F70@20% glow', fg: '#F7EEE5', bg: blendHex('#FFFFFF', 0.08, blendHex('#A65F70', 0.20, '#1E1216')) },
  { label: 'Dark mode heading on GlassCard', fg: '#DDAEAD', bg: blendHex('#FFFFFF', 0.08, '#1E1216') },
  { label: 'Dark mode muted on GlassCard', fg: '#D2BEC0', bg: blendHex('#FFFFFF', 0.08, '#1E1216') },
  { label: 'Dark text on Dark #DDAEAD@85% chip', fg: '#2B1D21', bg: blendHex('#DDAEAD', 0.85, '#1E1216') },
  { label: 'White on Dark AppBar (#713B4B@90%)', fg: '#FFFFFF', bg: blendHex('#713B4B', 0.90, '#1E1216') },
  { label: 'Dark mode text on Reading Surface (95%)', fg: '#F7EEE5', bg: blendHex('#27181D', 0.95, '#1E1216') },
];

describe('WCAG AA glassmorphism palette contrast checks', () => {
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
