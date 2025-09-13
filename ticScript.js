function Gameboard() {
    const rows = 3;
    const columns = 3;
    const board = [];
    let isActive = true;

    for (let i = 0; i < rows; i++) {
        board[i] = [];
        for (let j = 0; j < columns; j++) {
            board[i].push(Cell());
        }
    }

    const getBoard = () => board;
    
    const setGameStatus = (trueOrFalse) => isActive = trueOrFalse;

    const printBoard = () => {
        const boardWithCellValues = board.map(row => row.map(cell => cell.getToken()));
        console.log(boardWithCellValues);
    }

    const dropToken = (row, column, player) => {
        if (isActive === false) return;
        board[row][column].addToken(player);
    }

    return {
        getBoard,
        printBoard,
        dropToken,
        setGameStatus
    };
}

function Cell() {
    let value = '';

    const addToken = (token) => {
        value = token;
    };

    const getToken = () => value;

    return {
        addToken,
        getToken
    };
}

function GameController(playerOneName = "Player One", playerTwoName = "Player Two") {
    const board = Gameboard();

    const players = [
        {
            name: playerOneName,
            token: 'X'
        },
        {
            name: playerTwoName,
            token: 'O'
        }
    ];

    let activePlayer = players[0];

    const switchPlayerTurn = () => {
        activePlayer = activePlayer === players[0] ? players[1] : players[0];
    }

    const getActivePlayer = () => activePlayer;

    const resetGame = () => {
        resetBoard(board.getBoard());
        board.setGameStatus(true);
        activePlayer = players[0];
    }
 
    // const printNewRound = () => {
    //     board.printBoard();
    //     console.log(`${getActivePlayer().name}'s turn`);
    // }

    const playRound = (row, column) => {
        const rawBoard = board.getBoard();

            console.log(`Dropping ${getActivePlayer().name} token's into board[${row}][${column}]`);


            if (rawBoard[row][column].getToken() === '') {
                board.dropToken(row, column, getActivePlayer().token);

                if(checkWin(rawBoard, row, column, getActivePlayer().token)) {
                    winningScreen(getActivePlayer().name);
                    board.setGameStatus(false);
                    
                    return;
                }
                else if (isBoardFull(board.getBoard())) {
                    winningScreen("It's a tie. No one");
                    board.setGameStatus(false);
                    return;
                }

                    switchPlayerTurn();
            }
           

            // printNewRound();
            // playRound();
};

// printNewRound();

return {
    playRound,
    getActivePlayer,
    getBoard: board.getBoard,
    resetGame
    };
}

function ScreenController(playerOneName, playerTwoName) {
    const game = GameController(playerOneName, playerTwoName);

    const boardDiv = document.querySelector(".board");
    
    const updateScreen = () => {
        boardDiv.textContent = "";

        const board = game.getBoard();
        const activePlayer = game.getActivePlayer();

        board.forEach((row, rowIndex) => {
            row.forEach((cell, col) => {
                const cellButton = document.createElement("button");
                cellButton.classList.add("cell");

                cellButton.dataset.column = col;
                cellButton.dataset.row = rowIndex;

                cellButton.textContent = cell.getToken();
                boardDiv.appendChild(cellButton);
            })
        })
    }


    function clickHandler(e) {
        const selectedColumn = e.target.dataset.column;
        const selectedRow = e.target.dataset.row;

        if (!selectedColumn || !selectedRow) return;

        game.playRound(parseInt(selectedRow), parseInt(selectedColumn));
        updateScreen();
    }

    boardDiv.addEventListener("click", clickHandler);

    updateScreen();

    const playAgainButton = document.querySelector(".play-again");
    playAgainButton.addEventListener("click", () => {
        game.resetGame();
        document.querySelector(".winnerScreen").classList.add("hidden");
        updateScreen();

    });

}

document.querySelector(".start").addEventListener("click", () => {
    const playerOneName = document.querySelector("#player-1").value;
    const playerTwoName = document.querySelector("#player-2").value;

    ScreenController(playerOneName, playerTwoName);
});

function checkWin(board, row, column, player) {
    const directions = [
        [0, 1],
        [1, 0],
        [1, 1],
        [1, -1]
    ];

    const inBounds = (r, c) => r >= 0 && r < board.length && c >= 0 && c < board[0].length;

    for (let [dr, dc] of directions) {
        let count = 1;

        let r = row + dr, c = column + dc;
        while (inBounds(r, c) && board[r][c].getToken() === player) {
            count++;
            r += dr;
            c += dc;
        }


        r = row - dr, c = column - dc;
        while (inBounds(r, c) && board[r][c].getToken() === player) {
            count++;
            r -= dr;
            c -= dc;
        }

        if (count === 3) return true;

      
    }
      return false;
}

function isBoardFull(board) {
    return board.every(row => row.every(cell => cell.getToken() !== ""));
}

function winningScreen(player) {
    const winner = document.querySelector(".winner");
    winner.textContent = player + " Wins!";
    document.querySelector(".winnerScreen").classList.remove("hidden");
}

function resetBoard(board) {
    board.forEach(row => {
        row.forEach(cell => {
            cell.addToken("");
        });
    });
}