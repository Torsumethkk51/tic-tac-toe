const config = {
  // board
  boardWidth: 400,
  boardHeight: 400,
  boardColor: "white",
  boardLineThick: 3,
  boardLineColor: "black",
  nBoard: 3,
}

const board = [];

const boardDOM = document.getElementById("board");

const tiles = [];

const tileWidth = config.boardWidth / 3;
const tileHeight = config.boardHeight / 3;
const tilePadding = 30;

let players = {
  player: "x",
  bot: "o"
}
let currentPlayer = Math.random() < 0.5 ?
    players.player // random value less than 0.5
  :
    players.bot; // random value more than 0.5

let winnerDOM = document.getElementById("winner");

let winner = null;

function createBoard(board, n) {
  for (let row = 0; row < n; row++) { 
    let newRow = [];
    for (let row = 0; row < n; row++) {
      newRow.push("");
    }
    board.push(newRow);
  } 
}

function drawLine(parent, type, distance) {
  let line = document.createElement("div");
  line.style.position = "absolute";
  switch(type) {
    case "horizontal":
      line.style.width = `${config.boardWidth}px`;
      line.style.height = `${config.boardLineThick}px`;
      line.style.top = `${distance}px`;
      break;
    case "vertical":
      line.style.width = `${config.boardLineThick}px`;
      line.style.height = `${config.boardHeight}px`;
      line.style.left = `${distance}px`;
      break;
    default:
      console.error("Didn't handle this case: ", type);
  }
  line.style.backgroundColor = config.boardLineColor;
  parent.appendChild(line);
}

function placePiece(row, col, who) {
  let tileIndex = (row * config.nBoard) + col;
  let pieceWidth = tileWidth - tilePadding;
  let pieceHeight = tileHeight - tilePadding;
  let piece = document.createElement("img");

  piece.style.width = `${pieceWidth}px`;
  piece.style.height = `${pieceHeight}px`;
  piece.src = `${who}.png`;

  board[row][col] = who;
  tiles[tileIndex].appendChild(piece);
}

function checkAllSame(array) {
  if (array[0] == "") return;

  let isAllSame = true;

  let ref = array[0];

  array.forEach(element => {
    if (element != ref) isAllSame = false;
  });

  return isAllSame;
}

function checkWinner(board) {
  let winner = null;

  // check row
  for (let row = 0; row < config.nBoard; row++) {
    let boardRow = board[row];
    if (checkAllSame(boardRow)) winner = boardRow[0];
  }

  // check col
  for (let col = 0; col < config.nBoard; col++) {
    let boardCol = [];
    for (let row = 0; row < config.nBoard; row++) {
      boardCol.push(board[row][col]);
    }
    if (checkAllSame(boardCol)) winner = boardCol[0];
  }

  // check diagonal axis
  let mainAxis = [];
  let subAxis = [];
  for (let row = 0; row < config.nBoard; row++) {
    for (let col = 0; col < config.nBoard; col++) {
      if (col == row) {
        mainAxis.push(board[row][col]);
      }
      if (col + row == config.nBoard - 1) {
        subAxis.push(board[row][col]);
      }
    }
  }
  if (checkAllSame(mainAxis)) winner = mainAxis[0];
  if (checkAllSame(subAxis)) winner = subAxis[0];

  return winner;
}

function winnerAnnouce() {
  if (!winner) return;

  winnerDOM.textContent = `Winner: ${winner}`;
}

function botPlay() {
  // if first player random not done yet
  if (!currentPlayer) return;

  // can't play if game is ended
  if (winner) return;

  const avaliable = [];

  for (let row = 0; row < config.nBoard; row++) {
    for (let col = 0; col < config.nBoard; col++) {
      if (board[row][col] == "") {
        avaliable.push({ row: row, col: col });
      }
    }
  }

  if (avaliable.length > 0) {
    const spot = avaliable[Math.floor(Math.random() * avaliable.length)];
    placePiece(spot.row, spot.col, players.bot);

    winner = checkWinner(board);
    if (winner) {
      winnerAnnouce();
    }
  }
} 

function playerClick(row, col) {
  // if first player random not done yet
  if (!currentPlayer) return;

  // can't click if game is ended
  if (winner) return;

  let tileIndex = (row * config.nBoard) + col;

  if (tiles[tileIndex].childElementCount != 0) return;

  placePiece(row, col, players.player);
  
  winner = checkWinner(board);
  if (winner) {
    winnerAnnouce();
  }

  // player swap to bot and stap to player again
  if (currentPlayer == players.player) {
    currentPlayer = players.bot;
    botPlay();
    currentPlayer = players.player
  }
}

function createTiles(parent) {
  for (let row = 0; row < config.nBoard; row++) {
    for (let col = 0; col < config.nBoard; col++) {
      let tile = document.createElement("div");
      tile.style.width = `${tileWidth}px`;
      tile.style.height = `${tileHeight}px`;
      tile.style.display = "flex";
      tile.style.justifyContent = "center";
      tile.style.alignItems = "center";

      tile.addEventListener("click", () => playerClick(row, col));

      tiles.push(tile);
      parent.appendChild(tile);
    }
  }
}

createBoard(board, config.nBoard);
console.log(board);

boardDOM.style.width = `${config.boardWidth}px`;
boardDOM.style.height = `${config.boardHeight}px`;
boardDOM.style.backgroundColor = config.boardColor;
boardDOM.style.display = "grid";
boardDOM.style.gridTemplateColumns = `repeat(${config.nBoard}, 1fr)`;
boardDOM.style.position = "relative";

drawLine(boardDOM, "vertical", tileWidth);
drawLine(boardDOM, "vertical", tileWidth * 2);
drawLine(boardDOM, "horizontal", tileHeight);
drawLine(boardDOM, "horizontal", tileHeight * 2);

createTiles(boardDOM);

if (currentPlayer == players.bot) {
  botPlay();
  currentPlayer = players.player
}