(function () {
  const api = window.battleshipTestApi;

  function withRandom(values, callback) {
    const originalRandom = Math.random;
    let index = 0;
    Math.random = () => values[Math.min(index++, values.length - 1)];

    try {
      const result = callback();

      if (result && typeof result.finally === "function") {
        return result.finally(() => {
          Math.random = originalRandom;
        });
      }

      Math.random = originalRandom;
      return result;
    } catch (error) {
      Math.random = originalRandom;
      throw error;
    }
  }

  function emptyCell() {
    return {
      ship: false,
      hit: false,
      miss: false,
    };
  }

  function boardWithShips(ships) {
    const board = createBoard();
    ships.forEach(([row, col]) => {
      board[row][col].ship = true;
    });
    return board;
  }

  function resetState(player = createBoard(), computer = createBoard(), over = false) {
    api.setState({
      playerBoard: player,
      computerBoard: computer,
      gameOver: over,
      setupMode: "battle",
      currentShipIndex: api.SHIPS.length,
      currentShipCells: [],
    });
  }

  test("createBoard returns an 8x8 grid of empty cells", (assert) => {
    const board = createBoard();

    assert.equal(board.length, api.BOARD_SIZE);
    assert.equal(board[0].length, api.BOARD_SIZE);
    assert.deepEqual(board[0][0], emptyCell());
    assert.notEqual(board[0][0], board[0][1], "Each cell should be its own object");
  });

  test("placeShips marks the expected number of ship cells", (assert) => {
    const board = createBoard();
    placeShips(board);

    assert.equal(shipCellsLeft(board), api.SHIPS.reduce((total, length) => total + length, 0));
  });



  test("canPlaceShipAt only rejects out-of-bounds and overlapping placements", (assert) => {
    const board = createBoard();
    board[3][3].ship = true;

    assert.equal(canPlaceShipAt(board, 0, 0, 4, true), true);
    assert.equal(canPlaceShipAt(board, 0, 6, 4, true), false);
    assert.equal(canPlaceShipAt(board, 2, 2, 2, true), true);
    assert.equal(canPlaceShipAt(board, 3, 3, 2, true), false);
  });

  test("manual placement adds ships one square at a time", (assert) => {
    startGame();

    assert.equal(handleManualPlacement(0, 0), true);
    assert.equal(api.getState().currentShipCells.length, 1);
    assert.equal(api.getState().currentShipIndex, 0);
    assert.equal(handleManualPlacement(0, 1), true);
    assert.equal(handleManualPlacement(0, 2), true);
    assert.equal(handleManualPlacement(0, 3), true);

    const state = api.getState();
    assert.equal(state.currentShipIndex, 1);
    assert.equal(state.currentShipCells.length, 0);
    assert.equal(shipCellsLeft(state.playerBoard), 4);
    assert.equal(document.querySelector("#status").textContent, "Place length 3 ship: 0/3 squares added.");
  });

  test("manual placement accepts scattered and adjacent empty squares", (assert) => {
    startGame();

    assert.equal(handleManualPlacement(0, 0), true);
    assert.equal(handleManualPlacement(3, 3), true);
    assert.equal(handleManualPlacement(1, 1), true);
    assert.equal(handleManualPlacement(0, 1), true);
    assert.equal(handleManualPlacement(0, 0), false, "Occupied squares still cannot be reused");

    const state = api.getState();
    assert.equal(state.currentShipIndex, 1);
    assert.equal(shipCellsLeft(state.playerBoard), 4);
  });
  test("randomInt floors Math.random within the requested max", (assert) => {
    withRandom([0, 0.49, 0.99], () => {
      assert.equal(randomInt(10), 0);
      assert.equal(randomInt(10), 4);
      assert.equal(randomInt(10), 9);
    });
  });

  test("renderBoards renders both boards and updates counts", (assert) => {
    resetState(boardWithShips([[0, 0]]), boardWithShips([[1, 1], [1, 2]]));
    renderBoards();

    assert.equal(document.querySelectorAll("#player-board .cell").length, 64);
    assert.equal(document.querySelectorAll("#computer-board .cell").length, 64);
    assert.equal(document.querySelector("#player-count").textContent, "Ship cells left: 1");
    assert.equal(document.querySelector("#computer-count").textContent, "Ship cells left: 2");
  });

  test("renderBoard reveals player ships and hides enemy ships", (assert) => {
    const board = boardWithShips([[0, 0]]);
    const container = document.createElement("div");

    renderBoard(container, board, true);
    assert(container.querySelector(".ship"), "Revealed boards should show ship cells");
    assert.equal(container.querySelector("button").disabled, true);

    renderBoard(container, board, false);
    assert.equal(container.querySelector(".ship"), null, "Hidden boards should not show ship cells");
    assert.equal(container.querySelector("button").disabled, false);
  });

  test("getCellClass returns class names for ship, hit, and miss states", (assert) => {
    assert.equal(getCellClass({ ship: true, hit: false, miss: false }, true), "cell ship");
    assert.equal(getCellClass({ ship: true, hit: true, miss: false }, true), "cell ship hit revealed");
    assert.equal(getCellClass({ ship: false, hit: false, miss: true }, false), "cell miss revealed");
  });

  test("getCellLabel returns accessible labels for each cell state", (assert) => {
    assert.equal(getCellLabel({ ship: true, hit: true, miss: false }, true), "Hit");
    assert.equal(getCellLabel({ ship: false, hit: false, miss: true }, false), "Miss");
    assert.equal(getCellLabel({ ship: true, hit: false, miss: false }, true), "Your ship");
    assert.equal(getCellLabel({ ship: true, hit: false, miss: false }, false), "Water");
  });

  test("playerAttack marks enemy target and lets the computer answer", async (assert) => {
    const player = boardWithShips([[0, 0]]);
    const computer = boardWithShips([[2, 2], [4, 4]]);
    resetState(player, computer);

    await withRandom([0], () => {
      playerAttack(2, 2);
      return new Promise((resolve) => window.setTimeout(resolve, 520));
    });

    assert.equal(computer[2][2].hit, true);
    assert.equal(player[0][0].hit || player[0][0].miss, true, "Computer should take a shot");
  });

  test("playerAttack ignores repeat shots and stopped games", (assert) => {
    const computer = boardWithShips([[1, 1]]);
    computer[1][1].hit = true;
    resetState(boardWithShips([[0, 0]]), computer);

    playerAttack(1, 1);
    assert.equal(document.querySelector("#status").textContent.includes("Enemy is firing"), false);

    resetState(boardWithShips([[0, 0]]), boardWithShips([[1, 1]]), true);
    playerAttack(1, 1);
    assert.equal(api.getState().computerBoard[1][1].hit, false);
  });

  test("computerAttack marks one available player cell", (assert) => {
    const player = boardWithShips([[7, 7]]);
    resetState(player, createBoard());

    withRandom([0.99], () => computerAttack());

    assert.equal(player[7][7].hit, true);
  });

  test("markShot records hits for ships and misses for water", (assert) => {
    const ship = { ship: true, hit: false, miss: false };
    const water = emptyCell();

    markShot(ship);
    markShot(water);

    assert.equal(ship.hit, true);
    assert.equal(ship.miss, false);
    assert.equal(water.hit, false);
    assert.equal(water.miss, true);
  });

  test("hasLost returns true only when every ship cell is hit", (assert) => {
    const board = boardWithShips([[0, 0], [0, 1]]);

    assert.equal(hasLost(board), false);
    board[0][0].hit = true;
    board[0][1].hit = true;
    assert.equal(hasLost(board), true);
  });

  test("shipCellsLeft counts unhit ship cells", (assert) => {
    const board = boardWithShips([[0, 0], [0, 1], [0, 2]]);
    board[0][1].hit = true;

    assert.equal(shipCellsLeft(board), 2);
  });

  test("updateCounts writes current ship counts to the page", (assert) => {
    resetState(boardWithShips([[0, 0], [0, 1]]), boardWithShips([[1, 1]]));
    updateCounts();

    assert.equal(document.querySelector("#player-count").textContent, "Ship cells left: 2");
    assert.equal(document.querySelector("#computer-count").textContent, "Ship cells left: 1");
  });

  test("endGame sets gameOver, status text, and disables enemy cells", (assert) => {
    resetState(boardWithShips([[0, 0]]), boardWithShips([[1, 1]]));
    endGame("Finished");

    assert.equal(api.getState().gameOver, true);
    assert.equal(document.querySelector("#status").textContent, "Finished");
    assert.equal(document.querySelector("#computer-board button").disabled, true);
  });

  test("startGame initializes manual placement by default", (assert) => {
    startGame();
    const state = api.getState();

    assert.equal(state.gameOver, false);
    assert.equal(state.setupMode, "manual");
    assert.equal(state.currentShipIndex, 0);
    assert.equal(state.currentShipCells.length, 0);
    assert.equal(shipCellsLeft(state.playerBoard), 0);
    assert.equal(shipCellsLeft(state.computerBoard), 14);
    assert.equal(document.querySelector("#status").textContent, "Place length 4 ship: 0/4 squares added.");
    assert.equal(document.querySelector("#computer-board button").disabled, true);
  });

  test("autoPlacePlayerShips places the player fleet and starts battle mode", (assert) => {
    startGame();
    autoPlacePlayerShips();
    const state = api.getState();

    assert.equal(state.setupMode, "battle");
    assert.equal(shipCellsLeft(state.playerBoard), 14);
    assert.equal(document.querySelector("#status").textContent, "Choose a target on the enemy grid.");
    assert.equal(document.querySelector("#computer-board button").disabled, false);
  });
})();

