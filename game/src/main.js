// COUNTER — game entry. Live match loop + deterministic ?shot=1..4 staging
// for the screenshots. Same renderer, same match object, no mockups.
import { W, H } from './config.js';
import { createMatch, update, throughPass, shoot, resetKickoff } from './match.js';
import { render } from './render.js';
import { getShot } from './shots.js';
import { createInput } from './input.js';
import { whistle, cheer, kick } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotParam = params.get('shot');

if (shotParam) {
  // Screenshot mode: one deterministic frame, no loop.
  const n = parseInt(shotParam, 10);
  const state = getShot(n);
  render(ctx, state);
  document.title = `COUNTER — shot ${n}`;
} else {
  // Live game.
  const state = createMatch(20261208);
  state.ball.owner = { team: 'blu', num: 10 };
  const io = createInput(canvas);
  let paused = false;
  let charging = false;
  let last = performance.now();
  let prevGoal = false;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!paused) {
      // Through ball.
      if (io.consume('KeyX') || io.consume('KeyK')) {
        const ev = throughPass(state);
        if (ev.type === 'split' || ev.type === 'through') kick();
        if (ev.type === 'intercepted') whistle(1);
      }
      // Shoot: hold Space to charge, release to shoot toward the mouse.
      if (io.pressed('Space') && state.ball.owner && state.ball.owner.team === 'blu') {
        charging = true;
        state.shotPower = Math.min(1, state.shotPower + dt * 1.4);
      } else if (charging) {
        charging = false;
        const carrier = state.players.find((p) => p.team === 'blu' && p.num === state.controlled);
        if (carrier) {
          const ang = Math.atan2(io.input.mouseY - carrier.y, Math.abs(io.input.mouseX - carrier.x) || 1);
          shoot(state, state.shotPower, carrier.team === 'blu' ? ang : ang);
          kick();
        }
        state.shotPower = 0;
      }
      if (io.consume('KeyR')) resetKickoff(state, 'red');
      update(state, dt, io.input);
      if (state.phase === 'goal' && !prevGoal) { cheer(1.8); whistle(1); }
      prevGoal = state.phase === 'goal';
      if (state.phase === 'fulltime' && state.banner) { /* whistle once via bannerT */ }
    }
    if (io.consume('KeyP')) paused = !paused;
    render(ctx, state);
    if (paused) {
      ctx.fillStyle = 'rgba(11,18,32,0.55)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 56px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED — P to resume', W / 2, H / 2);
    }
    requestAnimationFrame(frame);
  }
  canvas.addEventListener('mousedown', () => {
    const ev = throughPass(state);
    if (ev.type === 'split' || ev.type === 'through') kick();
  });
  whistle(2);
  requestAnimationFrame(frame);
}
