import Character from '../Character';

export default class Bowman extends Character {
  constructor(level) {
    super(level, 'bowman');
    this.attack = 25; //дефолт 25 . тест 50
    this.defence = 25;
    this.applyInitialLevel();
  }
}
