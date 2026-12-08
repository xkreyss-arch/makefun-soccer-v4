// COUNTER — the match: state, the through-pass risk/reward loop, stamina,
// shooting, goals, the clock, and RED's AI. Pure logic (no canvas) so the
// mechanics are unit-testable in Node.
//
// THE LOOP (one clean variable vs v3 THROUGH):
//   through pass -> SPLIT (reward: receiver boosted, 1v1 with the keeper)
//   through pass mistimed -> a RED defender cuts the lane -> INTERCEPTION
//     -> COUNTER: RED sprints the other way with a red counter lane, and
//        BLU players who sprint back drain stamina -> GASSED (slow, tagged).
//   A through ball is a gamble now, not a free trick.
import { PITCH, GOAL_Y0, GOAL_Y1, GOAL_CY, LEAD_DIST, SPLIT_MIN_DEFENDERS, SPLIT_BOOST, INTERCEPT_R, SPRINT_DRAIN, STAMINA_REGEN, GASSED_BELOW, GASSED_SPEED, BASE_SPEED, SPRINT_SPEED, MATCH_SECONDS, clamp, dist, distToSegment } from './config.js';
import { makeRng } from './rng.js';

export const ATTACK_RIGHT = 1; // BLU attacks the right goal; RED the left.

function fieldPlayer(team, num, x, y, role) {
  return { team, num, x, y, vx: 0, vy: 0, stamina: 100, gassed: false, role, facing: team === 'blu' ? 1 : -1, phase: 0, pose: 'idle', speedBoost: 1 };
}

export function createMatch(seed = 20261208) {
  const rng = makeRng(seed);
  const cy = (PITCH.y0 + PITCH.y1) / 2;
  const blu = [
    fieldPlayer('blu', 1, PITCH.x0 + 26, cy, 'keeper'),
    fieldPlayer('blu', 4, 300, 250, 'defender'),
    fieldPlayer('blu', 5, 300, 560, 'defender'),
    fieldPlayer('blu', 8, 560, 330, 'midfield'),
    fieldPlayer('blu', 10, 620, 470, 'midfield'),
    fieldPlayer('blu', 9, 880, 380, 'striker'),
  ];
  const red = [
    fieldPlayer('red', 1, PITCH.x1 - 26, cy, 'keeper'),
    fieldPlayer('red', 3, 900, 300, 'defender'),
    fieldPlayer('red', 5, 900, 520, 'defender'),
    fieldPlayer('red', 2, 780, 430, 'defender'),
    fieldPlayer('red', 8, 560, 560, 'midfield'),
    fieldPlayer('red', 7, 700, 260, 'striker'),
  ];
  return {
    rng,
    phase: 'play', // 'play' | 'goal' | 'fulltime'
    elapsed: 0,
    score: { blu: 0, red: 0 },
    players: [...blu, ...red],
    ball: { x: 640, y: cy, vx: 0, vy: 0, owner: null, target: null, lane: null, moving: false },
    controlled: 10, // shirt number of the BLU player under control
    stamina: 100,
    shotPower: 0,
    banner: null,
    bannerSub: null,
    bannerT: 0,
    stats: { possession: 50, shotsBlu: 0, shotsRed: 0, throughBalls: 0, interceptions: 0, counters: 0, splits: 0 },
    riskLabel: 'THROUGH = GAMBLE',
    counter: null, // live counter-attack state, or null
    goalFlash: 0,
  };
}

export function bluPlayers(state) { return state.players.filter((p) => p.team === 'blu'); }
export function redPlayers(state) { return state.players.filter((p) => p.team === 'red'); }
export function byNumber(state, team, num) { return state.players.find((p) => p.team === team && p.num === num); }
export function ballCarrier(state) {
  return state.ball.owner ? byNumber(state, state.ball.owner.team, state.ball.owner.num) : null;
}

// --- Through pass -----------------------------------------------------------

// The receiver is the most advanced teammate who is running into space
// (not the keeper, not the passer).
export function pickReceiver(state, passer) {
  const mates = bluPlayers(state).filter((p) => p.num !== passer.num && p.role !== 'keeper');
  if (mates.length === 0) return null;
  return mates.reduce((best, p) => (p.x > best.x ? p : best), mates[0]);
}

// The ball is played into space LEAD_DIST ahead of the receiver, toward
// the goal BLU attacks — never to the receiver's feet.
export function leadPoint(receiver, dir = ATTACK_RIGHT) {
  return { x: receiver.x + dir * LEAD_DIST, y: receiver.y };
}

// SPLIT: at release, at least SPLIT_MIN_DEFENDERS RED outfielders sit
// between the passer and the receiver (their line has been beaten).
export function countDefendersBeaten(state, passer, receiver) {
  const lo = Math.min(passer.x, receiver.x), hi = Math.max(passer.x, receiver.x);
  return redPlayers(state).filter((p) => p.role !== 'keeper' && p.x > lo && p.x < hi).length;
}
export function isSplit(state, passer, receiver) {
  return countDefendersBeaten(state, passer, receiver) >= SPLIT_MIN_DEFENDERS;
}

// A defender standing on the lane cuts the pass. Returns the interceptor.
export function laneInterceptor(state, from, to) {
  let best = null, bestD = Infinity;
  for (const p of redPlayers(state)) {
    if (p.role === 'keeper') continue;
    const d = distToSegment(p.x, p.y, from.x, from.y, to.x, to.y);
    if (d < INTERCEPT_R && d < bestD) { best = p; bestD = d; }
  }
  return best;
}

// Play the through ball. Returns an event describing the outcome.
export function throughPass(state) {
  const passer = byNumber(state, 'blu', state.controlled) || ballCarrier(state);
  if (!passer || state.phase !== 'play' || state.ball.moving) return { type: 'none' };
  const receiver = pickReceiver(state, passer);
  if (!receiver) return { type: 'none' };
  const target = leadPoint(receiver);
  const from = { x: passer.x, y: passer.y };
  state.stats.throughBalls += 1;
  const cut = laneInterceptor(state, from, target);
  if (cut) {
    // INTERCEPTED — the loop turns: RED has the ball and counters.
    state.stats.interceptions += 1;
    state.stats.counters += 1;
    state.ball.owner = { team: 'red', num: cut.num };
    state.ball.x = cut.x; state.ball.y = cut.y;
    state.ball.moving = false;
    state.ball.lane = null;
    state.counter = { team: 'red', since: state.elapsed, carrier: cut.num, laneTo: { x: PITCH.x0 + 140, y: GOAL_CY } };
    state.banner = 'COUNTER!';
    state.bannerSub = 'RED steal it — and run the other way';
    state.bannerT = 2.2;
    state.riskLabel = 'INTERCEPTED — COUNTER!';
    return { type: 'intercepted', interceptor: cut.num };
  }
  const split = isSplit(state, passer, receiver);
  state.ball.moving = true;
  state.ball.owner = null;
  state.ball.target = target;
  state.ball.lane = { from, to: target };
  state.ball.receiver = receiver.num;
  state.ball.split = split;
  if (split) {
    state.stats.splits += 1;
    receiver.speedBoost = SPLIT_BOOST;
    state.riskLabel = 'SPLIT! — 1v1 WITH THE KEEPER';
  } else {
    state.riskLabel = 'THROUGH BALL — NO SPLIT';
  }
  return { type: split ? 'split' : 'through', receiver: receiver.num };
}

// --- Shooting / goals -------------------------------------------------------

export function shoot(state, power, angle) {
  const carrier = ballCarrier(state);
  if (!carrier || state.phase !== 'play') return { type: 'none' };
  const dir = carrier.team === 'blu' ? ATTACK_RIGHT : -ATTACK_RIGHT;
  const speed = 420 + power * 420;
  state.ball.owner = null;
  state.ball.moving = true;
  state.ball.vx = Math.cos(angle) * speed * dir;
  state.ball.vy = Math.sin(angle) * speed;
  state.ball.target = null;
  state.ball.lane = null;
  if (carrier.team === 'blu') state.stats.shotsBlu += 1; else state.stats.shotsRed += 1;
  return { type: 'shot', power };
}

// A goal only counts inside the mouth: y within GOAL_Y0..GOAL_Y1.
export function checkGoal(state) {
  const b = state.ball;
  if (b.x >= PITCH.x1 - 4 && b.y > GOAL_Y0 && b.y < GOAL_Y1) return 'blu';
  if (b.x <= PITCH.x0 + 4 && b.y > GOAL_Y0 && b.y < GOAL_Y1) return 'red';
  return null;
}

export function awardGoal(state, team) {
  state.score[team] += 1;
  state.phase = 'goal';
  state.banner = 'GOAL!';
  state.bannerSub = team === 'blu' ? 'BLU score from the through ball' : 'RED score on the counter';
  state.bannerT = 2.4;
  state.goalFlash = 1;
  state.counter = null;
  state.riskLabel = team === 'blu' ? 'SPLIT → GOAL' : 'COUNTER → GOAL';
}

// --- Stamina / GASSED -------------------------------------------------------

export function drainStamina(player, dt, sprinting) {
  if (sprinting) {
    player.stamina = Math.max(0, player.stamina - SPRINT_DRAIN * dt);
  } else if (player.stamina < 100) {
    player.stamina = Math.min(100, player.stamina + STAMINA_REGEN * dt);
  }
  player.gassed = player.stamina <= GASSED_BELOW;
}

export function moveSpeed(player, sprinting) {
  let s = sprinting ? SPRINT_SPEED : BASE_SPEED;
  s *= player.speedBoost || 1;
  if (player.gassed) s *= GASSED_SPEED;
  return s;
}

// --- One simulation step ----------------------------------------------------

export function update(state, dt, input) {
  if (state.phase === 'fulltime') return;
  state.elapsed = Math.min(MATCH_SECONDS, state.elapsed + dt);
  if (state.bannerT > 0) {
    state.bannerT -= dt;
    if (state.bannerT <= 0) { state.banner = null; state.bannerSub = null; }
  }
  if (state.elapsed >= MATCH_SECONDS) {
    state.phase = 'fulltime';
    state.banner = 'FULL TIME';
    state.bannerSub = `BLU ${state.score.blu}–${state.score.red} RED`;
    return;
  }

  const carrier = ballCarrier(state);
  const controlled = byNumber(state, 'blu', state.controlled);

  // Controlled player movement (WASD / arrows).
  if (controlled && state.phase === 'play') {
    let mx = 0, my = 0;
    if (input.left) mx -= 1;
    if (input.right) mx += 1;
    if (input.up) my -= 1;
    if (input.down) my += 1;
    const sprinting = !!input.sprint && (mx !== 0 || my !== 0);
    drainStamina(controlled, dt, sprinting);
    state.stamina = controlled.stamina;
    const sp = moveSpeed(controlled, sprinting);
    const len = Math.hypot(mx, my) || 1;
    controlled.x = clamp(controlled.x + (mx / len) * sp * dt, PITCH.x0 + 20, PITCH.x1 - 20);
    controlled.y = clamp(controlled.y + (my / len) * sp * dt, PITCH.y0 + 30, PITCH.y1 - 30);
    controlled.pose = mx !== 0 || my !== 0 ? 'run' : (controlled.gassed ? 'gassed' : 'idle');
    controlled.phase += dt * (sprinting ? 2.2 : 1.4);
    if (mx !== 0) controlled.facing = mx > 0 ? 1 : -1;
    // Ball follows its carrier.
    if (carrier === controlled) {
      state.ball.x = controlled.x + controlled.facing * 22;
      state.ball.y = controlled.y + 14;
    }
  }

  // Through ball in flight: straight to the lead point, then the receiver
  // takes it (or the keeper claims it if RED gets there first — not here:
  // the lane check at release already decided interception).
  if (state.ball.moving && state.ball.target) {
    const t = state.ball.target;
    const d = dist(state.ball.x, state.ball.y, t.x, t.y);
    const step = 620 * dt;
    if (d <= step) {
      state.ball.x = t.x; state.ball.y = t.y;
      state.ball.moving = false;
      const recv = byNumber(state, 'blu', state.ball.receiver);
      if (recv) {
        state.ball.owner = { team: 'blu', num: recv.num };
        state.controlled = recv.num;
        recv.pose = 'run';
      }
      state.ball.lane = null;
    } else {
      state.ball.x += ((t.x - state.ball.x) / d) * step;
      state.ball.y += ((t.y - state.ball.y) / d) * step;
    }
  }

  // Shot in flight.
  if (state.ball.moving && !state.ball.target) {
    state.ball.x += state.ball.vx * dt;
    state.ball.y += state.ball.vy * dt;
    state.ball.vx *= 0.995; state.ball.vy *= 0.995;
    const scorer = checkGoal(state);
    if (scorer) { awardGoal(state, scorer); return; }
    if (state.ball.x < PITCH.x0 || state.ball.x > PITCH.x1 || state.ball.y < PITCH.y0 || state.ball.y > PITCH.y1) {
      // Wide / saved: reset to a kickoff-ish restart for the team that
      // conceded the shot, ball back in play at midfield.
      state.ball.moving = false;
      state.ball.x = 640; state.ball.y = (PITCH.y0 + PITCH.y1) / 2;
      const recv = byNumber(state, 'blu', 10);
      state.ball.owner = { team: 'blu', num: 10 };
      if (recv) { state.controlled = 10; }
    }
  }

  // RED AI: press the carrier, hold the line, counter after a steal.
  updateRed(state, dt, carrier);

  // Keeper positioning: track the ball along the goal line.
  for (const k of state.players.filter((p) => p.role === 'keeper')) {
    const goalX = k.team === 'blu' ? PITCH.x0 + 26 : PITCH.x1 - 26;
    k.x = goalX;
    const wantY = clamp(state.ball.y, GOAL_Y0 + 30, GOAL_Y1 - 30);
    k.y += (wantY - k.y) * Math.min(1, dt * 2.5);
  }

  // Goal celebration ends -> kickoff again.
  if (state.phase === 'goal' && state.bannerT <= 0) {
    resetKickoff(state, state.score.red > 0 && state.score.blu === 0 ? 'red' : 'blu');
  }
}

function updateRed(state, dt, carrier) {
  const reds = redPlayers(state).filter((p) => p.role !== 'keeper');
  if (state.counter && state.counter.team === 'red') {
    // COUNTER: the carrier sprints at the BLU goal, two mates run with
    // him, BLU defenders chase back (and drain stamina doing it).
    const c = byNumber(state, 'red', state.counter.carrier);
    if (c) {
      const tx = PITCH.x0 + 150, ty = GOAL_CY;
      stepToward(c, tx, ty, SPRINT_SPEED * dt);
      c.pose = 'run'; c.phase += dt * 2.4;
      state.ball.x = c.x - 22; state.ball.y = c.y + 14;
      drainStamina(c, dt, true);
      // Shoot when close enough.
      if (c.x < PITCH.x0 + 220) {
        state.ball.owner = null;
        state.ball.moving = true;
        state.ball.vx = -560; state.ball.vy = (GOAL_CY - c.y) * 1.4;
        state.counter = null;
        state.stats.shotsRed += 1;
      }
    }
    // BLU chase back: the two nearest BLU outfielders sprint — and tire.
    const chasers = bluPlayers(state).filter((p) => p.role !== 'keeper')
      .sort((a, b) => dist(a.x, a.y, PITCH.x0, GOAL_CY) - dist(b.x, b.y, PITCH.x0, GOAL_CY)).slice(0, 2);
    for (const ch of chasers) {
      stepToward(ch, PITCH.x0 + 200, GOAL_CY + (ch.num % 2 === 0 ? -60 : 60), SPRINT_SPEED * GASSED_SPEED * 1.6 * dt);
      drainStamina(ch, dt, true);
      ch.pose = ch.gassed ? 'gassed' : 'run';
      ch.phase += dt * 2.2;
    }
    return;
  }
  // Normal defending: nearest RED presses the carrier, the rest hold a
  // line between the ball and their goal.
  for (const r of reds) {
    if (carrier && carrier.team === 'blu') {
      const d = dist(r.x, r.y, carrier.x, carrier.y);
      const nearest = reds.reduce((a, b) => (dist(a.x, a.y, carrier.x, carrier.y) < dist(b.x, b.y, carrier.x, carrier.y) ? a : b), reds[0]);
      if (r === nearest && d > 30) {
        stepToward(r, carrier.x, carrier.y, BASE_SPEED * 0.95 * dt);
        r.pose = 'run'; r.phase += dt * 1.8;
        continue;
      }
    }
    // Hold the line: drift back toward a home spot ahead of the ball.
    const homeX = clamp(state.ball.x + 120, 700, 980);
    const homeY = r.role === 'defender' ? (r.num === 3 ? 300 : r.num === 5 ? 520 : 430) : (r.num === 8 ? 560 : 260);
    stepToward(r, homeX, homeY, BASE_SPEED * 0.5 * dt);
    r.pose = 'idle';
  }
}

function stepToward(p, tx, ty, step) {
  const d = dist(p.x, p.y, tx, ty);
  if (d < 1) return;
  const s = Math.min(step, d);
  p.x += ((tx - p.x) / d) * s;
  p.y += ((ty - p.y) / d) * s;
  p.facing = tx > p.x ? 1 : -1;
}

export function resetKickoff(state, concedingTeam) {
  const m = createMatch(20261208);
  const keepScore = state.score, keepElapsed = state.elapsed, keepStats = state.stats;
  Object.assign(state, m, { score: keepScore, elapsed: keepElapsed, stats: keepStats });
  state.phase = 'play';
  state.ball.owner = { team: concedingTeam === 'blu' ? 'red' : 'blu', num: 10 };
  state.controlled = 10;
}
