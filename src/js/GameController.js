import themes from './themes';
import GamePlay from './GamePlay';
import PositionedCharacter from './PositionedCharacter';
import { generateTeam } from './generators';
import characterInfo from './characterInfo';
import cursors from './cursors';
import {
  calcAllowedMoves,
  calcAllowedAttacks,
  getMoveDistance,
  getAttackDistance,
} from './utils';
import GameState from './GameState';

import Bowman from './characters/Bowman';
import Swordsman from './characters/Swordsman';
import Magician from './characters/Magician';
import Vampire from './characters/Vampire';
import Undead from './characters/Undead';
import Daemon from './characters/Daemon';

export default class GameController {
  constructor(gamePlay, stateService) {
    this.gamePlay = gamePlay;
    this.stateService = stateService;

    this.positions = [];
    this.selectedIndex = null;
    this.selectedCharacter = null;
    this.hoverIndex = null;

    this.level = 1;
    this.turn = 'player';
    this.score = 0;
    this.maxScore = 0;
    this.gameOver = false;

    this.onCellClick = this.onCellClick.bind(this);
    this.onCellEnter = this.onCellEnter.bind(this);
    this.onCellLeave = this.onCellLeave.bind(this);

    this.onNewGame = this.onNewGame.bind(this);
    this.onSaveGame = this.onSaveGame.bind(this);
    this.onLoadGame = this.onLoadGame.bind(this);
  }

  init() {
    this.gamePlay.drawUi(themes.prairie);

    this.gamePlay.addCellClickListener(this.onCellClick);
    this.gamePlay.addCellEnterListener(this.onCellEnter);
    this.gamePlay.addCellLeaveListener(this.onCellLeave);

    this.gamePlay.addNewGameListener(this.onNewGame);
    this.gamePlay.addSaveGameListener(this.onSaveGame);
    this.gamePlay.addLoadGameListener(this.onLoadGame);


    try {
      const raw = this.stateService.load();
      if (raw) {
        this.loadFromState(GameState.from(raw));
        return;
      }
    } catch {
      //
    }

    this.startNewGame(true);
  }

  startNewGame(resetMaxScore = false) {
    const prevMax = this.maxScore;
    this.level = 1;
    this.turn = 'player';
    this.score = 0;
    this.maxScore = resetMaxScore ? 0 : prevMax;
    this.gameOver = false;

    const playerTypes = [Bowman, Swordsman, Magician];
    const enemyTypes = [Vampire, Undead, Daemon];

    const playerTeam = generateTeam(playerTypes, 1, 2);
    const enemyTeam = generateTeam(enemyTypes, 1, 2);

    this.spawnTeams(playerTeam.characters, enemyTeam.characters);
    this.resetSelection();
    this.render();
    this.gamePlay.setCursor(cursors.auto);
  }

  spawnTeams(playerChars, enemyChars) {
    const playerPositions = this.getRandomPositions([0, 1], playerChars.length);
    const enemyPositions = this.getRandomPositions([6, 7], enemyChars.length);
    this.positions = [
      ...playerChars.map((ch, i) => new PositionedCharacter(ch, playerPositions[i])),
      ...enemyChars.map((ch, i) => new PositionedCharacter(ch, enemyPositions[i])),
    ];
  }

  render() {

    const themeByLevel = {
      1: themes.prairie,
      2: themes.desert,
      3: themes.arctic,
      4: themes.mountain,
    };
    const theme = themeByLevel[this.level] ?? themes.prairie;

    if (this.gamePlay.boardEl) {
      this.gamePlay.boardEl.classList.remove(themes.prairie, themes.desert, themes.arctic, themes.mountain);
      this.gamePlay.boardEl.classList.add(theme);
    }
    this.gamePlay.redrawPositions(this.positions);
  }

  resetSelection() {
    if (this.selectedIndex !== null) {
      this.gamePlay.deselectCell(this.selectedIndex);
    }
    if (this.hoverIndex !== null && this.hoverIndex !== this.selectedIndex) {
      this.gamePlay.deselectCell(this.hoverIndex);
    }
    this.selectedIndex = null;
    this.selectedCharacter = null;
    this.hoverIndex = null;
  }

  getCharacterAt(index) {
    return this.positions.find((p) => p.position === index) || null;
  }

  getRandomPositions(allowedCols, count) {
    const { boardSize } = this.gamePlay;
    const all = [];
    for (let i = 0; i < boardSize ** 2; i += 1) {
      const col = i % boardSize;
      if (allowedCols.includes(col)) all.push(i);
    }
    for (let i = all.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all.slice(0, count);
  }

  onCellClick(index) {
    if (this.gameOver) return;

    const positioned = this.getCharacterAt(index);

    if (this.turn !== 'player') {
      GamePlay.showError('Сейчас ход компьютера');
      return;
    }

    const isPlayer = positioned && this.isPlayerCharacter(positioned.character);
    const isEnemy = positioned && this.isEnemyCharacter(positioned.character);

    if (isPlayer) {
      this.selectPlayerCharacter(index, positioned.character);
      return;
    }

    if (this.selectedCharacter === null) {
      GamePlay.showError('Сначала выберите персонажа игрока');
      return;
    }

    if (!positioned) {
      const moves = this.getAllowedMoveCells(this.selectedIndex, this.selectedCharacter);
      if (moves.includes(index)) {
        this.moveSelectedTo(index);
        this.endPlayerTurn();
        return;
      }
      GamePlay.showError('Недопустимый ход');
      return;
    }

    if (isEnemy) {
      const attacks = this.getAllowedAttackCells(this.selectedIndex, this.selectedCharacter);
      if (attacks.includes(index)) {
        this.playerAttack(index);
        return;
      }
      GamePlay.showError('Цель вне радиуса атаки');
      return;
    }

    GamePlay.showError('Недопустимое действие');
  }

  onCellEnter(index) {
    if (this.gameOver) {
      this.gamePlay.setCursor(cursors.notallowed);
      return;
    }

    const positioned = this.getCharacterAt(index);
    if (positioned) {
      this.gamePlay.showCellTooltip(characterInfo(positioned.character), index);
    }

    if (this.turn !== 'player') {
      this.gamePlay.setCursor(cursors.auto);
      return;
    }

    if (this.hoverIndex !== null && this.hoverIndex !== this.selectedIndex) {
      this.gamePlay.deselectCell(this.hoverIndex);
    }
    this.hoverIndex = null;

    if (this.selectedCharacter === null || this.selectedIndex === null) {
      if (positioned && this.isPlayerCharacter(positioned.character)) {
        this.gamePlay.setCursor(cursors.pointer);
      } else {
        this.gamePlay.setCursor(cursors.auto);
      }
      return;
    }

    if (positioned && this.isPlayerCharacter(positioned.character)) {
      this.gamePlay.setCursor(cursors.pointer);
      return;
    }

    const moves = this.getAllowedMoveCells(this.selectedIndex, this.selectedCharacter);
    const attacks = this.getAllowedAttackCells(this.selectedIndex, this.selectedCharacter);

    if (!positioned && moves.includes(index)) {
      this.gamePlay.selectCell(index, 'green');
      this.hoverIndex = index;
      this.gamePlay.setCursor(cursors.pointer);
      return;
    }

    if (positioned && this.isEnemyCharacter(positioned.character) && attacks.includes(index)) {
      this.gamePlay.selectCell(index, 'red');
      this.hoverIndex = index;
      this.gamePlay.setCursor(cursors.crosshair);
      return;
    }

    this.gamePlay.setCursor(cursors.notallowed);
  }

  onCellLeave(index) {
    this.gamePlay.hideCellTooltip(index);

    if (this.hoverIndex !== null && this.hoverIndex === index && this.hoverIndex !== this.selectedIndex) {
      this.gamePlay.deselectCell(this.hoverIndex);
      this.hoverIndex = null;
    }
    if (!this.gameOver) {
      this.gamePlay.setCursor(cursors.auto);
    }
  }

  onNewGame() {
    this.startNewGame(false);
  }

  onSaveGame() {
    const state = this.createState();
    this.stateService.save(state);
    GamePlay.showMessage('Игра сохранена');
  }

  onLoadGame() {
    try {
      const raw = this.stateService.load();
      this.loadFromState(GameState.from(raw));
      GamePlay.showMessage('Игра загружена');
    } catch {
      GamePlay.showError('Ошибка загрузки');
    }
  }

  createState() {
    return {
      level: this.level,
      turn: this.turn,
      score: this.score,
      maxScore: this.maxScore,
      positions: this.positions.map((p) => ({
        position: p.position,
        character: {
          type: p.character.type,
          level: p.character.level,
          attack: p.character.attack,
          defence: p.character.defence,
          health: p.character.health,
        },
      })),
    };
  }

  loadFromState(state) {
    this.level = state.level;
    this.turn = state.turn;
    this.score = state.score;
    this.maxScore = state.maxScore;
    this.gameOver = false;
    this.positions = state.positions;
    this.resetSelection();
    this.render();
  }

  isPlayerCharacter(character) {
    return ['bowman', 'swordsman', 'magician'].includes(character.type);
  }

  isEnemyCharacter(character) {
    return ['vampire', 'undead', 'daemon'].includes(character.type);
  }

  selectPlayerCharacter(index, character) {
    if (this.selectedIndex !== null) {
      this.gamePlay.deselectCell(this.selectedIndex);
    }
    this.selectedIndex = index;
    this.selectedCharacter = character;
    this.gamePlay.selectCell(index, 'yellow');
  }

  getAllowedMoveCells(fromIndex, character) {
    const dist = getMoveDistance(character.type);
    const all = calcAllowedMoves(fromIndex, dist, this.gamePlay.boardSize);
    const occupied = new Set(this.positions.map((p) => p.position));
    return all.filter((i) => !occupied.has(i));
  }

  getAllowedAttackCells(fromIndex, character) {
    const dist = getAttackDistance(character.type);
    return calcAllowedAttacks(fromIndex, dist, this.gamePlay.boardSize);
  }

  moveSelectedTo(index) {
    const pc = this.getCharacterAt(this.selectedIndex);
    if (!pc) return;
    pc.position = index;
    this.render();
    this.resetSelection();
  }

  async playerAttack(targetIndex) {
    const attackerPc = this.getCharacterAt(this.selectedIndex);
    const targetPc = this.getCharacterAt(targetIndex);
    if (!attackerPc || !targetPc) return;

    const damage = this.calcDamage(attackerPc.character, targetPc.character);
    await this.gamePlay.showDamage(targetIndex, damage);
    targetPc.character.health -= damage;
    if (targetPc.character.health <= 0) {
      this.positions = this.positions.filter((p) => p !== targetPc);
      this.score += 100;
      this.maxScore = Math.max(this.maxScore, this.score);
    }
    this.render();
    this.resetSelection();

    if (this.isEnemyDefeated()) {
      this.handleLevelComplete();
      return;
    }

    this.endPlayerTurn();
  }

  calcDamage(attacker, target) {
    return Math.max(attacker.attack - target.defence, attacker.attack * 0.1);
  }

  endPlayerTurn() {
    this.turn = 'enemy';
    this.saveAuto();
    this.computerTurn();
  }

  saveAuto() {
    try {
      this.stateService.save(this.createState());
    } catch {
      //
    }
  }

  async computerTurn() {
    if (this.gameOver) return;

    const enemies = this.positions.filter((p) => this.isEnemyCharacter(p.character));
    const players = this.positions.filter((p) => this.isPlayerCharacter(p.character));

    const attacks = [];
    for (const e of enemies) {
      const rangeCells = this.getAllowedAttackCells(e.position, e.character);
      for (const p of players) {
        if (rangeCells.includes(p.position)) {
          attacks.push({ attacker: e, target: p });
        }
      }
    }

    if (attacks.length > 0) {
      attacks.sort((a, b) => this.calcDamage(b.attacker.character, b.target.character)
        - this.calcDamage(a.attacker.character, a.target.character));
      const { attacker, target } = attacks[0];
      const dmg = this.calcDamage(attacker.character, target.character);
      await this.gamePlay.showDamage(target.position, dmg);
      target.character.health -= dmg;
      if (target.character.health <= 0) {
        this.positions = this.positions.filter((p) => p !== target);
      }
      this.render();

      if (this.isPlayerDefeated()) {
        this.finishGame(false);
        return;
      }

      this.turn = 'player';
      this.saveAuto();
      return;
    }

    if (enemies.length > 0 && players.length > 0) {
      const enemy = enemies[Math.floor(Math.random() * enemies.length)];
      const moves = this.getAllowedMoveCells(enemy.position, enemy.character);
      if (moves.length > 0) {
        const targetPlayer = players.reduce((best, p) => {
          const dist = this.chebyshevDistance(enemy.position, p.position);
          const bestDist = this.chebyshevDistance(enemy.position, best.position);
          return dist < bestDist ? p : best;
        }, players[0]);

        moves.sort((a, b) => this.chebyshevDistance(a, targetPlayer.position)
          - this.chebyshevDistance(b, targetPlayer.position));
        enemy.position = moves[0];
        this.render();
      }
    }

    this.turn = 'player';
    this.saveAuto();
  }

  chebyshevDistance(fromIndex, toIndex) {
    const size = this.gamePlay.boardSize;
    const fr = Math.floor(fromIndex / size);
    const fc = fromIndex % size;
    const tr = Math.floor(toIndex / size);
    const tc = toIndex % size;
    return Math.max(Math.abs(fr - tr), Math.abs(fc - tc));
  }

  isEnemyDefeated() {
    return this.positions.filter((p) => this.isEnemyCharacter(p.character)).length === 0;
  }

  isPlayerDefeated() {
    return this.positions.filter((p) => this.isPlayerCharacter(p.character)).length === 0;
  }

  handleLevelComplete() {

    this.positions
      .filter((p) => this.isPlayerCharacter(p.character))
      .forEach((p) => p.character.levelUp());

    this.level += 1;

    if (this.level > 4) {
      this.finishGame(true);
      return;
    }

    const playerTypes = [Bowman, Swordsman, Magician];
    const enemyTypes = [Vampire, Undead, Daemon];

    const existingPlayers = this.positions
      .filter((p) => this.isPlayerCharacter(p.character))
      .map((p) => p.character);

    if (existingPlayers.length < 4) {
      const extra = generateTeam(playerTypes, this.level, 1).characters[0];
      existingPlayers.push(extra);
    }

    const enemyCount = Math.min(4, existingPlayers.length);
    const newEnemies = generateTeam(enemyTypes, this.level, enemyCount).characters;

    this.spawnTeams(existingPlayers, newEnemies);
    this.resetSelection();
    this.turn = 'player';
    this.render();
    this.saveAuto();
  }

  finishGame(isWin) {
    this.gameOver = true;
    this.turn = 'player';
    this.resetSelection();
    this.gamePlay.setCursor(cursors.notallowed);
    this.maxScore = Math.max(this.maxScore, this.score);
    if (isWin) {
      GamePlay.showMessage(`Победа! Ваш счёт: ${this.score}`);
    } else {
      GamePlay.showMessage(`Game Over. Ваш счёт: ${this.score}`);
    }
    this.saveAuto();
  }
}
