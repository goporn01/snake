// ===============================
// 取得 HTML 元素
// ===============================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const highScoreText = document.getElementById("highScore");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const clearBtn = document.getElementById("clearBtn");

// ===============================
// 遊戲基本設定
// ===============================
const boxSize = 20;
const totalBox = canvas.width / boxSize;

let snake;
let food;
let direction;
let nextDirection;
let score;
let gameTimer;
let isGameRunning = false;

// ===============================
// localStorage 設定
// ===============================
const HIGH_SCORE_KEY = "snakeHighScore";

// 讀取本機最高分
function loadLocalHighScore() {
  const savedScore = localStorage.getItem(HIGH_SCORE_KEY);

  if (savedScore === null) {
    return 0;
  }

  return Number(savedScore);
}

// 儲存本機最高分
function saveLocalHighScore(newScore) {
  const oldHighScore = loadLocalHighScore();

  if (newScore > oldHighScore) {
    localStorage.setItem(HIGH_SCORE_KEY, newScore);
  }
}

// 更新畫面上的最高分
function updateHighScoreDisplay() {
  highScoreText.textContent = loadLocalHighScore();
}

// 清除本機最高分
function clearLocalHighScore() {
  localStorage.removeItem(HIGH_SCORE_KEY);
  updateHighScoreDisplay();
}

// ===============================
// 初始化遊戲
// ===============================
function resetGame() {
  snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 }
  ];

  direction = "RIGHT";
  nextDirection = "RIGHT";
  score = 0;

  scoreText.textContent = score;
  createFood();
  drawGame();
}

// ===============================
// 產生食物
// ===============================
function createFood() {
  food = {
    x: Math.floor(Math.random() * totalBox),
    y: Math.floor(Math.random() * totalBox)
  };

  // 避免食物產生在蛇身上
  for (let part of snake) {
    if (part.x === food.x && part.y === food.y) {
      createFood();
      return;
    }
  }
}

// ===============================
// 畫遊戲畫面
// ===============================
function drawGame() {
  // 清除畫布
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 畫食物
  ctx.fillStyle = "red";
  ctx.fillRect(food.x * boxSize, food.y * boxSize, boxSize, boxSize);

  // 畫蛇
  for (let i = 0; i < snake.length; i++) {
    ctx.fillStyle = i === 0 ? "#00e676" : "#76ff03";
    ctx.fillRect(
      snake[i].x * boxSize,
      snake[i].y * boxSize,
      boxSize,
      boxSize
    );

    ctx.strokeStyle = "#111";
    ctx.strokeRect(
      snake[i].x * boxSize,
      snake[i].y * boxSize,
      boxSize,
      boxSize
    );
  }
}

// ===============================
// 更新遊戲狀態
// ===============================
function updateGame() {
  direction = nextDirection;

  const head = { ...snake[0] };

  if (direction === "UP") head.y--;
  if (direction === "DOWN") head.y++;
  if (direction === "LEFT") head.x--;
  if (direction === "RIGHT") head.x++;

  // 撞牆
  if (
    head.x < 0 ||
    head.x >= totalBox ||
    head.y < 0 ||
    head.y >= totalBox
  ) {
    gameOver();
    return;
  }

  // 撞到自己
  for (let part of snake) {
    if (head.x === part.x && head.y === part.y) {
      gameOver();
      return;
    }
  }

  snake.unshift(head);

  // 吃到食物
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreText.textContent = score;
    createFood();
  } else {
    snake.pop();
  }

  drawGame();
}

// ===============================
// 遊戲開始
// ===============================
function startGame() {
  if (isGameRunning) return;

  isGameRunning = true;
  gameTimer = setInterval(updateGame, 150);
}

// ===============================
// 遊戲結束
// ===============================
function gameOver() {
  clearInterval(gameTimer);
  isGameRunning = false;

  saveLocalHighScore(score);
  updateHighScoreDisplay();

  alert("遊戲結束！你的分數是：" + score);
}

// ===============================
// 鍵盤控制
// ===============================
document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowUp" && direction !== "DOWN") {
    nextDirection = "UP";
  }

  if (event.key === "ArrowDown" && direction !== "UP") {
    nextDirection = "DOWN";
  }

  if (event.key === "ArrowLeft" && direction !== "RIGHT") {
    nextDirection = "LEFT";
  }

  if (event.key === "ArrowRight" && direction !== "LEFT") {
    nextDirection = "RIGHT";
  }
});

// ===============================
// 按鈕事件
// ===============================
startBtn.addEventListener("click", startGame);

restartBtn.addEventListener("click", function () {
  clearInterval(gameTimer);
  isGameRunning = false;
  resetGame();
});

clearBtn.addEventListener("click", clearLocalHighScore);

// ===============================
// 頁面載入時執行
// ===============================
updateHighScoreDisplay();
resetGame();