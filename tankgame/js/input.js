export function createInput(target = window) {
  const input = {
    up: false,
    down: false,
    left: false,
    right: false,
    mouseX: 0,
    mouseY: 0,
  };

  const keyMap = {
    KeyW: "up",
    ArrowUp: "up",
    KeyS: "down",
    ArrowDown: "down",
    KeyA: "left",
    ArrowLeft: "left",
    KeyD: "right",
    ArrowRight: "right",
  };

  target.addEventListener("keydown", (event) => {
    const key = keyMap[event.code];
    if (key) {
      input[key] = true;
      event.preventDefault();
    }
  });

  target.addEventListener("keyup", (event) => {
    const key = keyMap[event.code];
    if (key) {
      input[key] = false;
      event.preventDefault();
    }
  });

  target.addEventListener("mousemove", (event) => {
    input.mouseX = event.clientX;
    input.mouseY = event.clientY;
  });

  return input;
}
