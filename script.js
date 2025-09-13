/* Input from JavaScript */
const readline = require("readline");
const r1 = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});


/* Board */
function Gameboard() {
  const rows = 6;
  const columns = 7;
  const board = [];

  /* Populate the board */
  for (let i = 0; i < rows; i++) {
    board[i] = [];
    for (let j = 0; j < columns; j++) {
      board[i].push(Cell());
    }
  }

  const getBoard = () => board;


  /* Put token into the board */
  const dropToken = (column, player) => {
  
   
    const availableCells = board.filter((row) => row[column].getValue() === 0).map(row => row[column]);

    // If no cells make it through the filter, 
    // the move is invalid. Stop execution.
    if (!availableCells.length) return;

    // Otherwise, I have a valid cell, the last one in the filtered array
    const lowestRow = availableCells.length - 1;
    board[lowestRow][column].addToken(player);

    /* DOUBT */
    return lowestRow;
  };

  // This method will be used to print our board to the console.
  const printBoard = () => {
    const boardWithCellValues = board.map((row) => row.map((cell) => cell.getValue()))
    console.log(boardWithCellValues);
  };

  // Here, we provide an interface for the rest of our
  // application to interact with the board
  return { getBoard, dropToken, printBoard };
}


function Cell() {
  let value = 0;

  // Accept a player's token to change the value of the cell
  const addToken = (player) => {
    value = player;
  };

  // How we will retrieve the current value of this cell through closure
  const getValue = () => value;

  return {
    addToken,
    getValue
  };
}

/* 
** The GameController will be responsible for controlling the 
** flow and state of the game's turns, as well as whether
** anybody has won the game
*/

function GameController(
  playerOneName = "Player One",
  playerTwoName = "Player Two"
) {
  const board = Gameboard();

  const players = [
    {
      name: playerOneName,
      token: 1
    },
    {
      name: playerTwoName,
      token: 2
    }
  ];

  let activePlayer = players[0];

  const switchPlayerTurn = () => {
    activePlayer = activePlayer === players[0] ? players[1] : players[0];
  };
  const getActivePlayer = () => activePlayer;

  const printNewRound = () => {
    board.printBoard();
    console.log(`${getActivePlayer().name}'s turn.`);
  };

 
  const playRound = () => {

    const rawBoard = board.getBoard();

    r1.question("Enter your column(0 - 6): ", function(answer) {
      let column = parseInt(answer);
       // Drop a token for the current player
      if (column > rawBoard[0].length || column < 0) {
        console.log("Column is out of range");
        playRound();
        return;
    }
       
      console.log(
        `Dropping ${getActivePlayer().name}'s token into column ${column}...`
      );
      const lowestRowOfColumn = board.dropToken(column, getActivePlayer().token);
      

      /*  This is where we would check for a winner and handle that logic,
          such as a win message. */
          if (checkWin(rawBoard, lowestRowOfColumn, column, getActivePlayer().token)) {
            console.log(getActivePlayer().name + " wins!");
            r1.close();
            return;
          }
          else if (isBoardFull(board.getBoard())) {
            console.log("It's a tie");
            return;
          }

          // Switch player turn
          switchPlayerTurn();
          printNewRound();

          playRound();
    });
   
  };

  // Initial play game message
  printNewRound();
  
  // For the console version, we will only use playRound, but we will need
  // getActivePlayer for the UI version, so I'm revealing it now
  return {
    playRound,
    getActivePlayer
  };
}

/* DOUBT */
const game = GameController();
game.playRound();


function checkWin(board, row, col, player) {
  const directions = [
    [0, 1],   // right
    [1, 0],   // down
    [1, 1],   // down-right
    [1, -1]   // down-left
  ];

  const inBounds = (r, c) => r >= 0 && r < board.length && c >= 0 && c < board[0].length;

  for (let [dr, dc] of directions) {
    let count = 1; // anchor piece

    // forward direction
    let r = row + dr, c = col + dc;
    while (inBounds(r, c) && board[r][c].getValue() === player) {
      count++;
      r += dr;
      c += dc;
    }

    // backward direction
    r = row - dr; c = col - dc;
    while (inBounds(r, c) && board[r][c].getValue() === player) {
      count++;
      r -= dr;
      c -= dc;
    }

    if (count >= 3) return true; // win found
  }

  return false; // no win
}

function isBoardFull(board) {
  return board.every(row => row.every(cell => cell.getValue() !== 0));
}