import { describe, expect, it } from 'vitest';
import { changeClass, formatChange, formatCompact, formatPrice } from '../src/utils/format';
import { buildTreemap } from '../src/utils/treemap';

describe('number formats', () => {
  it('keeps tiny prices readable', () => {
    expect(formatPrice('0.00001234')).toBe('$0.00001234');
    expect(formatPrice('65000.123')).toBe('$65,000.12');
  });

  it('shortens large numbers', () => {
    expect(formatCompact('1300000000000')).toBe('$1.3T');
  });

  it('shows N/A when data is missing', () => {
    expect(formatPrice(null)).toBe('N/A');
    expect(formatChange(undefined)).toBe('N/A');
  });

  it('marks gains and losses', () => {
    expect(changeClass('1.5')).toBe('gain');
    expect(changeClass('-1.5')).toBe('loss');
    expect(changeClass('0')).toBe('');
  });
});

describe('market map', () => {
  const tiles = buildTreemap([{ size: 6 }, { size: 3 }, { size: 1 }], 100, 50);

  it('fills the whole box', () => {
    const area = tiles.reduce((sum, tile) => sum + tile.width * tile.height, 0);
    expect(area).toBeCloseTo(5000);
  });

  it('gives each tile its fair share', () => {
    expect(tiles[0].width * tiles[0].height).toBeCloseTo(3000);
  });

  it('keeps tiles inside the box', () => {
    tiles.forEach((tile) => {
      expect(tile.x + tile.width).toBeLessThanOrEqual(100.001);
      expect(tile.y + tile.height).toBeLessThanOrEqual(50.001);
    });
  });
});
