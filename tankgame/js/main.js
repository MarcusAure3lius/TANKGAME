import {
  CAMERA_SMOOTHING,
  TANK_RADIUS,
  TANK_SPEED,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from "./config.js";
import { resolveWallCollisions } from "./collision.js";
import { createInput } from "./input.js";
import { renderFrame } from "./render.js";
import { clamp } from "./utils.js";
import { generateHouseLayout } from "./world.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const layout = generateHouseLayout();
const walls = layout.walls;

const tank = {
  x: layout.spawnX,
  y: layout.spawnY,
  radius: TANK_RADIUS,
  bodyColor: "#1ea7ff",
  turretColor: "#0d6ea9",
  speed: TANK_SPEED,
  angle: 0,
};

const camera = {
  x: tank.x,
  y: tank.y,
  smoothing: CAMERA_SMOOTHING,
};

const input = createInput(window);

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function screenToWorld(x, y) {
  return {
    x: camera.x - canvas.width / 2 + x,
    y: camera.y - canvas.height / 2 + y,
  };
}

function update(dt) {
  let moveX = 0;
  let moveY = 0;

  if (input.up) moveY -= 1;
  if (input.down) moveY += 1;
  if (input.left) moveX -= 1;
  if (input.right) moveX += 1;

  const length = Math.hypot(moveX, moveY);
  if (length > 0) {
    moveX /= length;
    moveY /= length;
  }

  tank.x += moveX * tank.speed * dt;
  tank.x = clamp(tank.x, tank.radius, WORLD_WIDTH - tank.radius);
  resolveWallCollisions(tank, walls);

  tank.y += moveY * tank.speed * dt;
  tank.y = clamp(tank.y, tank.radius, WORLD_HEIGHT - tank.radius);
  resolveWallCollisions(tank, walls);

  const mouseWorld = screenToWorld(input.mouseX, input.mouseY);
  tank.angle = Math.atan2(mouseWorld.y - tank.y, mouseWorld.x - tank.x);

  camera.x += (tank.x - camera.x) * camera.smoothing;
  camera.y += (tank.y - camera.y) * camera.smoothing;

  const halfW = canvas.width / 2;
  const halfH = canvas.height / 2;
  camera.x = clamp(camera.x, halfW, WORLD_WIDTH - halfW);
  camera.y = clamp(camera.y, halfH, WORLD_HEIGHT - halfH);
}

let lastTime = performance.now();

function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.033);
  lastTime = now;

  update(dt);
  renderFrame(ctx, canvas, camera, walls, tank);
  requestAnimationFrame(gameLoop);
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
requestAnimationFrame(gameLoop);
