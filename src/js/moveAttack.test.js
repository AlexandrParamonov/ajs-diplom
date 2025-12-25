import Bowman from './characters/Bowman';
import Swordsman from './characters/Swordsman';
import Magician from './characters/Magician';
import Vampire from './characters/Vampire';
import Undead from './characters/Undead';
import Daemon from './characters/Daemon';

import {
  getMoveDistance,
  getAttackDistance,
  calcAllowedMoves,
  calcAllowedAttacks,
} from './utils';

describe('movement and attack ranges (task 5)', () => {
  test('move distance by class', () => {
    expect(getMoveDistance(new Swordsman(1).type)).toBe(4);
    expect(getMoveDistance(new Undead(1).type)).toBe(4);

    expect(getMoveDistance(new Bowman(1).type)).toBe(2);
    expect(getMoveDistance(new Vampire(1).type)).toBe(2);

    expect(getMoveDistance(new Magician(1).type)).toBe(1);
    expect(getMoveDistance(new Daemon(1).type)).toBe(1);
  });

  test('attack distance by class', () => {
    expect(getAttackDistance(new Swordsman(1).type)).toBe(1);
    expect(getAttackDistance(new Undead(1).type)).toBe(1);

    expect(getAttackDistance(new Bowman(1).type)).toBe(2);
    expect(getAttackDistance(new Vampire(1).type)).toBe(2);

    expect(getAttackDistance(new Magician(1).type)).toBe(4);
    expect(getAttackDistance(new Daemon(1).type)).toBe(4);
  });

  test('calcAllowedMoves respects board bounds', () => {
    // top-left corner for 8x8, distance 2: can only move right, down, diag down-right
    const moves = calcAllowedMoves(0, 2, 8);
    expect(moves).toEqual(expect.arrayContaining([1, 2, 8, 16, 9, 18]));
    expect(moves).not.toEqual(expect.arrayContaining([-1]));
  });

  test('calcAllowedAttacks is Chebyshev radius', () => {
    // from center (3,3) index 27, radius 1 should include 8 neighbors
    const attacks = calcAllowedAttacks(27, 1, 8);
    expect(attacks).toHaveLength(8);
    expect(attacks).toEqual(expect.arrayContaining([18, 19, 20, 26, 28, 34, 35, 36]));
  });
});
