// COUNTER — one frame from a match state. The same renderer draws the live
// game and the four staged screenshots, so a shot is never a mockup.
import { W, H, PITCH, BALL_R, LANE, COUNTER_LANE, BLU, BLU_DARK, RED, RED_DARK, KEEPER, KEEPER_DARK } from './config.js';
import { makeRng } from './rng.js';
import { drawHumanoid } from './humanoid.js';
import { drawCrowd, drawHoardings, drawPitch, drawGoal, drawScoreboard, drawBanner, drawConfetti, drawHud } from './pitch.js';

const KIT = {
  blu: { kit: BLU, dark: BLU_DARK },
  red: { kit: RED, dark: RED_DARK },
};

export function render(ctx, state) {
  const rng = makeRng(state.rngSeed ?? 7);
  // Sky / crowd / hoardings / pitch.
  drawCrowd(ctx, state, makeRng(99));
  drawHoardings(ctx);
  drawPitch(ctx);
  drawGoal(ctx, 'left');
  drawGoal(ctx, 'right');

  // Through-pass lane: thick gold, glow, arrowhead — the mechanic's body.
  if (state.ball.lane) {
    drawLane(ctx, state.ball.lane.from, state.ball.lane.to, LANE, 'rgba(250,204,21,0.35)');
  }
  // Counter lane: red, dashed — the risk made visible.
  if (state.counter && state.counter.team === 'red') {
    const c = state.players.find((p) => p.team === 'red' && p.num === state.counter.carrier);
    if (c) drawLane(ctx, { x: c.x, y: c.y }, state.counter.laneTo, COUNTER_LANE, 'rgba(248,113,113,0.30)', true);
  }

  // Players, far side first so near players overlap correctly.
  const sorted = [...state.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) {
    if (p.role === 'keeper') {
      const k = p.team === 'blu' ? { kit: KEEPER, dark: KEEPER_DARK } : { kit: KEEPER, dark: KEEPER_DARK };
      drawHumanoid(ctx, { x: p.x, y: p.y, kit: k.kit, dark: k.dark, number: p.num, pose: p.pose, facing: p.facing, phase: p.phase });
    } else {
      const k = KIT[p.team];
      drawHumanoid(ctx, { x: p.x, y: p.y, kit: k.kit, dark: k.dark, number: p.num, pose: p.pose, facing: p.facing, phase: p.phase });
    }
    // Controlled-player ring.
    if (p.team === 'blu' && p.num === state.controlled && state.phase === 'play') {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // GASSED tag: one word, stuck to the player (v1 precedent).
    if (p.gassed) {
      tag(ctx, p.x, p.y - 118, 'GASSED', '#dc2626');
    }
    // SPLIT tag on the beaten line.
    if (p.splitTag) {
      tag(ctx, p.x, p.y - 118, 'SPLIT!', '#facc15');
    }
  }

  // Ball: white with black pentagon, glow ring — always inside the pitch
  // and the frame (x <= 1180 by construction of every shot state).
  drawBall(ctx, state.ball.x, state.ball.y);

  // Receiver run arrow: the ball goes to space, not to feet.
  if (state.ball.moving && state.ball.target && state.ball.receiver) {
    const r = state.players.find((p) => p.team === 'blu' && p.num === state.ball.receiver);
    if (r) {
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('➤', r.x + 34, r.y - 52);
    }
  }

  drawScoreboard(ctx, state);
  drawBanner(ctx, state);
  if (state.banner === 'GOAL!' || state.phase === 'fulltime') drawConfetti(ctx, rng, 240);
  drawHud(ctx, state);
}

function drawLane(ctx, from, to, color, glow, dashed = false) {
  ctx.save();
  ctx.strokeStyle = glow;
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 11;
  if (dashed) ctx.setLineDash([16, 10]);
  ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
  ctx.setLineDash([]);
  // Arrowhead at the end.
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(to.x + Math.cos(ang) * 30, to.y + Math.sin(ang) * 30);
  ctx.lineTo(to.x + Math.cos(ang + 2.6) * 26, to.y + Math.sin(ang + 2.6) * 26);
  ctx.lineTo(to.x + Math.cos(ang - 2.6) * 26, to.y + Math.sin(ang - 2.6) * 26);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawBall(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = 'rgba(250,204,21,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, BALL_R + 7, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, BALL_R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const px = x + Math.cos(a) * 5, py = y + Math.sin(a) * 5;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function tag(ctx, x, y, text, color) {
  ctx.font = 'bold 24px Arial, sans-serif';
  const w = ctx.measureText(text).width + 20;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 18, w, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}
