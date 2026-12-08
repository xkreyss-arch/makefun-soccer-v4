// COUNTER — the stadium: crowd, hoardings, pitch, goals, scoreboard,
// banners, confetti, and the bottom systems strip (stamina, shot power,
// match stats). Crowd is 84px of an 800px frame (10.5%, cap 25%).
import { W, H, PITCH, GOAL_Y0, GOAL_Y1, GOAL_CY, CROWD_TOP, CROWD_H, HOARD_H, HUD_TOP, SCORE_H, BLU, RED, KEEPER, simClock } from './config.js';
import { roundRect } from './humanoid.js';

const CROWD_COLORS = ['#f87171', '#fbbf24', '#60a5fa', '#34d399', '#f472b6', '#a78bfa', '#f8fafc', '#fb923c'];
const HOARDS = ['COUNTER FC', 'MAKE.FUN', 'THROUGH BALLS', 'GOLDEN BOOT', 'CUP NIGHT', 'TOP BIN'];

export function drawCrowd(ctx, state, rng) {
  // Night sky above the stands.
  const g = ctx.createLinearGradient(0, 0, 0, CROWD_TOP + CROWD_H);
  g.addColorStop(0, '#0f172a');
  g.addColorStop(1, '#1e3a5f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, CROWD_TOP + CROWD_H);
  // Floodlight glow.
  ctx.fillStyle = 'rgba(250,204,21,0.10)';
  ctx.beginPath(); ctx.ellipse(180, CROWD_TOP + 10, 260, 60, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1100, CROWD_TOP + 10, 260, 60, 0, 0, Math.PI * 2); ctx.fill();
  // Crowd dots. Standing (arms up) only on goal moments.
  const standing = state.banner === 'GOAL!' || state.phase === 'fulltime';
  for (let i = 0; i < 900; i++) {
    const x = rng.range(0, W);
    const y = rng.range(CROWD_TOP + 8, CROWD_TOP + CROWD_H - 8);
    ctx.fillStyle = CROWD_COLORS[i % CROWD_COLORS.length];
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, Math.PI * 2);
    ctx.fill();
    if (standing && i % 3 === 0) {
      ctx.fillRect(x - 1, y - 9, 2, 7); // raised arm
    }
  }
}

export function drawHoardings(ctx) {
  const y = CROWD_TOP + CROWD_H;
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, y, W, HOARD_H);
  ctx.font = 'bold 11px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 6; i++) {
    const x0 = (W / 6) * i;
    ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#e2e8f0';
    ctx.fillRect(x0, y, W / 6 - 2, HOARD_H);
    ctx.fillStyle = i % 2 === 0 ? '#111827' : '#1e293b';
    ctx.fillText(HOARDS[i], x0 + W / 12, y + HOARD_H / 2 + 0.5);
  }
}

export function drawPitch(ctx) {
  const { x0, y0, x1, y1 } = PITCH;
  // Mowing stripes.
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#16a34a' : '#15803d';
    ctx.fillRect(x0 + ((x1 - x0) / 10) * i, y0, (x1 - x0) / 10 + 1, y1 - y0);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  // Halfway line + centre circle + spot.
  ctx.beginPath(); ctx.moveTo(cx, y0); ctx.lineTo(cx, y1); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  // Penalty boxes + six-yard boxes + arcs, both ends.
  for (const side of [0, 1]) {
    const gx = side === 0 ? x0 : x1;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(Math.min(gx, gx + dir * 168), cy - 150, 168, 300);
    ctx.strokeRect(Math.min(gx, gx + dir * 72), cy - 96, 72, 192);
    ctx.beginPath();
    ctx.arc(gx + dir * 168, cy, 62, side === 0 ? -Math.PI / 3 : Math.PI * 0.66, side === 0 ? Math.PI / 3 : Math.PI * 1.33);
    ctx.stroke();
    // Penalty spot.
    ctx.beginPath(); ctx.arc(gx + dir * 118, cy, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Corner arcs.
  for (const [cx2, cy2] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
    ctx.beginPath(); ctx.arc(cx2, cy2, 18, 0, Math.PI * 2); ctx.stroke();
  }
}

export function drawGoal(ctx, side) {
  // side: 'left' | 'right'. Net + posts + crossbar. The mouth spans
  // GOAL_Y0..GOAL_Y1 at the pitch edge; the net bulges outward.
  const { x0, y0, x1, y1 } = PITCH;
  const gx = side === 'left' ? x0 : x1;
  const dir = side === 'left' ? -1 : 1;
  // Net.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(gx, GOAL_Y0); ctx.lineTo(gx + dir * 26, GOAL_Y0 - 8);
  ctx.lineTo(gx + dir * 26, GOAL_Y1 + 8); ctx.lineTo(gx, GOAL_Y1);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = 1; i < 5; i++) {
    const yy = GOAL_Y0 + ((GOAL_Y1 - GOAL_Y0) / 5) * i;
    ctx.beginPath(); ctx.moveTo(gx, yy); ctx.lineTo(gx + dir * 26, yy + (yy < GOAL_CY ? -4 : 4)); ctx.stroke();
  }
  // Posts + crossbar.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(gx, GOAL_Y0); ctx.lineTo(gx, GOAL_Y1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gx, GOAL_Y0); ctx.lineTo(gx + dir * 26, GOAL_Y0 - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gx, GOAL_Y1); ctx.lineTo(gx + dir * 26, GOAL_Y1 + 8); ctx.stroke();
}

export function drawScoreboard(ctx, state) {
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, W, SCORE_H);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('COUNTER', 24, SCORE_H / 2 + 1);
  // Centre: score.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`BLU ${state.score.blu}–${state.score.red} RED`, W / 2, SCORE_H / 2 + 1);
  // Right: clock + half.
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(simClock(state.elapsed), W - 170, SCORE_H / 2 + 1);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillText(state.phase === 'fulltime' ? 'FULL TIME' : state.elapsed < 60 ? '1ST' : '2ND', W - 24, SCORE_H / 2 + 1);
}

export function drawBanner(ctx, state) {
  if (!state.banner) return;
  const text = state.banner;
  const red = text === 'COUNTER!';
  const hasSub = !!state.bannerSub;
  const h = hasSub ? 98 : 84;
  ctx.font = 'bold 64px Arial, sans-serif';
  let subW = 0;
  if (hasSub) {
    ctx.font = 'bold 18px Arial, sans-serif';
    subW = ctx.measureText(state.bannerSub).width + 40;
    ctx.font = 'bold 64px Arial, sans-serif';
  }
  const w = Math.max(ctx.measureText(text).width, subW) + 72;
  const x = (W - w) / 2, y = 60;
  ctx.fillStyle = red ? 'rgba(220,38,38,0.94)' : 'rgba(250,204,21,0.95)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = red ? '#ffffff' : '#111827';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, y + (hasSub ? 38 : 44));
  if (hasSub) {
    ctx.fillStyle = red ? '#ffffff' : '#111827';
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText(state.bannerSub, W / 2, y + 74);
  }
}

export function drawConfetti(ctx, rng, count = 260) {
  const cols = ['#facc15', '#f87171', '#60a5fa', '#34d399', '#f472b6', '#ffffff'];
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = cols[i % cols.length];
    const x = rng.range(0, W), y = rng.range(0, H);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rng.range(0, Math.PI));
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
}

// Bottom systems strip: stamina + shot power bars and match stats — the
// visible systems the R3 neighbours above v3 all carry.
export function drawHud(ctx, state) {
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, HUD_TOP, W, H - HUD_TOP);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  // Stamina bar (controlled player).
  ctx.fillText('STAMINA', 24, HUD_TOP + 26);
  bar(ctx, 150, HUD_TOP + 14, 170, 22, state.stamina / 100, state.stamina <= 12 ? '#dc2626' : '#34d399');
  // Shot power.
  ctx.fillText('SHOT POWER', 24, HUD_TOP + 62);
  bar(ctx, 150, HUD_TOP + 50, 170, 22, state.shotPower, '#facc15');
  // Stats, centre.
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.textAlign = 'center';
  const s = state.stats;
  ctx.fillText(`POS ${s.possession}%   SHOTS ${s.shotsBlu}–${s.shotsRed}   THROUGH ${s.throughBalls}   INTERCEPTED ${s.interceptions}   COUNTERS ${s.counters}`, W / 2, HUD_TOP + 30);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD move · X / K through ball · SPACE hold = power, release = shoot · SHIFT sprint · P pause · R restart', 400, HUD_TOP + 66);
  // Right: loop meter — risk/reward readout.
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.riskLabel, W - 24, HUD_TOP + 30);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px Arial, sans-serif';
  ctx.fillText('RISK / REWARD', W - 24, HUD_TOP + 66);
}

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = '#1e293b';
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.fillStyle = color;
  if (frac > 0.01) {
    roundRect(ctx, x, y, Math.max(8, w * Math.min(1, frac)), h, 5);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
}
