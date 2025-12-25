import { calcTileType } from '../utils';

describe('calcTileType', () => {
  test('8x8 corners', () => {
    expect(calcTileType(0, 8)).toBe('top-left');
    expect(calcTileType(7, 8)).toBe('top-right');
    expect(calcTileType(56, 8)).toBe('bottom-left');
    expect(calcTileType(63, 8)).toBe('bottom-right');
  });

  test('8x8 edges', () => {
    expect(calcTileType(3, 8)).toBe('top');
    expect(calcTileType(59, 8)).toBe('bottom');
    expect(calcTileType(8, 8)).toBe('left');
    expect(calcTileType(15, 8)).toBe('right');
  });

  test('8x8 center', () => {
    expect(calcTileType(27, 8)).toBe('center');
  });
});
