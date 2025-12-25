/**
 * Базовый класс, от которого наследуются классы персонажей
 * @property level - уровень персонажа, от 1 до 4
 * @property attack - показатель атаки
 * @property defence - показатель защиты
 * @property health - здоровье персонажа
 * @property type - строка с одним из допустимых значений:
 * swordsman
 * bowman
 * magician
 * daemon
 * undead
 * vampire
 */
export default class Character {
  constructor(level, type = 'generic') {
    if (new.target === Character) {
      throw new Error('Character is an abstract class and cannot be instantiated directly');
    }
    // Base stats are always for level 1
    this.level = 1;
    this.attack = 0;
    this.defence = 0;
    this.health = 50;
    this.type = type;

    // desired initial level is applied by subclasses after they set base attack/defence
    this._desiredLevel = Math.max(1, Math.min(4, level));
  }

  levelUp() {
    if (this.level >= 4) return;
    const life = this.health; // remaining life before heal
    const nextAttack = this.attack * (80 + life) / 100;
    const nextDefence = this.defence * (80 + life) / 100;

    this.level += 1;
    this.attack = Math.round(Math.max(this.attack, nextAttack));
    this.defence = Math.round(Math.max(this.defence, nextDefence));
    this.health = Math.min(this.health + 80, 100);
  }

  applyInitialLevel() {
    while (this.level < this._desiredLevel) {
      this.levelUp();
    }
    delete this._desiredLevel;
  }
}
