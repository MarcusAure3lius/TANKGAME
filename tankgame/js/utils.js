export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function randomInRange(min, max) {
  return min + Math.random() * (max - min);
}

export function intersectsCircleRect(circleX, circleY, radius, rect) {
  const closestX = clamp(circleX, rect.x, rect.x + rect.width);
  const closestY = clamp(circleY, rect.y, rect.y + rect.height);
  const dx = circleX - closestX;
  const dy = circleY - closestY;
  return dx * dx + dy * dy < radius * radius;
}
