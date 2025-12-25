import Character from '../Character';
import Bowman from '../characters/Bowman';
import Swordsman from '../characters/Swordsman';
import Magician from '../characters/Magician';
import Vampire from '../characters/Vampire';
import Undead from '../characters/Undead';
import Daemon from '../characters/Daemon';

describe('Character abstract', () => {
  test('new Character throws', () => {
    expect(() => new Character(1)).toThrow();
  });

  test('derived classes do not throw', () => {
    expect(() => new Bowman(1)).not.toThrow();
    expect(() => new Swordsman(1)).not.toThrow();
    expect(() => new Magician(1)).not.toThrow();
    expect(() => new Vampire(1)).not.toThrow();
    expect(() => new Undead(1)).not.toThrow();
    expect(() => new Daemon(1)).not.toThrow();
  });

  test('level 1 stats', () => {
    expect(new Bowman(1)).toMatchObject({ level: 1, type: 'bowman', attack: 25, defence: 25, health: 50 });
    expect(new Swordsman(1)).toMatchObject({ level: 1, type: 'swordsman', attack: 40, defence: 10, health: 50 });
    expect(new Magician(1)).toMatchObject({ level: 1, type: 'magician', attack: 10, defence: 40, health: 50 });
    expect(new Vampire(1)).toMatchObject({ level: 1, type: 'vampire', attack: 25, defence: 25, health: 50 });
    expect(new Undead(1)).toMatchObject({ level: 1, type: 'undead', attack: 40, defence: 10, health: 50 });
    expect(new Daemon(1)).toMatchObject({ level: 1, type: 'daemon', attack: 10, defence: 10, health: 50 });
  });
});
