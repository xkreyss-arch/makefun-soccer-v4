// COUNTER — config: every number the game shares. Canvas 1280x800.
// One clean variable vs v3 (THROUGH): the through pass is now a RISK/REWARD
// loop — a mistimed or intercepted through ball hands RED a live counter
// attack, and sprinting to chase it drains stamina until a player is GASSED.
export const W = 1280;
export const H = 800;

// Layout bands (crowd <= 25% of frame height: here 84px = 10.5%).
export const SCORE_H = 54;          // scoreboard bar at the top
export const CROWD_TOP = 54;
export const CROWD_H = 84;
export const HOARD_H = 16;          // advertising hoardings
export const PITCH = { x0: 64, y0: 154, x1: 1216, y1: 668 };
export const HUD_TOP = 668;         // bottom systems strip

// Goals: mouths on the left/right pitch edges, 180px tall, centred.
export const GOAL = { half: 90, depth: 26 }; // half-height of the mouth
export const GOAL_Y0 = 321;
export const GOAL_Y1 = 501;
export const GOAL_CY = 411;

// Teams.
export const BLU = '#2563eb';
export const BLU_DARK = '#1e40af';
export const RED = '#dc2626';
export const RED_DARK = '#991b1b';
export const KEEPER = '#facc15';    // keeper kit: yellow, unlike either team
export const KEEPER_DARK = '#a16207';
export const LANE = '#facc15';      // through-pass lane: thick gold + glow
export const COUNTER_LANE = '#f87171';
export const BALL_R = 12;

// Players: one scale for everyone (lesson from v2: no half-size player).
export const PLAYER_H = 96;

// Match: 2 minutes real time = 90:00 simulated.
export const MATCH_SECONDS = 120;
export const SIM_MINUTES = 90;

// Through-pass mechanics.
export const LEAD_DIST = 70;        // ball played this far ahead of the receiver
export const SPLIT_MIN_DEFENDERS = 2; // defenders left behind at release
export const SPLIT_BOOST = 1.45;    // receiver speed multiplier after a SPLIT
export const INTERCEPT_R = 26;      // defender this close to the lane cuts it
export const SPRINT_DRAIN = 34;     // stamina per second while sprinting
export const STAMINA_REGEN = 12;    // stamina per second while team has the ball
export const GASSED_BELOW = 12;     // stamina at/below this = GASSED
export const GASSED_SPEED = 0.55;   // GASSED players move at this fraction
export const BASE_SPEED = 150;      // px per second, field players
export const SPRINT_SPEED = 225;

// Clock helpers.
export function simClock(elapsedSeconds) {
  const total = Math.min(elapsedSeconds / MATCH_SECONDS, 1) * SIM_MINUTES;
  const m = Math.floor(total);
  const s = Math.floor((total - m) * 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
export function lerp(a, b, t) { return a + (b - a) * t; }

// Distance from point (px,py) to segment (ax,ay)-(bx,by).
export function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / len2;
  t = clamp(t, 0, 1);
  return dist(px, py, ax + t * dx, ay + t * dy);
}
