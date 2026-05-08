const board = document.getElementById("board");

let gameBoard = [
  ["br","bn","bb","bq","bk","bb","bn","br"],
  ["bp","bp","bp","bp","bp","bp","bp","bp"],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  [null,null,null,null,null,null,null,null],
  ["wp","wp","wp","wp","wp","wp","wp","wp"],
  ["wr","wn","wb","wq","wk","wb","wn","wr"]
];

let whiteKingMoved = false;
let blackKingMoved = false;

let whiteLeftRookMoved = false;
let whiteRightRookMoved = false;

let blackLeftRookMoved = false;
let blackRightRookMoved = false;

let dragged = null;
let selectedSquare = null;
let currentTurn = "w"; // w = white, b = black
let selectedPiece = null;
let possibleMoves = [];
let promotionData = null;
let gameOver = false;



function drawBoard() {
  board.innerHTML = "";

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {

      const square = document.createElement("div");
      square.classList.add("square");

      // board colors
      if ((row + col) % 2 === 0) square.classList.add("white");
      else square.classList.add("black");

      square.dataset.row = row;
      square.dataset.col = col;

      // 🟡 highlight moves
      if (possibleMoves.some(m => m.row === row && m.col === col)) {
        square.classList.add("highlight-move");
      }

      // click to select piece
      square.addEventListener("click", () => onSquareClick(row, col));

      // drag support
      square.addEventListener("dragover", (e) => e.preventDefault());
      square.addEventListener("drop", onDrop);

      let piece = gameBoard[row][col];

      if (piece) {
        const img = document.createElement("img");
        img.src = getPiece(piece);
        img.classList.add("piece");

        img.draggable = true;
        img.dataset.row = row;
        img.dataset.col = col;

        img.addEventListener("dragstart", onDragStart);

        square.appendChild(img); // ✅ only ONE piece element
      }

      board.appendChild(square);
    }
  }
}



function getPiece(piece) {
  return `pieces/${piece}.png`;
 {
  const pieces = {
    wp: "♙", wr: "♖", wn: "♘", wb: "♗", wq: "♕", wk: "♔",
    bp: "♟", br: "♜", bn: "♞", bb: "♝", bq: "♛", bk: "♚"
  };
  return pieces[piece];
}

function handleClick(e) {
  const row = parseInt(e.target.dataset.row);
  const col = parseInt(e.target.dataset.col);

  let clickedPiece = gameBoard[row][col];

  // First click → select piece
  if (selectedSquare === null) {
    if (clickedPiece && clickedPiece[0] === currentTurn) {
      selectedSquare = { row, col };
    }
  }

  // Second click → move piece
  else {
    movePiece(selectedSquare.row, selectedSquare.col, row, col);
    selectedSquare = null;
  }

  drawBoard();
}}

function movePiece(r1, c1, r2, c2) {
  let piece = gameBoard[r1][c1];

  if (!piece || piece[0] !== currentTurn) return;
  if (!isValidMove(r1, c1, r2, c2, piece)) return;

  let temp = gameBoard[r2][c2];

  // simulate
  gameBoard[r2][c2] = piece;
  gameBoard[r1][c1] = null;

  // illegal if king in check
  if (isKingInCheck(currentTurn)) {
    gameBoard[r1][c1] = piece;
    gameBoard[r2][c2] = temp;
    return;
  }

  // switch turn
  currentTurn = currentTurn === "w" ? "b" : "w";

  // check game state
  if (isCheckmate(currentTurn)) {
    alert("CHECKMATE! " + (currentTurn === "w" ? "Black" : "White") + " wins!");
  } 
  else if (isStalemate(currentTurn)) {
    alert("STALEMATE! Draw game.");
  }
}

function isValidMove(r1, c1, r2, c2, piece) {
  let type = piece[1];

  if (type === "p") return isValidPawnMove(r1, c1, r2, c2, piece);
  if (type === "r") return isValidRookMove(r1, c1, r2, c2, piece);
  if (type === "b") return isValidBishopMove(r1, c1, r2, c2, piece);
  if (type === "n") return isValidKnightMove(r1, c1, r2, c2, piece);
  if (type === "q") return isValidQueenMove(r1, c1, r2, c2, piece);
  if (type === "k") return isValidKingMove(r1, c1, r2, c2, piece);

  return false;
}

function isValidPawnMove(r1, c1, r2, c2, piece) {
  let direction = piece[0] === "w" ? -1 : 1;
  let startRow = piece[0] === "w" ? 6 : 1;

  let target = gameBoard[r2][c2];

  // Move forward 1
  if (c1 === c2 && r2 === r1 + direction && target === null) {
    return true;
  }

  // Move forward 2 (first move)
  if (
    c1 === c2 &&
    r1 === startRow &&
    r2 === r1 + 2 * direction &&
    target === null &&
    gameBoard[r1 + direction][c1] === null
  ) {
    return true;
  }

  // Capture diagonally
  if (
    Math.abs(c2 - c1) === 1 &&
    r2 === r1 + direction &&
    target !== null &&
    target[0] !== piece[0]
  ) {
    return true;
  }

  return false;
}

function isValidRookMove(r1, c1, r2, c2, piece) {
  // must move in straight line
  if (r1 !== r2 && c1 !== c2) return false;

  //  path blocking check
  let stepR = r2 === r1 ? 0 : (r2 > r1 ? 1 : -1);
  let stepC = c2 === c1 ? 0 : (c2 > c1 ? 1 : -1);

  let r = r1 + stepR;
  let c = c1 + stepC;

  while (r !== r2 || c !== c2) {
    if (gameBoard[r][c] !== null) return false;
    r += stepR;
    c += stepC;
  }

  // cannot capture own piece
  let target = gameBoard[r2][c2];
  return !target || target[0] !== piece[0];
}

function isValidBishopMove(r1, c1, r2, c2, piece) {
  // must move diagonally
  if (Math.abs(r2 - r1) !== Math.abs(c2 - c1)) return false;

  let stepR = r2 > r1 ? 1 : -1;
  let stepC = c2 > c1 ? 1 : -1;

  let r = r1 + stepR;
  let c = c1 + stepC;

  while (r !== r2 && c !== c2) {
    if (gameBoard[r][c] !== null) return false;
    r += stepR;
    c += stepC;
  }

  let target = gameBoard[r2][c2];
  return !target || target[0] !== piece[0];
}

function isValidKnightMove(r1, c1, r2, c2, piece) {
  let dr = Math.abs(r2 - r1);
  let dc = Math.abs(c2 - c1);

  // L shape
  if (!((dr === 2 && dc === 1) || (dr === 1 && dc === 2))) {
    return false;
  }

  let target = gameBoard[r2][c2];
  return !target || target[0] !== piece[0];
}

function isValidQueenMove(r1, c1, r2, c2, piece) {
  return (
    isValidRookMove(r1, c1, r2, c2, piece) ||
    isValidBishopMove(r1, c1, r2, c2, piece)
  );
}


function isValidKingMove(r1, c1, r2, c2, piece) {

  let dr = Math.abs(r2 - r1);
  let dc = Math.abs(c2 - c1);

  // normal king move
  if (dr <= 1 && dc <= 1) {
    let target = gameBoard[r2][c2];
    return !target || target[0] !== piece[0];
  }

  // ================= CASTLING =================

  // WHITE KING
  if (piece === "wk" && r1 === 7 && c1 === 4) {

    // kingside
    if (
      r2 === 7 && c2 === 6 &&
      !whiteKingMoved &&
      !whiteRightRookMoved &&
      gameBoard[7][5] === null &&
      gameBoard[7][6] === null &&
      !isSquareAttacked(7,4,"b") &&
      !isSquareAttacked(7,5,"b") &&
      !isSquareAttacked(7,6,"b")
    ) {
      return true;
    }

    // queenside
    if (
      r2 === 7 && c2 === 2 &&
      !whiteKingMoved &&
      !whiteLeftRookMoved &&
      gameBoard[7][1] === null &&
      gameBoard[7][2] === null &&
      gameBoard[7][3] === null &&
      !isSquareAttacked(7,4,"b") &&
      !isSquareAttacked(7,3,"b") &&
      !isSquareAttacked(7,2,"b")
    ) {
      return true;
    }
  }

  // BLACK KING
  if (piece === "bk" && r1 === 0 && c1 === 4) {

    // kingside
    if (
      r2 === 0 && c2 === 6 &&
      !blackKingMoved &&
      !blackRightRookMoved &&
      gameBoard[0][5] === null &&
      gameBoard[0][6] === null &&
      !isSquareAttacked(0,4,"w") &&
      !isSquareAttacked(0,5,"w") &&
      !isSquareAttacked(0,6,"w")
    ) {
      return true;
    }

    // queenside
    if (
      r2 === 0 && c2 === 2 &&
      !blackKingMoved &&
      !blackLeftRookMoved &&
      gameBoard[0][1] === null &&
      gameBoard[0][2] === null &&
      gameBoard[0][3] === null &&
      !isSquareAttacked(0,4,"w") &&
      !isSquareAttacked(0,3,"w") &&
      !isSquareAttacked(0,2,"w")
    ) {
      return true;
    }
  }

  return false;
}

function findKing(color) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      let piece = gameBoard[r][c];
      if (piece === color + "k") {
        return { r, c };
      }
    }
  }
}


function isSquareUnderAttack(row, col, attackerColor) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      let piece = gameBoard[r][c];

      if (piece && piece[0] === attackerColor) {
        if (isValidMove(r, c, row, col, piece)) {
          return true;
        }
      }
    }
  }
  return false;
}


function isKingInCheck(color) {
  let king = findKing(color);
  let opponent = color === "w" ? "b" : "w";

  return isSquareUnderAttack(king.r, king.c, opponent);
}

function hasAnyValidMove(color) {
  for (let r1 = 0; r1 < 8; r1++) {
    for (let c1 = 0; c1 < 8; c1++) {

      let piece = gameBoard[r1][c1];

      if (piece && piece[0] === color) {

        for (let r2 = 0; r2 < 8; r2++) {
          for (let c2 = 0; c2 < 8; c2++) {

            if (isValidMove(r1, c1, r2, c2, piece)) {

              // 🧪 simulate move
              let temp = gameBoard[r2][c2];

              gameBoard[r2][c2] = piece;
              gameBoard[r1][c1] = null;

              let stillInCheck = isKingInCheck(color);

              // undo move
              gameBoard[r1][c1] = piece;
              gameBoard[r2][c2] = temp;

              if (!stillInCheck) return true;
            }
          }
        }
      }
    }
  }
  return false;
}


function isCheckmate(color) {
  if (!isKingInCheck(color)) return false;

  return !hasAnyValidMove(color);
}


function isStalemate(color) {
  if (isKingInCheck(color)) return false;

  return !hasAnyValidMove(color);
}




function onDragStart(e) {
  dragged = {
    row: parseInt(e.target.dataset.row),
    col: parseInt(e.target.dataset.col)
  };

  // make dragged piece slightly transparent
  e.target.style.opacity = "0.6";
  e.target.style.transform = "scale(1.1)";
}



function onDrop(e) {
  e.preventDefault();
  const pieceElements = document.querySelectorAll(".piece");

  pieceElements.forEach(p => {
    p.style.opacity = "1";
    p.style.transform = "scale(1)";
  });


  const r2 = parseInt(e.currentTarget.dataset.row);
  const c2 = parseInt(e.currentTarget.dataset.col);

  if (!dragged) return;

  let r1 = dragged.row;
  let c1 = dragged.col;

  let piece = gameBoard[r1][c1];

  // only allow correct turn
  if (!piece || piece[0] !== currentTurn) return;

  // validate move using your existing engine
  if (!isValidMove(r1, c1, r2, c2, piece)) return;
  

  let temp = gameBoard[r2][c2];

  gameBoard[r2][c2] = piece;
  gameBoard[r1][c1] = null;

  // ================= PAWN PROMOTION =================

if (piece === "wp" && r2 === 0) {

  promotionData = {
    row: r2,
    col: c2,
    color: "w"
  };

  document.getElementById("promotionModal")
    .classList.remove("hidden");

  return;
}

if (piece === "bp" && r2 === 7) {

  promotionData = {
    row: r2,
    col: c2,
    color: "b"
  };

  document.getElementById("promotionModal")
    .classList.remove("hidden");

  return;
}

  // ================= MOVE ROOK FOR CASTLING =================

// WHITE KINGSIDE
if (piece === "wk" && r1 === 7 && c1 === 4 && r2 === 7 && c2 === 6) {
  gameBoard[7][5] = gameBoard[7][7];
  gameBoard[7][7] = null;
}

// WHITE QUEENSIDE
if (piece === "wk" && r1 === 7 && c1 === 4 && r2 === 7 && c2 === 2) {
  gameBoard[7][3] = gameBoard[7][0];
  gameBoard[7][0] = null;
}

// BLACK KINGSIDE
if (piece === "bk" && r1 === 0 && c1 === 4 && r2 === 0 && c2 === 6) {
  gameBoard[0][5] = gameBoard[0][7];
  gameBoard[0][7] = null;
}

// BLACK QUEENSIDE
if (piece === "bk" && r1 === 0 && c1 === 4 && r2 === 0 && c2 === 2) {
  gameBoard[0][3] = gameBoard[0][0];
  gameBoard[0][0] = null;
}

  // prevent moving into check
  if (isKingInCheck(currentTurn)) {
    gameBoard[r1][c1] = piece;
    gameBoard[r2][c2] = temp;
    return;
    
  }

  // ================= UPDATE MOVED FLAGS =================

// kings
if (piece === "wk") whiteKingMoved = true;
if (piece === "bk") blackKingMoved = true;

// white rooks
if (piece === "wr") {
  if (r1 === 7 && c1 === 0) whiteLeftRookMoved = true;
  if (r1 === 7 && c1 === 7) whiteRightRookMoved = true;
}

// black rooks
if (piece === "br") {
  if (r1 === 0 && c1 === 0) blackLeftRookMoved = true;
  if (r1 === 0 && c1 === 7) blackRightRookMoved = true;
}

  currentTurn = currentTurn === "w" ? "b" : "w";
  updateGameStatus();
  drawBoard();

  // trigger AI if black
  if (currentTurn === "b") {
    setTimeout(makeAIMove, 300);
  }

  dragged = null;
}


const music = document.getElementById("bg-music");
const btn = document.getElementById("musicBtn");

let isPlaying = false;

function toggleMusic() {
  if (!isPlaying) {
    music.play();
    btn.innerText = "⏸ Pause Drake";
  } else {
    music.pause();
    btn.innerText = "▶ Play Drake";
  }

  isPlaying = !isPlaying;
}


function startGame() {
  // show board
  document.getElementById("board").classList.add("active");

  // hide start button
  document.getElementById("startBtn").style.display = "none";

  // show score + end button
  document.getElementById("menuBar").classList.add("active");

  drawBoard();
}



function onSquareClick(row, col) {
  const piece = gameBoard[row][col];

  // If clicking a piece → select it
  if (piece) {
    selectedPiece = { row, col, type: piece };
    possibleMoves = getMoves(row, col, piece);
  } else {
    selectedPiece = null;
    possibleMoves = [];
  }

  drawBoard();
}

function getMoves(row, col, piece) {
  let moves = [];

  const isWhite = piece.startsWith("w");
  const enemy = isWhite ? "b" : "w";

  // ================= PAWN =================
  if (piece === "wp" || piece === "bp") {
    const dir = piece === "wp" ? -1 : 1;
    const startRow = piece === "wp" ? 6 : 1;

    // forward 1
    if (!gameBoard[row + dir]?.[col]) {
      moves.push({ row: row + dir, col });

      // forward 2
      if (row === startRow && !gameBoard[row + 2 * dir]?.[col]) {
        moves.push({ row: row + 2 * dir, col });
      }
    }

    // capture left
    if (col > 0) {
      let target = gameBoard[row + dir]?.[col - 1];
      if (target && target.startsWith(enemy)) {
        moves.push({ row: row + dir, col: col - 1 });
      }
    }

    // capture right
    if (col < 7) {
      let target = gameBoard[row + dir]?.[col + 1];
      if (target && target.startsWith(enemy)) {
        moves.push({ row: row + dir, col: col + 1 });
      }
    }
  }

  // ================= ROOK =================
  if (piece[1] === "r") {
    moves.push(...getSlidingMoves(row, col, enemy, [
      [1, 0], [-1, 0], [0, 1], [0, -1]
    ]));
  }

  // ================= BISHOP =================
  if (piece[1] === "b") {
    moves.push(...getSlidingMoves(row, col, enemy, [
      [1, 1], [1, -1], [-1, 1], [-1, -1]
    ]));
  }

  // ================= QUEEN =================
  if (piece[1] === "q") {
    moves.push(...getSlidingMoves(row, col, enemy, [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [1, -1], [-1, 1], [-1, -1]
    ]));
  }

  // ================= KNIGHT =================
  if (piece[1] === "n") {
    const knightMoves = [
      [2, 1], [2, -1], [-2, 1], [-2, -1],
      [1, 2], [1, -2], [-1, 2], [-1, -2]
    ];

    knightMoves.forEach(([dr, dc]) => {
      let r = row + dr;
      let c = col + dc;

      if (r >= 0 && r < 8 && c >= 0 && c < 8) {
        let target = gameBoard[r][c];
        if (!target || target.startsWith(enemy)) {
          moves.push({ row: r, col: c });
        }
      }
    });
  }

  // ================= KING =================
  if (piece[1] === "k") {
    const kingMoves = [
      [1,0], [-1,0], [0,1], [0,-1],
      [1,1], [1,-1], [-1,1], [-1,-1]
    ];

    kingMoves.forEach(([dr, dc]) => {
      let r = row + dr;
      let c = col + dc;

      if (r >= 0 && r < 8 && c >= 0 && c < 8) {
        let target = gameBoard[r][c];
        if (!target || target.startsWith(enemy)) {
          moves.push({ row: r, col: c });
        }
      }
    });
  }

  return moves;
}

function getSlidingMoves(row, col, enemy, directions) {
  let moves = [];

  directions.forEach(([dr, dc]) => {
    let r = row + dr;
    let c = col + dc;

    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      let target = gameBoard[r][c];

      if (!target) {
        moves.push({ row: r, col: c });
      } else {
        if (target.startsWith(enemy)) {
          moves.push({ row: r, col: c });
        }
        break; // blocked
      }

      r += dr;
      c += dc;
    }
  });

  return moves;
}




function isSquareAttacked(row, col, attackerColor) {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      let piece = gameBoard[r][c];

      if (piece && piece.startsWith(attackerColor)) {
        let moves = getMoves(r, c, piece);

        if (moves.some(m => m.row === row && m.col === col)) {
          return true;
        }
      }
    }
  }
  return false;
}


function isCheck(color) {
  const enemy = color === "w" ? "b" : "w";

  // 1. find king position
  let kingPos = null;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (gameBoard[r][c] === color + "k") {
        kingPos = { row: r, col: c };
        break;
      }
    }
    if (kingPos) break;
  }

  // safety check
  if (!kingPos) return false;

  // 2. check all enemy pieces
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {

      let piece = gameBoard[r][c];

      if (piece && piece.startsWith(enemy)) {

        let moves = getMoves(r, c, piece);

        for (let m of moves) {
          if (m.row === kingPos.row && m.col === kingPos.col) {
            return true; // king is under attack
          }
        }
      }
    }
  }

  return false;
}



function simulateMove(from, to) {
  let temp = gameBoard[to.row][to.col];

  gameBoard[to.row][to.col] = gameBoard[from.row][from.col];
  gameBoard[from.row][from.col] = null;

  return temp;
}

function undoMove(from, to, captured) {
  gameBoard[from.row][from.col] = gameBoard[to.row][to.col];
  gameBoard[to.row][to.col] = captured;
}


function isCheckmate(color) {
  if (!isCheck(color)) return false;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {

      let piece = gameBoard[r][c];

      if (piece && piece.startsWith(color)) {

        let moves = getMoves(r, c, piece);

        for (let move of moves) {

          let captured = simulateMove({row: r, col: c}, move);

          if (!isCheck(color)) {
            undoMove({row: r, col: c}, move, captured);
            return false; // escape exists
          }

          undoMove({row: r, col: c}, move, captured);
        }
      }
    }
  }

  return true;
}

function updateGameStatus() {

  if (gameOver) return;
  // reset message
  const statusBox = document.getElementById("gameStatus");
  statusBox.style.display = "none";

  if (isCheckmate("w")) {
    statusBox.innerText = "♟️ CHECKMATE! Black Wins!";
    statusBox.style.display = "block";
    return;
  }

  if (isCheckmate("b")) {
    statusBox.innerText = "♟️ CHECKMATE! White Wins!";
    statusBox.style.display = "block";
    return;
  }

  if (isCheck("w")) {
    statusBox.innerText = "⚠ White is in CHECK!";
    statusBox.style.display = "block";
  }

  if (isCheck("b")) {
    statusBox.innerText = "⚠ Black is in CHECK!";
    statusBox.style.display = "block";
  }
}

function promotePawn(choice) {

  if (!promotionData) return;

  let { row, col, color } = promotionData;

  gameBoard[row][col] = color + choice;

  document.getElementById("promotionModal")
    .classList.add("hidden");

  promotionData = null;

  drawBoard();

  updateGameStatus();

  currentTurn = currentTurn === "w" ? "b" : "w";

  if (currentTurn === "b") {
    setTimeout(makeAIMove, 300);
  }
}

function restartGame() {

  // reset board
  gameBoard = [
    ["br","bn","bb","bq","bk","bb","bn","br"],
    ["bp","bp","bp","bp","bp","bp","bp","bp"],
    [null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null],
    ["wp","wp","wp","wp","wp","wp","wp","wp"],
    ["wr","wn","wb","wq","wk","wb","wn","wr"]
  ];

  // reset turn
  currentTurn = "w";

  // reset dragged piece
  dragged = null;

  // reset castling flags
  whiteKingMoved = false;
  blackKingMoved = false;

  whiteLeftRookMoved = false;
  whiteRightRookMoved = false;

  blackLeftRookMoved = false;
  blackRightRookMoved = false;

  // remove check/checkmate text
  const status = document.getElementById("gameStatus");

  if (status) {
    status.textContent = "";
  }

  // hide promotion modal if open
  const modal = document.getElementById("promotionModal");

  if (modal) {
    modal.classList.add("hidden");
  }

  drawBoard();
}

function endGame(winner = "") {

  gameOver = true;
  
  // reset board
  gameBoard = [
    ["br","bn","bb","bq","bk","bb","bn","br"],
    ["bp","bp","bp","bp","bp","bp","bp","bp"],
    [null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null],
    [null,null,null,null,null,null,null,null],
    ["wp","wp","wp","wp","wp","wp","wp","wp"],
    ["wr","wn","wb","wq","wk","wb","wn","wr"]
  ];

  // reset turn
  currentTurn = "w";

  // reset dragged piece
  dragged = null;

  // reset castling flags
  whiteKingMoved = false;
  blackKingMoved = false;

  whiteLeftRookMoved = false;
  whiteRightRookMoved = false;

  blackLeftRookMoved = false;
  blackRightRookMoved = false;


  const status = document.getElementById("game-status");
if (status) {
  status.innerText = "";
  status.style.display = "none";
}

  // hide board (go back to start screen state)
  document.getElementById("board").classList.remove("active");

  // show start button again
  document.getElementById("startBtn").style.display = "block";

  // hide menu bar if you use it
  document.getElementById("menuBar").classList.remove("active");

  // show win screen (optional)
  const winScreen = document.getElementById("winScreen");
  if (winScreen) {
    winScreen.classList.add("show");

    if (winner === "white") {
      winScreen.innerText = "🏆 White Wins!";
    } else if (winner === "black") {
      winScreen.innerText = "🏆 Black Wins!";
    } else {
      winScreen.innerText = "Game Ended";
    }
  }
}