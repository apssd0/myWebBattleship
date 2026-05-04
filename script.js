const BOARD_SIZE = 8;
const SHIPS = [4, 3, 3, 2, 2];

const playerBoardEl = document.querySelector("#player-board");
const computerBoardEl = document.querySelector("#computer-board");
const statusEl = document.querySelector("#status");
const playerCountEl = document.querySelector("#player-count");
const computerCountEl = document.querySelector("#computer-count");
const newGameButton = document.querySelector("#new-game");

let playerBoard;
let computerBoard;
let gameOver = false;

function createBoard() {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => ({
      ship: false,
      hit: false,
      miss: false,
    })),
  );
}

function placeShips(board) {
  SHIPS.forEach((length) => {
    let placed = false;

    while (!placed) {
      const horizontal = Math.random() > 0.5;
      const row = randomInt(BOARD_SIZE);
      const col = randomInt(BOARD_SIZE);
      const endRow = row + (horizontal ? 0 : length - 1);
      const endCol = col + (horizontal ? length - 1 : 0);

      if (endRow >= BOARD_SIZE || endCol >= BOARD_SIZE) {
        continue;
      }

      const cells = [];
      for (let i = 0; i < length; i += 1) {
        const shipRow = row + (horizontal ? 0 : i);
        const shipCol = col + (horizontal ? i : 0);
        cells.push(board[shipRow][shipCol]);
      }

      if (cells.some((cell) => cell.ship) || touchesAnotherShip(board, row, col, length, horizontal)) {
        continue;
      }

      cells.forEach((cell) => {
        cell.ship = true;
      });
      placed = true;
    }
  });
}

function touchesAnotherShip(board, row, col, length, horizontal) {
  for (let i = 0; i < length; i += 1) {
    const shipRow = row + (horizontal ? 0 : i);
    const shipCol = col + (horizontal ? i : 0);

    for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
      for (let colOffset = -1; colOffset <= 1; colOffset += 1) {
        const neighborRow = shipRow + rowOffset;
        const neighborCol = shipCol + colOffset;

        if (
          neighborRow >= 0 &&
          neighborRow < BOARD_SIZE &&
          neighborCol >= 0 &&
          neighborCol < BOARD_SIZE &&
          board[neighborRow][neighborCol].ship
        ) {
          return true;
        }
      }
    }
  }

  return false;
}

function randomInt(max) {
  return Math.floor(Math.random() * max);
}

function renderBoards() {
  renderBoard(playerBoardEl, playerBoard, true);
  renderBoard(computerBoardEl, computerBoard, false);
  updateCounts();
}

function renderBoard(container, board, revealShips) {
  container.innerHTML = "";

  board.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = getCellClass(cell, revealShips);
      button.setAttribute("aria-label", getCellLabel(cell, revealShips));

      if (!revealShips) {
        button.disabled = gameOver || cell.hit || cell.miss;
        button.addEventListener("click", () => playerAttack(rowIndex, colIndex));
      } else {
        button.disabled = true;
      }

      container.append(button);
    });
  });
}

function getCellClass(cell, revealShips) {
  const classes = ["cell"];

  if (cell.ship && revealShips) {
    classes.push("ship");
  }

  if (cell.hit) {
    classes.push("hit", "revealed");
  }

  if (cell.miss) {
    classes.push("miss", "revealed");
  }

  return classes.join(" ");
}

function getCellLabel(cell, revealShips) {
  if (cell.hit) return "Hit";
  if (cell.miss) return "Miss";
  if (cell.ship && revealShips) return "Your ship";
  return "Water";
}

function playerAttack(row, col) {
  if (gameOver) return;

  const target = computerBoard[row][col];
  if (target.hit || target.miss) return;

  markShot(target);
  const playerMessage = target.ship ? "Direct hit." : "You missed.";

  if (hasLost(computerBoard)) {
    endGame("You win. The enemy fleet is sunk.");
    return;
  }

  renderBoards();
  statusEl.textContent = `${playerMessage} Enemy is firing...`;

  window.setTimeout(() => {
    computerAttack();
  }, 450);
}

function computerAttack() {
  if (gameOver) return;

  const available = [];
  playerBoard.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if (!cell.hit && !cell.miss) {
        available.push({ row: rowIndex, col: colIndex });
      }
    });
  });

  const shot = available[randomInt(available.length)];
  const target = playerBoard[shot.row][shot.col];
  markShot(target);

  if (hasLost(playerBoard)) {
    endGame("You lost. Your fleet has been sunk.");
    return;
  }

  statusEl.textContent = target.ship
    ? "Enemy hit one of your ships. Choose your next target."
    : "Enemy missed. Choose your next target.";
  renderBoards();
}

function markShot(cell) {
  if (cell.ship) {
    cell.hit = true;
  } else {
    cell.miss = true;
  }
}

function hasLost(board) {
  return board.every((row) => row.every((cell) => !cell.ship || cell.hit));
}

function shipCellsLeft(board) {
  return board.reduce((total, row) => {
    return total + row.filter((cell) => cell.ship && !cell.hit).length;
  }, 0);
}

function updateCounts() {
  playerCountEl.textContent = `Ship cells left: ${shipCellsLeft(playerBoard)}`;
  computerCountEl.textContent = `Ship cells left: ${shipCellsLeft(computerBoard)}`;
}

function endGame(message) {
  gameOver = true;
  statusEl.textContent = message;
  renderBoards();
}

function startGame() {
  playerBoard = createBoard();
  computerBoard = createBoard();
  gameOver = false;
  placeShips(playerBoard);
  placeShips(computerBoard);
  statusEl.textContent = "Choose a target on the enemy grid.";
  renderBoards();
}

newGameButton.addEventListener("click", startGame);
startGame();

if (typeof window !== "undefined") {
  window.battleshipTestApi = {
    BOARD_SIZE,
    SHIPS,
    getState() {
      return {
        playerBoard,
        computerBoard,
        gameOver,
      };
    },
    setState(nextState) {
      if (Object.prototype.hasOwnProperty.call(nextState, "playerBoard")) {
        playerBoard = nextState.playerBoard;
      }

      if (Object.prototype.hasOwnProperty.call(nextState, "computerBoard")) {
        computerBoard = nextState.computerBoard;
      }

      if (Object.prototype.hasOwnProperty.call(nextState, "gameOver")) {
        gameOver = nextState.gameOver;
      }
    },
  };
}
