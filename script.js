const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");

let bird = { x: 75, y: 220, radius: 13, velocity: 0 };
const gravity = 0.38;
const jump = -6.8;

let pipes = [];
const pipeWidth = 52;
const pipeGap = 135;
let frame = 0;
let score = 0;
let best = Number(localStorage.getItem("skyhop_best")) || 0;
let state = "START"; // START, PLAYING, GAMEOVER

bestEl.textContent = best;

function resetGame() {
  bird = { x: 75, y: 220, radius: 13, velocity: 0 };
  pipes = [];
  frame = 0;
  score = 0;
  scoreEl.textContent = score;
  state = "PLAYING";
  flap();
}

function flap() {
  if (state === "START" || state === "GAMEOVER") {
    resetGame();
    return;
  }
  bird.velocity = jump;
}

function update() {
  if (state !== "PLAYING") return;

  frame++;
  bird.velocity += gravity;
  bird.y += bird.velocity;

  if (frame % 95 === 0) {
    const minTop = 55;
    const maxTop = canvas.height - pipeGap - 55;
    const topHeight = Math.floor(Math.random() * (maxTop - minTop + 1)) + minTop;
    pipes.push({ x: canvas.width, top: topHeight, passed: false });
  }

  for (let i = pipes.length - 1; i >= 0; i--) {
    const p = pipes[i];
    p.x -= 2.6;

    // Score check
    if (!p.passed && p.x + pipeWidth < bird.x) {
      p.passed = true;
      score++;
      scoreEl.textContent = score;
      if (score > best) {
        best = score;
        bestEl.textContent = best;
        localStorage.setItem("skyhop_best", best);
      }
    }

    // Pipe collision
    const withinX = bird.x + bird.radius > p.x && bird.x - bird.radius < p.x + pipeWidth;
    const hitTop = bird.y - bird.radius < p.top;
    const hitBottom = bird.y + bird.radius > p.top + pipeGap;

    if (withinX && (hitTop || hitBottom)) {
      state = "GAMEOVER";
    }

    if (p.x + pipeWidth < 0) {
      pipes.splice(i, 1);
    }
  }

  // Floor & ceiling collision
  if (bird.y + bird.radius > canvas.height || bird.y - bird.radius < 0) {
    state = "GAMEOVER";
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw pipes
  pipes.forEach((p) => {
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(p.x, 0, pipeWidth, p.top);
    ctx.fillRect(p.x, p.top + pipeGap, pipeWidth, canvas.height - (p.top + pipeGap));

    // Pipe rims
    ctx.fillStyle = "#4ade80";
    ctx.fillRect(p.x - 3, p.top - 12, pipeWidth + 6, 12);
    ctx.fillRect(p.x - 3, p.top + pipeGap, pipeWidth + 6, 12);
  });

  // Draw bird
  ctx.beginPath();
  ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
  ctx.fillStyle = "#facc15";
  ctx.fill();

  // Bird eye
  ctx.beginPath();
  ctx.arc(bird.x + 5, bird.y - 3, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = "#020617";
  ctx.fill();

  // Overlays
  if (state === "START" || state === "GAMEOVER") {
    ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 24px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(
      state === "START" ? "Click or Space to Start" : "Game Over!",
      canvas.width / 2,
      canvas.height / 2 - 10
    );
    if (state === "GAMEOVER") {
      ctx.font = "15px system-ui";
      ctx.fillStyle = "#94a3b8";
      ctx.fillText("Click or press Space to play again", canvas.width / 2, canvas.height / 2 + 22);
    }
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

canvas.addEventListener("mousedown", flap);
canvas.addEventListener("touchstart", (e) => {
  e.preventDefault();
  flap();
}, { passive: false });

document.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.key === "ArrowUp") {
    e.preventDefault();
    flap();
  }
});

loop();
