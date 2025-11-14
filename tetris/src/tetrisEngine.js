export const COLS = 10;
export const ROWS = 20;
export const BLOCK_SIZE = 35;

const SHAPES = [
  {
    color: 0x06b6d4,
    matrix: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  {
    color: 0x3b82f6,
    matrix: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  {
    color: 0xf97316,
    matrix: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  {
    color: 0xfacc15,
    matrix: [
      [1, 1],
      [1, 1],
    ],
  },
  {
    color: 0x22c55e,
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
  },
  {
    color: 0xa855f7,
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  {
    color: 0xef4444,
    matrix: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
  },
];

const randomShape = () => {
  const sh = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  return { color: sh.color, matrix: sh.matrix.map((r) => [...r]) };
};

export class TetrisEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    this.score = 0;
    this.level = 1;
    this.linesCleared = 0;
    this.gameOver = false;
    this.dropCounter = 0;
    this.updateDropInterval();
    this.spawnPiece();
  }

  updateDropInterval() {
    this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);
  }

  spawnPiece() {
    this.current = randomShape();
    this.pos = { x: Math.floor(COLS / 2) - 2, y: 0 };
    if (this.collide(0, 0)) this.gameOver = true;
  }

  collide(offsetX, offsetY, testMatrix = null) {
    const m = testMatrix || this.current.matrix;
    for (let y = 0; y < m.length; y++) {
      for (let x = 0; x < m[y].length; x++) {
        if (!m[y][x]) continue;
        const nx = this.pos.x + x + offsetX;
        const ny = this.pos.y + y + offsetY;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && this.board[ny][nx]) return true;
      }
    }
    return false;
  }

  rotate() {
    const m = this.current.matrix;
    const size = m.length;
    const rotated = Array.from({ length: size }, () => Array(size).fill(0));
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        rotated[x][size - 1 - y] = m[y][x];
      }
    }
    if (!this.collide(0, 0, rotated)) {
      this.current.matrix = rotated;
    } else if (!this.collide(1, 0, rotated)) {
      this.pos.x += 1;
      this.current.matrix = rotated;
    } else if (!this.collide(-1, 0, rotated)) {
      this.pos.x -= 1;
      this.current.matrix = rotated;
    }
  }

  move(dx) {
    if (!this.collide(dx, 0)) this.pos.x += dx;
  }

  softDrop() {
    if (!this.collide(0, 1)) {
      this.pos.y += 1;
    } else {
      this.lockPiece();
    }
  }

  hardDrop() {
    while (!this.collide(0, 1)) this.pos.y++;
    this.lockPiece();
  }

  lockPiece() {
    const m = this.current.matrix;
    m.forEach((row, y) => {
      row.forEach((v, x) => {
        if (v) {
          const bx = this.pos.x + x;
          const by = this.pos.y + y;
          if (by >= 0 && bx >= 0 && bx < COLS && by < ROWS) {
            this.board[by][bx] = this.current.color;
          }
        }
      });
    });
    this.clearLines();
    this.spawnPiece();
  }

  clearLines() {
    let cleared = 0;
    for (let y = ROWS - 1; y >= 0; ) {
      if (this.board[y].every((c) => c !== null)) {
        this.board.splice(y, 1);
        this.board.unshift(Array(COLS).fill(null));
        cleared++;
      } else y--;
    }
    if (cleared > 0) {
      this.linesCleared += cleared;
      this.score += cleared * 100 * this.level;
      const newLevel = Math.floor(this.linesCleared / 10) + 1;
      if (newLevel > this.level) {
        this.level = newLevel;
        this.updateDropInterval();
      }
    }
  }

  update(delta) {
    if (this.gameOver) return;
    this.dropCounter += delta;
    if (this.dropCounter >= this.dropInterval) {
      this.dropCounter = 0;
      this.softDrop();
    }
  }
}
