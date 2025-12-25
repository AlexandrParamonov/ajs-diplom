import PositionedCharacter from './PositionedCharacter';

import Bowman from './characters/Bowman';
import Swordsman from './characters/Swordsman';
import Magician from './characters/Magician';
import Vampire from './characters/Vampire';
import Undead from './characters/Undead';
import Daemon from './characters/Daemon';

export default class GameState {
  static from(object) {
    if (!object || typeof object !== 'object') {
      throw new Error('Invalid state');
    }
    const typeMap = {
      bowman: Bowman,
      swordsman: Swordsman,
      magician: Magician,
      vampire: Vampire,
      undead: Undead,
      daemon: Daemon,
    };

    const positions = Array.isArray(object.positions) ? object.positions : [];
    const restoredPositions = positions.map((p) => {
      const c = p.character;
      const Ctor = typeMap[c.type];
      if (!Ctor) throw new Error('Invalid state');
      const ch = new Ctor(c.level);
      ch.level = c.level;
      ch.attack = c.attack;
      ch.defence = c.defence;
      ch.health = c.health;
      return new PositionedCharacter(ch, p.position);
    });

    return {
      level: object.level ?? 1,
      turn: object.turn ?? 'player',
      score: object.score ?? 0,
      maxScore: object.maxScore ?? 0,
      positions: restoredPositions,
    };
  }
}
