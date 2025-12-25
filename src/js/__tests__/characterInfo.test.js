import characterInfo from '../characterInfo';

test('characterInfo formats correctly', () => {
  const character = {
    level: 1,
    attack: 10,
    defence: 40,
    health: 50,
  };

  expect(characterInfo(character)).toBe('🎖1 ⚔10 🛡40 ❤50');
});
