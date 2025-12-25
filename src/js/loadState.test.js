import GameController from './GameController';
import GamePlay from './GamePlay';

function makeGamePlayStub() {
  return {
    boardSize: 8,
    boardEl: { classList: { remove: jest.fn(), add: jest.fn() } },
    redrawPositions: jest.fn(),
    deselectCell: jest.fn(),
    selectCell: jest.fn(),
    addCellClickListener: jest.fn(),
    addCellEnterListener: jest.fn(),
    addCellLeaveListener: jest.fn(),
    addNewGameListener: jest.fn(),
    addSaveGameListener: jest.fn(),
    addLoadGameListener: jest.fn(),
    drawUi: jest.fn(),
    setCursor: jest.fn(),
    showCellTooltip: jest.fn(),
    hideCellTooltip: jest.fn(),
    showDamage: jest.fn(() => Promise.resolve()),
  };
}

describe('load game state (task 11)', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('shows error when load throws', () => {
    const gp = makeGamePlayStub();
    const service = { load: jest.fn(() => { throw new Error('boom'); }), save: jest.fn() };
    const ctrl = new GameController(gp, service);

    const spy = jest.spyOn(GamePlay, 'showError').mockImplementation(() => {});
    ctrl.onLoadGame();
    expect(spy).toHaveBeenCalled();
  });

  test('loads state when load succeeds', () => {
    const gp = makeGamePlayStub();
    const service = {
      save: jest.fn(),
      load: jest.fn(() => ({
        level: 2,
        turn: 'player',
        score: 200,
        maxScore: 300,
        positions: [
          {
            position: 0,
            character: {
              type: 'bowman',
              level: 1,
              attack: 25,
              defence: 25,
              health: 50,
            },
          },
        ],
      })),
    };
    const ctrl = new GameController(gp, service);
    const msgSpy = jest.spyOn(GamePlay, 'showMessage').mockImplementation(() => {});

    ctrl.onLoadGame();

    expect(ctrl.level).toBe(2);
    expect(ctrl.score).toBe(200);
    expect(gp.redrawPositions).toHaveBeenCalled();
    expect(msgSpy).toHaveBeenCalled();
  });
});
