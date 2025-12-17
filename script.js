// ============================
// GRID BOMB GAME SCRIPT
// ============================

// Three levels
const levels = [
    // LEVEL 1
    [
        ["S",".","X",".","B",".",".",".","B","."],
        ["X",".","X",".","X",".","X",".",".","."],
        ["X",".",".",".",".",".","X",".","B","."],
        [".",".","X",".","X",".",".",".","X","."],
        [".","B",".",".","X",".",".",".","X","E"],
        [".",".",".",".",".","B",".",".",".","."],
        ["X",".","X",".","X",".","X",".",".","B"],
        ["X",".",".",".",".",".","X",".","B","."],
        [".",".","X",".","X",".",".",".","X","."],
        [".",".",".",".",".","B",".",".",".","."]
    ],
    // LEVEL 2
    [
        ["S",".",".","B",".","B",".","X",".","."],
        ["X","B",".",".","X",".",".",".",".","B"],
        [".",".",".",".",".","B","X",".","X","."],
        ["B","X",".",".","X",".",".",".",".","."],
        [".",".","X",".","B",".","B",".","X","E"],
        ["X",".",".",".",".",".",".",".","B","."],
        [".","B",".","X",".","B",".","X",".","."],
        ["X",".",".",".","X",".",".","B",".","B"],
        [".",".","X",".",".","X",".",".","X","."],
        [".",".",".",".","X",".",".",".",".","."]
    ],
    // LEVEL 3
    [
        ["S",".","B",".","X",".","B",".","B","."],
        [".",".",".",".","X",".","X",".",".","B"],
        ["X",".",".",".",".",".","B",".","X","."],
        [".","B","X",".","X",".",".","B","X","."],
        [".",".",".",".",".",".","B",".","X","."],
        [".",".",".","X",".","X",".",".","B","E"],
        [".","X",".","B",".","B",".",".","X","."],
        ["B",".",".",".",".",".","X",".","B","."],
        [".",".","X",".","X",".",".",".","B","."],
        ["X",".",".","B",".",".","B",".",".","."]
    ]
];

let currentLevel = 0;
let gameActive = false;
let playerPosition = { x: 0, y: 0 };
let timer = 0;
let timerInterval;
let totalTime = 0; // cumulative time

const gameContainer = document.getElementById("game");
const timerDisplay = document.getElementById("timer");

// ============================
// LOAD LEVEL
// ============================
function loadLevel(levelIndex) {
    gameContainer.innerHTML = "";
    const grid = levels[levelIndex];

    let startPos = { x: 0, y: 0 };
    for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
            const cell = document.createElement("div");
            cell.classList.add("cell");

            switch(grid[r][c]) {
                case "S": cell.classList.add("start"); startPos = {x: c, y: r}; break;
                case "E": cell.classList.add("end"); break;
                case "X": cell.classList.add("blocked"); break;
                case "B": cell.classList.add("bomb"); break;
                default: cell.classList.add("safe"); break;
            }

            cell.dataset.row = r;
            cell.dataset.col = c;
            gameContainer.appendChild(cell);
        }
    }

    playerPosition = { ...startPos };
    drawPlayer();
    gameActive = false;
    stopTimer();
    timer = 0;
    timerDisplay.textContent = `⏱ 0s`;
}

// ============================
// DRAW PLAYER
// ============================
function drawPlayer() {
    document.querySelectorAll(".player").forEach(cell => cell.classList.remove("player"));
    const index = playerPosition.y * 10 + playerPosition.x;
    gameContainer.children[index].classList.add("player");
}

// ============================
// TIMER
// ============================
function startTimer() {
    if(timerInterval) return; // already running
    timerInterval = setInterval(() => {
        timer++;
        timerDisplay.textContent = `⏱ ${timer}s`;
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

// ============================
// HANDLE MOVEMENT
// ============================
document.addEventListener("keydown", (e) => {
    const validKeys = ["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"];
    if(!validKeys.includes(e.key)) return;

    if(!gameActive) {
        gameActive = true;
        startTimer();
    }

    const grid = levels[currentLevel];
    let { x, y } = playerPosition;

    if(e.key === "ArrowUp") y--;
    if(e.key === "ArrowDown") y++;
    if(e.key === "ArrowLeft") x--;
    if(e.key === "ArrowRight") x++;

    if(y < 0 || y >= grid.length || x < 0 || x >= grid[0].length) return;
    const cellType = grid[y][x];

    if(cellType === "X") return;
    if(cellType === "B") {
        const index = y * 10 + x;
        gameContainer.children[index].classList.add("explode");

        stopTimer();
        setTimeout(() => loadLevel(currentLevel), 500);
        return;
    }

    playerPosition = { x, y };
    drawPlayer();

    if(cellType === "E") {
        gameActive = false;
        stopTimer();

        totalTime += timer;

        setTimeout(() => {
            if(currentLevel === levels.length - 1) {
                // FINAL WINNING PAGE
                document.body.innerHTML = `
<div style="
    display:flex;
    flex-direction:column;
    align-items:center;
    justify-content:center;
    height:100vh;
    width:100vw;
    background: linear-gradient(135deg, #6a5acd, #20c997, #8360c3, #4a69bd);
    background-size: 400% 400%;
    animation: bgAnimation 20s ease infinite;
    font-family: 'Segoe UI', sans-serif;
    text-align:center;
    color:white;
    padding:20px;
">
    <h2 style="
        font-size:64px;
        font-weight:bold;
        margin-bottom:20px;
        text-shadow: 2px 2px 8px rgba(0,0,0,0.3);
    ">🎉 Congrats 🎉</h2>

    <h1 style="
        font-size:48px;
        font-weight:bold;
        text-shadow: 2px 2px 6px rgba(0,0,0,0.2);
    ">You Won the Game!</h1>

    <h2 style="
        font-size:36px;
        font-weight:bold;
        margin-top:20px;
        text-shadow: 2px 2px 6px rgba(0,0,0,0.2);
    ">Total Time: ${totalTime}s</h2>

    <button onclick="location.reload()" style="
        padding:15px 35px;
        font-size:22px;
        border:none;
        border-radius:30px;
        cursor:pointer;
        background:linear-gradient(135deg,#8ec5fc,#e0c3fc);
        color:#333;
        font-weight:bold;
        margin-top:30px;
        box-shadow: 0 6px 10px rgba(0,0,0,0.2);
        transition:0.3s;
    " 
    onmouseover="this.style.transform='scale(1.05)'; this.style.boxShadow='0 8px 14px rgba(0,0,0,0.3)';" 
    onmouseout="this.style.transform='scale(1)'; this.style.boxShadow='0 6px 10px rgba(0,0,0,0.2)';"
    >Play Again</button>
</div>

<style>
@keyframes bgAnimation {
    0%{background-position:0% 50%;}
    50%{background-position:100% 50%;}
    100%{background-position:0% 50%;}
}
</style>
`;

            } else {
                const next = confirm(`🎉 Level Completed in ${timer}s! Proceed to next level?`);
                if(next) {
                    currentLevel++;
                    timer = 0;
                    timerDisplay.textContent = `⏱ 0s`;
                    loadLevel(currentLevel);
                } else {
                    loadLevel(currentLevel);
                }
            }
        }, 100);
    }
});


loadLevel(currentLevel);

// ============================
// MOBILE BUTTON SUPPORT
// ============================
document.querySelectorAll(".mobile-controls button").forEach(btn => {
    btn.addEventListener("click", () => {
        const key = btn.dataset.key;
        const event = new KeyboardEvent("keydown", { key });
        document.dispatchEvent(event);
    });
});
