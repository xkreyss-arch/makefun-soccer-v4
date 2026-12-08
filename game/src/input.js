// COUNTER — keyboard + mouse. WASD/arrows move, X/K/click = through ball,
// Space hold = shot power (release = shoot, aimed at the mouse),
// Shift = sprint, P = pause, R = restart.
export function createInput(canvas) {
  const input = { up: false, down: false, left: false, right: false, sprint: false, mouseX: 640, mouseY: 411 };
  const keys = {};
  const down = (e) => {
    keys[e.code] = true;
    sync();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  };
  const up = (e) => { keys[e.code] = false; sync(); };
  function sync() {
    input.up = !!(keys.KeyW || keys.ArrowUp);
    input.down = !!(keys.KeyS || keys.ArrowDown);
    input.left = !!(keys.KeyA || keys.ArrowLeft);
    input.right = !!(keys.KeyD || keys.ArrowRight);
    input.sprint = !!(keys.ShiftLeft || keys.ShiftRight);
  }
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - r.left) / r.width) * 1280;
    input.mouseY = ((e.clientY - r.top) / r.height) * 800;
  });
  return {
    input, keys,
    pressed(code) { return !!keys[code]; },
    consume(code) { if (keys[code]) { keys[code] = false; sync(); return true; } return false; },
  };
}
