/**
 * @todo
 * @param index - индекс поля
 * @param boardSize - размер квадратного поля (в длину или ширину)
 * @returns строка - тип ячейки на поле:
 *
 * top-left
 * top-right
 * top
 * bottom-left
 * bottom-right
 * bottom
 * right
 * left
 * center
 *
 * @example
 * ```js
 * calcTileType(0, 8); // 'top-left'
 * calcTileType(1, 8); // 'top'
 * calcTileType(63, 8); // 'bottom-right'
 * calcTileType(7, 7); // 'left'
 * ```
 * */
export function calcTileType(index, boardSize) {
  const row = Math.floor(index / boardSize);
  const col = index % boardSize;

  const isTop = row === 0;
  const isBottom = row === boardSize - 1;
  const isLeft = col === 0;
  const isRight = col === boardSize - 1;

  if (isTop && isLeft) return 'top-left';
  if (isTop && isRight) return 'top-right';
  if (isBottom && isLeft) return 'bottom-left';
  if (isBottom && isRight) return 'bottom-right';

  if (isTop) return 'top';
  if (isBottom) return 'bottom';
  if (isLeft) return 'left';
  if (isRight) return 'right';

  return 'center';
}

export function calcHealthLevel(health) {
  if (health < 15) {
    return 'critical';
  }

  if (health < 50) {
    return 'normal';
  }

  return 'high';
}

// Movement/attack helpers (task 5)
export const moveDistanceByType = Object.freeze({
  swordsman: 4,
  undead: 4,
  bowman: 2,
  vampire: 2,
  magician: 1,
  daemon: 1,
});

export const attackDistanceByType = Object.freeze({
  swordsman: 1,
  undead: 1,
  bowman: 2,
  vampire: 2,
  magician: 4,
  daemon: 4,
});

export function getMoveDistance(type) {
  return moveDistanceByType[type] ?? 0;
}

export function getAttackDistance(type) {
  return attackDistanceByType[type] ?? 0;
}

function inBoard(row, col, size) {
  return row >= 0 && col >= 0 && row < size && col < size;
}

// Queen-like movement in 8 directions up to distance
export function calcAllowedMoves(fromIndex, distance, boardSize) {
  const fromRow = Math.floor(fromIndex / boardSize);
  const fromCol = fromIndex % boardSize;

  const dirs = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
    [-1, -1], [-1, 1], [1, -1], [1, 1],
  ];

  const res = [];
  for (const [dr, dc] of dirs) {
    for (let step = 1; step <= distance; step += 1) {
      const r = fromRow + dr * step;
      const c = fromCol + dc * step;
      if (!inBoard(r, c, boardSize)) break;
      res.push(r * boardSize + c);
    }
  }
  return res;
}

// Attack "by radius" == Chebyshev distance <= range
export function calcAllowedAttacks(fromIndex, range, boardSize) {
  const fromRow = Math.floor(fromIndex / boardSize);
  const fromCol = fromIndex % boardSize;
  const res = [];

  for (let r = fromRow - range; r <= fromRow + range; r += 1) {
    for (let c = fromCol - range; c <= fromCol + range; c += 1) {
      if (!inBoard(r, c, boardSize)) continue;
      const dr = Math.abs(r - fromRow);
      const dc = Math.abs(c - fromCol);
      if (dr === 0 && dc === 0) continue;
      if (Math.max(dr, dc) <= range) {
        res.push(r * boardSize + c);
      }
    }
  }

  return res;
}
