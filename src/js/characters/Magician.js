import Character from '../Character';

export default class Magician extends Character {
  constructor(level) {
    super(level, 'magician');
    this.attack = 10; //дефолт 10 . тест 50
    this.defence = 40;
    this.applyInitialLevel();
  }
}
