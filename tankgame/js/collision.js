import { WORLD_HEIGHT, WORLD_WIDTH } from "./config.js";
import { clamp } from "./utils.js";

function pushTankOutOfWall(tank, wall) {
  const wallRight = wall.x + wall.width;
  const wallBottom = wall.y + wall.height;

  if (
    tank.x + tank.radius <= wall.x ||
    tank.x - tank.radius >= wallRight ||
    tank.y + tank.radius <= wall.y ||
    tank.y - tank.radius >= wallBottom
  ) {
    return false;
  }

  const closestX = clamp(tank.x, wall.x, wallRight);
  const closestY = clamp(tank.y, wall.y, wallBottom);
  const dx = tank.x - closestX;
  const dy = tank.y - closestY;
  const distanceSq = dx * dx + dy * dy;
  const radiusSq = tank.radius * tank.radius;

  if (distanceSq >= radiusSq) {
    return false;
  }

  if (distanceSq === 0) {
    const leftDistance = Math.abs(tank.x - wall.x);
    const rightDistance = Math.abs(wallRight - tank.x);
    const topDistance = Math.abs(tank.y - wall.y);
    const bottomDistance = Math.abs(wallBottom - tank.y);
    const minDistance = Math.min(leftDistance, rightDistance, topDistance, bottomDistance);

    if (minDistance === leftDistance) {
      tank.x = wall.x - tank.radius;
    } else if (minDistance === rightDistance) {
      tank.x = wallRight + tank.radius;
    } else if (minDistance === topDistance) {
      tank.y = wall.y - tank.radius;
    } else {
      tank.y = wallBottom + tank.radius;
    }

    return true;
  }

  const distance = Math.sqrt(distanceSq);
  const overlap = tank.radius - distance;
  tank.x += (dx / distance) * overlap;
  tank.y += (dy / distance) * overlap;
  return true;
}

export function resolveWallCollisions(tank, walls) {
  for (let iteration = 0; iteration < 2; iteration += 1) {
    let adjusted = false;

    for (const wall of walls) {
      if (pushTankOutOfWall(tank, wall)) {
        adjusted = true;
      }
    }

    if (!adjusted) {
      break;
    }
  }

  tank.x = clamp(tank.x, tank.radius, WORLD_WIDTH - tank.radius);
  tank.y = clamp(tank.y, tank.radius, WORLD_HEIGHT - tank.radius);
}
