// COUNTER — humanoid players. One scale for every player (PLAYER_H = 96px
// at 1280px wide, ~22px at 300px: still a figure, not a disc). Each player
// has a head, torso, arms, legs, shoes and a shirt number. Poses are drawn,
// never claimed: run, kick, dive, celebrate, gassed, idle.
import { PLAYER_H } from './config.js';

// Pose: 'run' | 'kick' | 'dive' | 'celebrate' | 'gassed' | 'idle'
// facing: 1 = right, -1 = left. phase: 0..1 stride cycle for run.
// diveDir: -1/1, the horizontal direction the keeper is travelling.
export function drawHumanoid(ctx, o) {
  const { x, y, kit, dark, number, pose = 'idle', facing = 1, phase = 0, skin = '#c68642' } = o;
  const h = PLAYER_H;
  const s = h / 96; // scale unit
  ctx.save();
  ctx.translate(x, y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  if (pose === 'dive') {
    drawDive(ctx, { s, kit, dark, number, facing, skin });
    ctx.restore();
    return;
  }

  const lean = pose === 'run' ? 0.28 * facing : pose === 'gassed' ? 0.8 * facing : 0.08 * facing;
  const bob = pose === 'run' ? Math.sin(phase * Math.PI * 2) * 3 * s : 0;
  ctx.translate(0, bob);
  ctx.rotate(pose === 'gassed' ? 0.5 * facing : lean * 0.35);

  const hipY = -44 * s;
  const shoulderY = -78 * s;
  const headY = -88 * s;

  // Legs.
  const stride = pose === 'run' ? Math.sin(phase * Math.PI * 2) * 16 * s
    : pose === 'kick' ? 26 * s : pose === 'celebrate' ? 6 * s : 8 * s;
  const stride2 = pose === 'run' ? Math.sin(phase * Math.PI * 2 + Math.PI) * 16 * s
    : pose === 'kick' ? -10 * s : -6 * s;
  ctx.strokeStyle = dark;
  ctx.lineCap = 'round';
  ctx.lineWidth = 9 * s;
  // Back leg.
  ctx.beginPath(); ctx.moveTo(0, hipY); ctx.lineTo(stride2, -2 * s); ctx.stroke();
  // Front leg (kicking leg extended when kicking).
  ctx.beginPath(); ctx.moveTo(0, hipY); ctx.lineTo(stride, -2 * s); ctx.stroke();
  // Shoes.
  ctx.fillStyle = '#111827';
  ctx.beginPath(); ctx.ellipse(stride + 4 * s * facing, -2 * s, 8 * s, 4.5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(stride2 - 2 * s * facing, -2 * s, 8 * s, 4.5 * s, 0, 0, Math.PI * 2); ctx.fill();

  // Torso (shirt).
  ctx.fillStyle = kit;
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.5 * s;
  roundRect(ctx, -13 * s, shoulderY, 26 * s, 36 * s, 7 * s);
  ctx.fill(); ctx.stroke();
  // Shorts.
  ctx.fillStyle = dark;
  roundRect(ctx, -12 * s, hipY - 4 * s, 24 * s, 12 * s, 4 * s);
  ctx.fill();

  // Arms.
  ctx.strokeStyle = kit;
  ctx.lineWidth = 7 * s;
  if (pose === 'celebrate') {
    // Both arms raised in a V.
    ctx.beginPath(); ctx.moveTo(-11 * s, shoulderY + 4 * s); ctx.lineTo(-24 * s, shoulderY - 22 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11 * s, shoulderY + 4 * s); ctx.lineTo(24 * s, shoulderY - 22 * s); ctx.stroke();
  } else if (pose === 'gassed') {
    // Hands on knees, bent over (drawn with the lean already applied).
    ctx.beginPath(); ctx.moveTo(-11 * s, shoulderY + 4 * s); ctx.lineTo(-16 * s, hipY + 6 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11 * s, shoulderY + 4 * s); ctx.lineTo(16 * s, hipY + 6 * s); ctx.stroke();
  } else if (pose === 'kick') {
    ctx.beginPath(); ctx.moveTo(-11 * s, shoulderY + 4 * s); ctx.lineTo(-26 * s, shoulderY + 16 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11 * s, shoulderY + 4 * s); ctx.lineTo(24 * s, shoulderY - 8 * s); ctx.stroke();
  } else {
    const swing = pose === 'run' ? Math.sin(phase * Math.PI * 2) * 10 * s : 3 * s;
    ctx.beginPath(); ctx.moveTo(-11 * s, shoulderY + 4 * s); ctx.lineTo(-14 * s - swing, shoulderY + 22 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11 * s, shoulderY + 4 * s); ctx.lineTo(14 * s + swing, shoulderY + 22 * s); ctx.stroke();
  }

  // Head.
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(0, headY, 11 * s, 0, Math.PI * 2); ctx.fill();
  // Hair.
  ctx.fillStyle = '#1f2937';
  ctx.beginPath(); ctx.arc(0, headY - 3 * s, 11 * s, Math.PI, Math.PI * 2); ctx.fill();

  // Shirt number, big enough to read at 300px.
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${17 * s}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), 0, shoulderY + 17 * s);
  ctx.restore();
}

// Keeper diving horizontally across the goal mouth: body flat, arms out,
// head leading in the dive direction. Drawn sideways, so the figure reads
// as a dive in pixels, not a standing keeper.
function drawDive(ctx, { s, kit, dark, number, facing, skin }) {
  const dir = facing;
  ctx.rotate(dir > 0 ? 0.12 : -0.12);
  // Legs stretched behind.
  ctx.strokeStyle = dark;
  ctx.lineWidth = 9 * s;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-34 * s * dir, -26 * s); ctx.lineTo(-52 * s * dir, -14 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34 * s * dir, -34 * s); ctx.lineTo(-50 * s * dir, -40 * s); ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.beginPath(); ctx.ellipse(-54 * s * dir, -13 * s, 8 * s, 4.5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-52 * s * dir, -41 * s, 8 * s, 4.5 * s, 0, 0, Math.PI * 2); ctx.fill();
  // Torso horizontal.
  ctx.fillStyle = kit;
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.5 * s;
  ctx.save();
  ctx.translate(0, -34 * s);
  ctx.fillRect(Math.min(-34 * s * dir, 0), -8 * s, 34 * s, 16 * s);
  ctx.strokeRect(Math.min(-34 * s * dir, 0), -8 * s, 34 * s, 16 * s);
  ctx.restore();
  // Arms reaching in the dive direction.
  ctx.strokeStyle = kit;
  ctx.lineWidth = 7 * s;
  ctx.beginPath(); ctx.moveTo(0, -30 * s); ctx.lineTo(26 * s * dir, -44 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -40 * s); ctx.lineTo(24 * s * dir, -26 * s); ctx.stroke();
  // Head leading.
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(28 * s * dir, -36 * s, 11 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath(); ctx.arc(28 * s * dir, -39 * s, 11 * s, Math.PI, Math.PI * 2); ctx.fill();
  // Number on the back.
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${15 * s}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), -18 * s * dir, -34 * s);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
