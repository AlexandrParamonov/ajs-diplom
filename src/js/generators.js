/**
 * Формирует экземпляр персонажа из массива allowedTypes со
 * случайным уровнем от 1 до maxLevel
 *
 * @param allowedTypes массив классов
 * @param maxLevel максимальный возможный уровень персонажа
 * @returns генератор, который при каждом вызове
 * возвращает новый экземпляр класса персонажа
 *
 */
export function* characterGenerator(allowedTypes, maxLevel) {
  const getRandomInt = (min, max) => {
    const minI = Math.ceil(min);
    const maxI = Math.floor(max);
    return Math.floor(Math.random() * (maxI - minI + 1)) + minI;
  };

  while (true) {
    const Type = allowedTypes[getRandomInt(0, allowedTypes.length - 1)];
    const level = getRandomInt(1, maxLevel);
    yield new Type(level);
  }
}

/**
 * Формирует массив персонажей на основе characterGenerator
 * @param allowedTypes массив классов
 * @param maxLevel максимальный возможный уровень персонажа
 * @param characterCount количество персонажей, которое нужно сформировать
 * @returns экземпляр Team, хранящий экземпляры персонажей. Количество персонажей в команде - characterCount
 * */
import Team from './Team';
export function generateTeam(allowedTypes, maxLevel, characterCount) {
  const gen = characterGenerator(allowedTypes, maxLevel);
  const characters = Array.from({ length: characterCount }, () => gen.next().value);
  return new Team(characters);
}
