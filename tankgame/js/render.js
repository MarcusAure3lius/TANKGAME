import {
  GRID_SIZE,
  MINIMAP_MARGIN,
  MINIMAP_SIZE,
  WALL_FILL,
  WALL_STROKE,
  WALL_THICKNESS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from "./config.js";

function worldToScreen(camera, canvas, x, y) {
  return {
    x: x - camera.x + canvas.width / 2,
    y: y - camera.y + canvas.height / 2,
  };
}

function drawGrid(ctx, canvas, camera) {
  const viewLeft = camera.x - canvas.width / 2;
  const viewRight = camera.x + canvas.width / 2;
  const viewTop = camera.y - canvas.height / 2;
  const viewBottom = camera.y + canvas.height / 2;

  ctx.strokeStyle = "#e3e3e3";
  ctx.lineWidth = 1;
  ctx.beginPath();

  const startX = Math.floor(viewLeft / GRID_SIZE) * GRID_SIZE;
  const endX = Math.ceil(viewRight / GRID_SIZE) * GRID_SIZE;
  for (let x = startX; x <= endX; x += GRID_SIZE) {
    const sx = Math.round(x - camera.x + canvas.width / 2) + 0.5;
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, canvas.height);
  }

  const startY = Math.floor(viewTop / GRID_SIZE) * GRID_SIZE;
  const endY = Math.ceil(viewBottom / GRID_SIZE) * GRID_SIZE;
  for (let y = startY; y <= endY; y += GRID_SIZE) {
    const sy = Math.round(y - camera.y + canvas.height / 2) + 0.5;
    ctx.moveTo(0, sy);
    ctx.lineTo(canvas.width, sy);
  }

  ctx.stroke();
}

function drawWorldBounds(ctx, canvas, camera) {
  const topLeft = worldToScreen(camera, canvas, 0, 0);
  const bottomRight = worldToScreen(camera, canvas, WORLD_WIDTH, WORLD_HEIGHT);

  ctx.strokeStyle = "#c8c8c8";
  ctx.lineWidth = 2;
  ctx.strokeRect(
    topLeft.x,
    topLeft.y,
    bottomRight.x - topLeft.x,
    bottomRight.y - topLeft.y
  );
}

function drawWalls(ctx, canvas, camera, walls) {
  const viewLeft = camera.x - canvas.width / 2 - WALL_THICKNESS;
  const viewRight = camera.x + canvas.width / 2 + WALL_THICKNESS;
  const viewTop = camera.y - canvas.height / 2 - WALL_THICKNESS;
  const viewBottom = camera.y + canvas.height / 2 + WALL_THICKNESS;

  ctx.fillStyle = WALL_FILL;
  ctx.strokeStyle = WALL_STROKE;
  ctx.lineWidth = 2;

  for (const wall of walls) {
    const wallRight = wall.x + wall.width;
    const wallBottom = wall.y + wall.height;

    if (
      wallRight < viewLeft ||
      wall.x > viewRight ||
      wallBottom < viewTop ||
      wall.y > viewBottom
    ) {
      continue;
    }

    const pos = worldToScreen(camera, canvas, wall.x, wall.y);
    ctx.fillRect(pos.x, pos.y, wall.width, wall.height);
    ctx.strokeRect(pos.x, pos.y, wall.width, wall.height);
  }
}

function drawTank(ctx, canvas, camera, tank) {
  const pos = worldToScreen(camera, canvas, tank.x, tank.y);
  const turretLength = tank.radius * 1.8;
  const turretWidth = tank.radius * 0.55;

  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(tank.angle);
  ctx.fillStyle = tank.turretColor;
  ctx.fillRect(-turretWidth / 2, -turretWidth / 2, turretLength, turretWidth);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(pos.x, pos.y, tank.radius, 0, Math.PI * 2);
  ctx.fillStyle = tank.bodyColor;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(pos.x, pos.y, tank.radius * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = "#0f81c9";
  ctx.fill();
}

function drawCoords(ctx, canvas, tank) {
  ctx.fillStyle = "#222";
  ctx.font = "13px Segoe UI";
  ctx.fillText(`World: ${Math.round(tank.x)}, ${Math.round(tank.y)}`, 18, canvas.height - 20);
}

function drawMinimap(ctx, canvas, camera, walls, tank) {
  const miniW = MINIMAP_SIZE;
  const miniH = MINIMAP_SIZE;
  const miniX = canvas.width - miniW - MINIMAP_MARGIN;
  const miniY = canvas.height - miniH - MINIMAP_MARGIN;

  const scaleX = miniW / WORLD_WIDTH;
  const scaleY = miniH / WORLD_HEIGHT;

  ctx.save();

  ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 2;
  ctx.fillRect(miniX, miniY, miniW, miniH);
  ctx.strokeRect(miniX, miniY, miniW, miniH);

  ctx.fillStyle = "rgba(72, 72, 72, 0.35)";
  for (const wall of walls) {
    const x = miniX + wall.x * scaleX;
    const y = miniY + wall.y * scaleY;
    const w = Math.max(1, wall.width * scaleX);
    const h = Math.max(1, wall.height * scaleY);
    ctx.fillRect(x, y, w, h);
  }

  const viewportWorldWidth = canvas.width;
  const viewportWorldHeight = canvas.height;
  const viewLeft = camera.x - viewportWorldWidth / 2;
  const viewTop = camera.y - viewportWorldHeight / 2;

  const viewX = miniX + viewLeft * scaleX;
  const viewY = miniY + viewTop * scaleY;
  const viewW = viewportWorldWidth * scaleX;
  const viewH = viewportWorldHeight * scaleY;

  ctx.strokeStyle = "rgba(223, 41, 53, 0.85)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(viewX, viewY, viewW, viewH);

  const tankX = miniX + tank.x * scaleX;
  const tankY = miniY + tank.y * scaleY;
  ctx.beginPath();
  ctx.arc(tankX, tankY, 4.2, 0, Math.PI * 2);
  ctx.fillStyle = "#1ea7ff";
  ctx.fill();
  ctx.strokeStyle = "#05395a";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

export function renderFrame(ctx, canvas, camera, walls, tank) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid(ctx, canvas, camera);
  drawWalls(ctx, canvas, camera, walls);
  drawWorldBounds(ctx, canvas, camera);
  drawTank(ctx, canvas, camera, tank);
  drawCoords(ctx, canvas, tank);
  drawMinimap(ctx, canvas, camera, walls, tank);
}
