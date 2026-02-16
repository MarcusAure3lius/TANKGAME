import {
  HOUSE_PADDING,
  MAX_SPLIT_DEPTH,
  MIN_SECTION_SIZE,
  TANK_RADIUS,
  WALL_THICKNESS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from "./config.js";
import { clamp, intersectsCircleRect, randomInRange } from "./utils.js";

const EXTRA_WALL_RATIO = 1.0;
const LONG_WALL_FRAGMENT_THRESHOLD = 1200;
const WALL_FRAGMENT_MIN_LENGTH = 220;
const WALL_FRAGMENT_MAX_LENGTH = 720;
const WALL_FRAGMENT_GAP_MIN = 120;
const WALL_FRAGMENT_GAP_MAX = 360;
const ISLAND_BASE_COUNT = 90;
const ISLAND_MIN_GAP = 170;
const ISLAND_CENTER_SAFE_RADIUS = 1100;

function addWallRect(wallList, x, y, width, height) {
  if (width <= 1 || height <= 1) {
    return;
  }

  wallList.push({ x, y, width, height });
}

function addVerticalWallWithDoor(wallList, x, y1, y2, desiredDoorCenter, desiredDoorSize) {
  const fullHeight = y2 - y1;
  const minEdge = 260;

  if (fullHeight <= minEdge * 2 + 120) {
    addWallRect(wallList, x - WALL_THICKNESS / 2, y1, WALL_THICKNESS, fullHeight);
    return;
  }

  const maxDoorSize = Math.max(260, fullHeight - minEdge * 2);
  const doorSize = Math.min(desiredDoorSize, maxDoorSize);
  const doorStartMin = y1 + minEdge;
  const doorStartMax = y2 - minEdge - doorSize;
  const doorStart = clamp(desiredDoorCenter - doorSize / 2, doorStartMin, doorStartMax);
  const doorEnd = doorStart + doorSize;

  addWallRect(
    wallList,
    x - WALL_THICKNESS / 2,
    y1,
    WALL_THICKNESS,
    doorStart - y1
  );
  addWallRect(
    wallList,
    x - WALL_THICKNESS / 2,
    doorEnd,
    WALL_THICKNESS,
    y2 - doorEnd
  );
}

function addHorizontalWallWithDoor(wallList, y, x1, x2, desiredDoorCenter, desiredDoorSize) {
  const fullWidth = x2 - x1;
  const minEdge = 260;

  if (fullWidth <= minEdge * 2 + 120) {
    addWallRect(wallList, x1, y - WALL_THICKNESS / 2, fullWidth, WALL_THICKNESS);
    return;
  }

  const maxDoorSize = Math.max(260, fullWidth - minEdge * 2);
  const doorSize = Math.min(desiredDoorSize, maxDoorSize);
  const doorStartMin = x1 + minEdge;
  const doorStartMax = x2 - minEdge - doorSize;
  const doorStart = clamp(desiredDoorCenter - doorSize / 2, doorStartMin, doorStartMax);
  const doorEnd = doorStart + doorSize;

  addWallRect(
    wallList,
    x1,
    y - WALL_THICKNESS / 2,
    doorStart - x1,
    WALL_THICKNESS
  );
  addWallRect(
    wallList,
    doorEnd,
    y - WALL_THICKNESS / 2,
    x2 - doorEnd,
    WALL_THICKNESS
  );
}

function splitSection(section, depth, wallList, leaves) {
  const canSplitVertical = section.width >= MIN_SECTION_SIZE * 2;
  const canSplitHorizontal = section.height >= MIN_SECTION_SIZE * 2;
  const shouldStop =
    depth >= MAX_SPLIT_DEPTH ||
    (!canSplitVertical && !canSplitHorizontal) ||
    (depth > 0 && Math.random() < 0.2);

  if (shouldStop) {
    leaves.push(section);
    return;
  }

  let splitVertical;
  if (canSplitVertical && canSplitHorizontal) {
    if (section.width > section.height * 1.2) {
      splitVertical = true;
    } else if (section.height > section.width * 1.2) {
      splitVertical = false;
    } else {
      splitVertical = Math.random() < 0.5;
    }
  } else {
    splitVertical = canSplitVertical;
  }

  if (splitVertical) {
    const splitX = randomInRange(
      section.x + MIN_SECTION_SIZE,
      section.x + section.width - MIN_SECTION_SIZE
    );
    const doorCenter = randomInRange(
      section.y + section.height * 0.33,
      section.y + section.height * 0.67
    );
    const doorSize = clamp(section.height * 0.26, 700, 1150);

    addVerticalWallWithDoor(
      wallList,
      splitX,
      section.y,
      section.y + section.height,
      doorCenter,
      doorSize
    );

    const leftSection = {
      x: section.x,
      y: section.y,
      width: splitX - section.x,
      height: section.height,
    };
    const rightSection = {
      x: splitX,
      y: section.y,
      width: section.x + section.width - splitX,
      height: section.height,
    };

    splitSection(leftSection, depth + 1, wallList, leaves);
    splitSection(rightSection, depth + 1, wallList, leaves);
  } else {
    const splitY = randomInRange(
      section.y + MIN_SECTION_SIZE,
      section.y + section.height - MIN_SECTION_SIZE
    );
    const doorCenter = randomInRange(
      section.x + section.width * 0.33,
      section.x + section.width * 0.67
    );
    const doorSize = clamp(section.width * 0.26, 700, 1150);

    addHorizontalWallWithDoor(
      wallList,
      splitY,
      section.x,
      section.x + section.width,
      doorCenter,
      doorSize
    );

    const topSection = {
      x: section.x,
      y: section.y,
      width: section.width,
      height: splitY - section.y,
    };
    const bottomSection = {
      x: section.x,
      y: splitY,
      width: section.width,
      height: section.y + section.height - splitY,
    };

    splitSection(topSection, depth + 1, wallList, leaves);
    splitSection(bottomSection, depth + 1, wallList, leaves);
  }
}

function addInteriorDividers(leaves, wallList) {
  for (const section of leaves) {
    if (Math.random() > 0.5) {
      continue;
    }

    const canVertical = section.width > 2600;
    const canHorizontal = section.height > 2600;

    if (!canVertical && !canHorizontal) {
      continue;
    }

    let verticalDivider = canVertical && !canHorizontal;
    if (canVertical && canHorizontal) {
      if (section.width > section.height * 1.15) {
        verticalDivider = true;
      } else if (section.height > section.width * 1.15) {
        verticalDivider = false;
      } else {
        verticalDivider = Math.random() < 0.5;
      }
    }

    if (verticalDivider) {
      const x = randomInRange(
        section.x + section.width * 0.35,
        section.x + section.width * 0.65
      );
      const y1 = section.y + section.height * 0.16;
      const y2 = section.y + section.height * 0.84;
      const doorCenter = randomInRange(y1 + 220, y2 - 220);
      const doorSize = clamp((y2 - y1) * 0.34, 480, 900);

      addVerticalWallWithDoor(wallList, x, y1, y2, doorCenter, doorSize);
    } else {
      const y = randomInRange(
        section.y + section.height * 0.35,
        section.y + section.height * 0.65
      );
      const x1 = section.x + section.width * 0.16;
      const x2 = section.x + section.width * 0.84;
      const doorCenter = randomInRange(x1 + 220, x2 - 220);
      const doorSize = clamp((x2 - x1) * 0.34, 480, 900);

      addHorizontalWallWithDoor(wallList, y, x1, x2, doorCenter, doorSize);
    }
  }
}

function addExtraWalls(leaves, wallList, targetExtraWalls) {
  let extraAdded = 0;
  let attempts = 0;
  const maxAttempts = targetExtraWalls * 20;

  while (extraAdded < targetExtraWalls && attempts < maxAttempts) {
    attempts += 1;
    const section = leaves[Math.floor(Math.random() * leaves.length)];

    if (!section) {
      break;
    }

    const canVertical = section.width > 1800 && section.height > 1200;
    const canHorizontal = section.height > 1800 && section.width > 1200;

    if (!canVertical && !canHorizontal) {
      continue;
    }

    let vertical = canVertical && !canHorizontal;
    if (canVertical && canHorizontal) {
      if (section.width > section.height * 1.1) {
        vertical = true;
      } else if (section.height > section.width * 1.1) {
        vertical = false;
      } else {
        vertical = Math.random() < 0.5;
      }
    }

    const wallsBefore = wallList.length;

    if (vertical) {
      const x = randomInRange(
        section.x + section.width * 0.22,
        section.x + section.width * 0.78
      );
      const y1 = section.y + section.height * 0.16;
      const y2 = section.y + section.height * 0.84;

      if (y2 - y1 < 520) {
        continue;
      }

      const doorCenter = randomInRange(y1 + 150, y2 - 150);
      const doorSize = clamp((y2 - y1) * 0.28, 320, 620);
      addVerticalWallWithDoor(wallList, x, y1, y2, doorCenter, doorSize);
    } else {
      const y = randomInRange(
        section.y + section.height * 0.22,
        section.y + section.height * 0.78
      );
      const x1 = section.x + section.width * 0.16;
      const x2 = section.x + section.width * 0.84;

      if (x2 - x1 < 520) {
        continue;
      }

      const doorCenter = randomInRange(x1 + 150, x2 - 150);
      const doorSize = clamp((x2 - x1) * 0.28, 320, 620);
      addHorizontalWallWithDoor(wallList, y, x1, x2, doorCenter, doorSize);
    }

    extraAdded += wallList.length - wallsBefore;
  }
}

function rectsOverlapWithMargin(rectA, rectB, margin = 0) {
  return (
    rectA.x - margin < rectB.x + rectB.width &&
    rectA.x + rectA.width + margin > rectB.x &&
    rectA.y - margin < rectB.y + rectB.height &&
    rectA.y + rectA.height + margin > rectB.y
  );
}

function fragmentWalls(wallList) {
  const fragmented = [];

  for (const wall of wallList) {
    const horizontal = wall.width >= wall.height;
    const longAxis = horizontal ? wall.width : wall.height;

    if (longAxis <= LONG_WALL_FRAGMENT_THRESHOLD) {
      fragmented.push(wall);
      continue;
    }

    let cursor = horizontal ? wall.x : wall.y;
    const end = cursor + longAxis;
    let addedChunk = false;

    while (cursor < end) {
      const remaining = end - cursor;
      if (remaining < WALL_FRAGMENT_MIN_LENGTH * 0.7) {
        break;
      }

      const chunkLength = Math.min(
        randomInRange(WALL_FRAGMENT_MIN_LENGTH, WALL_FRAGMENT_MAX_LENGTH),
        remaining
      );

      if (horizontal) {
        addWallRect(fragmented, cursor, wall.y, chunkLength, wall.height);
      } else {
        addWallRect(fragmented, wall.x, cursor, wall.width, chunkLength);
      }

      addedChunk = true;
      cursor += chunkLength + randomInRange(WALL_FRAGMENT_GAP_MIN, WALL_FRAGMENT_GAP_MAX);
    }

    if (!addedChunk) {
      fragmented.push(wall);
    }
  }

  return fragmented;
}

function buildIslandShape(centerX, centerY) {
  const baseWidth = randomInRange(260, 760);
  const baseHeight = randomInRange(260, 760);
  const base = {
    x: centerX - baseWidth / 2,
    y: centerY - baseHeight / 2,
    width: baseWidth,
    height: baseHeight,
  };

  const shape = [base];
  const protrusionCount = 1 + Math.floor(Math.random() * 3);

  for (let i = 0; i < protrusionCount; i += 1) {
    const side = Math.floor(Math.random() * 4);

    if (side === 0 || side === 1) {
      const protrusionWidth = randomInRange(WALL_THICKNESS * 1.2, 320);
      const protrusionHeight = randomInRange(base.height * 0.3, base.height * 0.75);
      const y = randomInRange(base.y, base.y + base.height - protrusionHeight);
      const x = side === 0 ? base.x - protrusionWidth : base.x + base.width;
      shape.push({
        x,
        y,
        width: protrusionWidth,
        height: protrusionHeight,
      });
    } else {
      const protrusionHeight = randomInRange(WALL_THICKNESS * 1.2, 320);
      const protrusionWidth = randomInRange(base.width * 0.3, base.width * 0.75);
      const x = randomInRange(base.x, base.x + base.width - protrusionWidth);
      const y = side === 2 ? base.y - protrusionHeight : base.y + base.height;
      shape.push({
        x,
        y,
        width: protrusionWidth,
        height: protrusionHeight,
      });
    }
  }

  return shape;
}

function canPlaceIslandShape(islandShape, wallList) {
  const boundaryPadding = HOUSE_PADDING * 0.35;

  for (const islandRect of islandShape) {
    if (
      islandRect.x < boundaryPadding ||
      islandRect.y < boundaryPadding ||
      islandRect.x + islandRect.width > WORLD_WIDTH - boundaryPadding ||
      islandRect.y + islandRect.height > WORLD_HEIGHT - boundaryPadding
    ) {
      return false;
    }

    for (const wall of wallList) {
      if (rectsOverlapWithMargin(islandRect, wall, ISLAND_MIN_GAP)) {
        return false;
      }
    }
  }

  return true;
}

function addIslandWalls(wallList, islandCount) {
  let placed = 0;
  let attempts = 0;
  const maxAttempts = islandCount * 25;

  while (placed < islandCount && attempts < maxAttempts) {
    attempts += 1;

    const centerX = randomInRange(HOUSE_PADDING + 320, WORLD_WIDTH - HOUSE_PADDING - 320);
    const centerY = randomInRange(HOUSE_PADDING + 320, WORLD_HEIGHT - HOUSE_PADDING - 320);
    const centerDistance = Math.hypot(centerX - WORLD_WIDTH / 2, centerY - WORLD_HEIGHT / 2);

    if (centerDistance < ISLAND_CENTER_SAFE_RADIUS) {
      continue;
    }

    const islandShape = buildIslandShape(centerX, centerY);
    if (!canPlaceIslandShape(islandShape, wallList)) {
      continue;
    }

    for (const islandRect of islandShape) {
      addWallRect(
        wallList,
        islandRect.x,
        islandRect.y,
        islandRect.width,
        islandRect.height
      );
    }

    placed += 1;
  }
}

function chooseSpawnSection(leaves) {
  const centerX = WORLD_WIDTH / 2;
  const centerY = WORLD_HEIGHT / 2;
  let selected = leaves[0];
  let bestScore = Number.POSITIVE_INFINITY;

  for (const section of leaves) {
    const sectionCenterX = section.x + section.width / 2;
    const sectionCenterY = section.y + section.height / 2;
    const distance = Math.hypot(sectionCenterX - centerX, sectionCenterY - centerY);
    const sizePenalty = Math.max(0, 2600 - Math.min(section.width, section.height));
    const score = distance + sizePenalty * 0.6;

    if (score < bestScore) {
      bestScore = score;
      selected = section;
    }
  }

  return selected;
}

function findSafeSpawnPoint(initialX, initialY, wallList, radius) {
  const collides = (x, y) =>
    wallList.some((wall) => intersectsCircleRect(x, y, radius, wall));

  if (!collides(initialX, initialY)) {
    return { x: initialX, y: initialY };
  }

  const step = 180;
  for (let ring = 1; ring <= 24; ring += 1) {
    const ringDistance = ring * step;
    const samples = 12 + ring * 4;

    for (let i = 0; i < samples; i += 1) {
      const angle = (i / samples) * Math.PI * 2;
      const x = clamp(
        initialX + Math.cos(angle) * ringDistance,
        radius,
        WORLD_WIDTH - radius
      );
      const y = clamp(
        initialY + Math.sin(angle) * ringDistance,
        radius,
        WORLD_HEIGHT - radius
      );

      if (!collides(x, y)) {
        return { x, y };
      }
    }
  }

  return { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 };
}

export function generateHouseLayout() {
  const wallList = [];
  const leaves = [];
  const root = {
    x: HOUSE_PADDING,
    y: HOUSE_PADDING,
    width: WORLD_WIDTH - HOUSE_PADDING * 2,
    height: WORLD_HEIGHT - HOUSE_PADDING * 2,
  };

  splitSection(root, 0, wallList, leaves);
  addInteriorDividers(leaves, wallList);
  const baseWallCount = wallList.length;
  const targetExtraWalls = Math.ceil(baseWallCount * EXTRA_WALL_RATIO);
  addExtraWalls(leaves, wallList, targetExtraWalls);
  const fragmentedWalls = fragmentWalls(wallList);
  wallList.length = 0;
  wallList.push(...fragmentedWalls);
  const islandTarget = ISLAND_BASE_COUNT + Math.floor(fragmentedWalls.length * 0.18);
  addIslandWalls(wallList, islandTarget);

  const spawnSection = chooseSpawnSection(leaves);
  const sectionCenterX = spawnSection.x + spawnSection.width / 2;
  const sectionCenterY = spawnSection.y + spawnSection.height / 2;
  const safeSpawn = findSafeSpawnPoint(
    sectionCenterX,
    sectionCenterY,
    wallList,
    TANK_RADIUS + 8
  );

  return {
    walls: wallList,
    spawnX: safeSpawn.x,
    spawnY: safeSpawn.y,
  };
}
