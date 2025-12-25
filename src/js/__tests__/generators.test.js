import { characterGenerator, generateTeam } from '../generators';
import Bowman from '../characters/Bowman';
import Swordsman from '../characters/Swordsman';
import Magician from '../characters/Magician';

describe('generators', () => {
  test('characterGenerator yields endlessly and respects allowedTypes', () => {
    const allowed = [Bowman, Swordsman, Magician];
    const gen = characterGenerator(allowed, 2);

    const seen = [];
    for (let i = 0; i < 30; i += 1) {
      const ch = gen.next().value;
      expect(['bowman', 'swordsman', 'magician']).toContain(ch.type);
      expect(ch.level >= 1 && ch.level <= 2).toBe(true);
      seen.push(ch);
    }

    // generator должен выдавать новые экземпляры
    expect(new Set(seen).size).toBe(seen.length);
  });

  test('generateTeam creates correct count and levels in range', () => {
    const allowed = [Bowman, Swordsman, Magician];
    const team = generateTeam(allowed, 3, 4);

    expect(team.characters).toHaveLength(4);
    team.characters.forEach((ch) => {
      expect(['bowman', 'swordsman', 'magician']).toContain(ch.type);
      expect(ch.level >= 1 && ch.level <= 3).toBe(true);
    });
  });
});
