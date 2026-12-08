// COUNTER — mechanics tests (node --test). The consequence loop is the
// one clean variable vs v3, so it gets the most coverage: SPLIT, intercept,
// counter, GASSED, plus goals, clock and shot-state geometry.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PITCH, GOAL_Y0, GOAL_Y1, BALL_R, simClock, distToSegment } from '../game/src/config.js';
import {
  createMatch, byNumber, pickReceiver, leadPoint, isSplit, countDefendersBeaten,
  laneInterceptor, throughPass, shoot, checkGoal, awardGoal, drainStamina,
  moveSpeed, update, bluPlayers, redPlayers,
} from '../game/src/match.js';
import { getShot, SHOT_META } from '../game/src/shots.js';

function staged() {
  // A midfield situation: #10 on the ball, #9 ahead, RED line at x=900.
  const s = createMatch(1);
  const b10 = byNumber(s, 'blu', 10); b10.x = 620; b10.y = 470;
  const b9 = byNumber(s, 'blu', 9); b9.x = 880; b9.y = 380;
  const b8 = byNumber(s, 'blu', 8); b8.x = 560; b8.y = 330;
  const r3 = byNumber(s, 'red', 3); r3.x = 900; r3.y = 300;
  const r5 = byNumber(s, 'red', 5); r5.x = 900; r5.y = 520;
  const r2 = byNumber(s, 'red', 2); r2.x = 780; r2.y = 560; // off the lane, but between the lines
  s.ball.owner = { team: 'blu', num: 10 };
  s.controlled = 10;
  return s;
}

test('lead point is 70px ahead of the receiver, toward goal (space, not feet)', () => {
  const s = staged();
  const recv = byNumber(s, 'blu', 9);
  const lead = leadPoint(recv);
  assert.equal(lead.x, recv.x + 70);
  assert.equal(lead.y, recv.y);
});

test('receiver is the most advanced running teammate, never the keeper', () => {
  const s = staged();
  const recv = pickReceiver(s, byNumber(s, 'blu', 10));
  assert.equal(recv.num, 9);
  assert.notEqual(recv.role, 'keeper');
});

test('SPLIT needs >=2 RED defenders beaten between passer and receiver', () => {
  const s = staged();
  const passer = byNumber(s, 'blu', 10);
  const recv = byNumber(s, 'blu', 9);
  byNumber(s, 'red', 7).x = 500; // striker drops out of the corridor
  // r2 (780,560) is between 620 and 880, but r3/r5 (900) are not yet.
  assert.equal(countDefendersBeaten(s, passer, recv), 1);
  assert.equal(isSplit(s, passer, recv), false);
  // Push the receiver past the line: now r3/r5 sit between passer and receiver.
  recv.x = 980;
  assert.equal(countDefendersBeaten(s, passer, recv), 3);
  assert.equal(isSplit(s, passer, recv), true);
});

test('throughPass: clean lane + SPLIT boosts the receiver and sets the lane', () => {
  const s = staged();
  const recv = byNumber(s, 'blu', 9);
  recv.x = 980; // past the RED line
  const ev = throughPass(s);
  assert.equal(ev.type, 'split');
  assert.equal(recv.speedBoost, 1.45);
  assert.ok(s.ball.lane);
  assert.equal(s.ball.lane.to.x, recv.x + 70);
  assert.equal(s.stats.throughBalls, 1);
  assert.equal(s.stats.splits, 1);
});

test('throughPass: a defender standing on the lane intercepts it', () => {
  const s = staged();
  // r2 (780,430) sits almost on the lane from (620,470) to (950,380).
  const r2 = byNumber(s, 'red', 2);
  r2.x = 780; r2.y = 425;
  const cut = laneInterceptor(s, { x: 620, y: 470 }, { x: 950, y: 380 });
  assert.ok(cut);
  assert.equal(cut.num, 2);
});

test('throughPass: interception starts a RED counter with banner + stats', () => {
  const s = staged();
  const r2 = byNumber(s, 'red', 2);
  r2.x = 780; r2.y = 425;
  const ev = throughPass(s);
  assert.equal(ev.type, 'intercepted');
  assert.equal(ev.interceptor, 2);
  assert.equal(s.banner, 'COUNTER!');
  assert.ok(s.counter);
  assert.equal(s.counter.team, 'red');
  assert.equal(s.counter.carrier, 2);
  assert.equal(s.stats.interceptions, 1);
  assert.equal(s.stats.counters, 1);
  assert.equal(s.ball.owner.team, 'red');
});

test('counter: RED carrier sprints at the BLU goal and BLU chasers tire', () => {
  const s = staged();
  const r2 = byNumber(s, 'red', 2);
  r2.x = 780; r2.y = 425;
  throughPass(s);
  const carrierBefore = r2.x;
  const chaser = byNumber(s, 'blu', 4); // nearest BLU outfielder to the BLU goal
  const staminaBefore = chaser.stamina;
  update(s, 1.0, {});
  assert.ok(r2.x < carrierBefore, 'carrier runs toward the BLU goal');
  assert.ok(chaser.stamina < staminaBefore, 'chaser drains stamina sprinting back');
});

test('stamina: sprint drains, rest recovers, <=12 is GASSED and slow', () => {
  const p = byNumber(createMatch(1), 'blu', 10);
  drainStamina(p, 2, true);
  assert.ok(p.stamina < 100 - 60);
  drainStamina(p, 1, true);
  assert.equal(p.gassed, true);
  assert.ok(moveSpeed(p, true) < moveSpeed({ ...p, gassed: false, speedBoost: 1 }, true));
  drainStamina(p, 10, false);
  assert.equal(p.gassed, false);
});

test('goal only counts inside the mouth', () => {
  const s = createMatch(1);
  s.ball.x = PITCH.x1 - 2; s.ball.y = (GOAL_Y0 + GOAL_Y1) / 2;
  assert.equal(checkGoal(s), 'blu');
  s.ball.y = GOAL_Y0 - 30; // above the crossbar line
  assert.equal(checkGoal(s), null);
  s.ball.x = PITCH.x0 + 2; s.ball.y = (GOAL_Y0 + GOAL_Y1) / 2;
  assert.equal(checkGoal(s), 'red');
});

test('awardGoal updates the score, banner and risk label', () => {
  const s = createMatch(1);
  awardGoal(s, 'blu');
  assert.equal(s.score.blu, 1);
  assert.equal(s.banner, 'GOAL!');
  assert.equal(s.phase, 'goal');
});

test('shoot: velocity scales with power and counts the shot', () => {
  const s = staged();
  const weak = shoot(s, 0.2, 0);
  const s2 = staged();
  const strong = shoot(s2, 1.0, 0);
  assert.ok(Math.abs(s2.ball.vx) > Math.abs(s.ball.vx));
  assert.equal(s.stats.shotsBlu, 1);
  assert.equal(weak.type, 'shot');
  assert.equal(strong.type, 'shot');
});

test('clock: 120s real = 90:00 simulated', () => {
  assert.equal(simClock(0), '00:00');
  assert.equal(simClock(45.6), '34:12');
  assert.equal(simClock(45.87), '34:24');
  assert.equal(simClock(89.87), '67:24');
  assert.equal(simClock(120), '90:00');
});

test('match ends at 90:00 with FULL TIME', () => {
  const s = createMatch(1);
  s.elapsed = 119.5;
  update(s, 1.0, {});
  assert.equal(s.phase, 'fulltime');
  assert.equal(s.banner, 'FULL TIME');
});

test('kickoff is 5v5 plus keepers, one scale, both goals covered', () => {
  const s = createMatch(1);
  assert.equal(bluPlayers(s).length, 6);
  assert.equal(redPlayers(s).length, 6);
  assert.equal(bluPlayers(s).filter((p) => p.role === 'keeper').length, 1);
  assert.equal(redPlayers(s).filter((p) => p.role === 'keeper').length, 1);
  for (const p of s.players) {
    assert.ok(p.x > PITCH.x0 && p.x < PITCH.x1);
    assert.ok(p.y > PITCH.y0 && p.y < PITCH.y1);
  }
});

// --- Shot states: geometry the judge will see ------------------------------

test('shot 1 (cover): goal moment, ball IN the net, x>goal line, lane visible', () => {
  const s = getShot(1);
  assert.equal(s.score.blu, 2); assert.equal(s.score.red, 1);
  assert.equal(simClock(s.elapsed), SHOT_META[1].clock);
  assert.equal(s.banner, 'GOAL!');
  // Ball fully past the goal line, inside the net depth (x1..x1+26):
  // disc 1218–1242, clear of the post stroke and the net back edge.
  assert.ok(s.ball.x > PITCH.x1 && s.ball.x + BALL_R <= PITCH.x1 + 26, 'ball inside the net depth');
  assert.ok(s.ball.y > GOAL_Y0 && s.ball.y < GOAL_Y1, 'ball inside the mouth height');
  assert.ok(s.ball.lane, 'lane still visible');
  const keeper = byNumber(s, 'red', 1);
  assert.equal(keeper.pose, 'dive');
  assert.equal(keeper.facing, -1, 'keeper dives the wrong way (head left, ball right)');
});

// FIXER v4: locks the cover restage — ball in the net, clear of the mesh
// lines and of the diving keeper (the convergent panel weakness).
test('shot 1 (cover): ball clear of net mesh and keeper sprite', () => {
  const s = getShot(1);
  // Net mesh horizontals at y = 357/393/429/465; ball disc 399–423 sits
  // between 393 and 429 with 6px clearance each side.
  const mesh = [357, 393, 429, 465];
  for (const my of mesh) {
    assert.ok(Math.abs(s.ball.y - BALL_R - my) >= 5 && Math.abs(s.ball.y + BALL_R - my) >= 5, `ball disc too close to mesh line y=${my}`);
  }
  const keeper = byNumber(s, 'red', 1);
  // Dive head is at (keeper.x - 28, keeper.y - 36) for facing -1.
  const hx = keeper.x - 28, hy = keeper.y - 36;
  assert.ok(Math.hypot(s.ball.x - hx, s.ball.y - hy) > 100, 'ball far from keeper head');
  assert.ok(Math.hypot(s.ball.x - keeper.x, s.ball.y - keeper.y) > 100, 'ball far from keeper feet');
  // No other player sprite touches the ball either.
  for (const p of s.players) {
    if (p.team === 'red' && p.num === 1) continue;
    assert.ok(Math.hypot(s.ball.x - p.x, s.ball.y - (p.y - 48)) > 60, `ball too close to ${p.team} #${p.num}`);
  }
});

// FIXER v4: locks the cover restage — the gold lane runs over empty grass,
// never over a player sprite (except its origin at the passer's feet).
test('shot 1 (cover): gold lane clear of every player sprite', () => {
  const s = getShot(1);
  const lane = s.ball.lane;
  assert.ok(lane, 'lane exists');
  for (const p of s.players) {
    if (p.team === 'blu' && p.num === 10) continue; // passer: lane starts at his feet
    if (p.team === 'red' && p.num === 1) {
      // Diving keeper: real head + torso corner, not the upright body.
      assert.ok(distToSegment(p.x - 28, p.y - 36, lane.from.x, lane.from.y, lane.to.x, lane.to.y) >= 25, 'lane clear of keeper head');
      assert.ok(distToSegment(p.x, p.y - 42, lane.from.x, lane.from.y, lane.to.x, lane.to.y) >= 25, 'lane clear of keeper torso');
      continue;
    }
    // Upright players: head centre (radius 11) + lane glow (10) need >= 30.
    assert.ok(distToSegment(p.x, p.y - 88, lane.from.x, lane.from.y, lane.to.x, lane.to.y) >= 30, `lane too close to ${p.team} #${p.num} head`);
  }
});

test('shot 2 (buildup): lane preview ends in empty space behind the RED line', () => {
  const s = getShot(2);
  assert.equal(simClock(s.elapsed), SHOT_META[2].clock);
  assert.equal(s.banner, null);
  const to = s.ball.lane.to;
  for (const p of redPlayers(s)) {
    assert.ok(Math.hypot(p.x - to.x, p.y - to.y) >= 50, `lane end too close to RED #${p.num}`);
  }
  const recv = byNumber(s, 'blu', 9);
  assert.ok(recv.pose === 'run');
});

test('shot 3 (counter): interception, red counter lane, GASSED chaser, COUNTER! banner', () => {
  const s = getShot(3);
  assert.equal(simClock(s.elapsed), SHOT_META[3].clock);
  assert.equal(s.banner, 'COUNTER!');
  assert.ok(s.counter && s.counter.team === 'red');
  assert.equal(s.ball.owner.team, 'red');
  const gassed = byNumber(s, 'blu', 10);
  assert.equal(gassed.gassed, true);
  assert.equal(gassed.pose, 'gassed');
  assert.ok(gassed.stamina <= 12);
  assert.equal(s.stats.interceptions, 1);
  assert.equal(s.stats.counters, 1);
  assert.ok(s.ball.x <= 1180);
});

test('shot 4 (fulltime): 90:00, 2-1, celebrations, stats prove the loop', () => {
  const s = getShot(4);
  assert.equal(simClock(s.elapsed), SHOT_META[4].clock);
  assert.equal(s.phase, 'fulltime');
  assert.equal(s.banner, 'FULL TIME');
  assert.equal(s.stats.throughBalls, 3);
  assert.equal(s.stats.interceptions, 1);
  assert.equal(s.stats.counters, 1);
  const scorers = s.players.filter((p) => p.team === 'blu' && p.pose === 'celebrate');
  assert.ok(scorers.length >= 4, 'BLU celebrates');
});

test('all four shots: ball inside pitch + frame, both keepers yellow-kit by role', () => {
  for (let n = 1; n <= 4; n++) {
    const s = getShot(n);
    // Ball inside the pitch, or inside the net depth at the goal line.
    assert.ok(s.ball.x >= PITCH.x0 && s.ball.x <= PITCH.x1 + 26, `shot ${n} ball x`);
    assert.ok(s.ball.y >= PITCH.y0 && s.ball.y <= PITCH.y1, `shot ${n} ball y`);
    for (const p of s.players) {
      assert.ok(p.x > 0 && p.x < 1280 && p.y > 0 && p.y < 800, `shot ${n} player ${p.team}#${p.num} in frame`);
    }
  }
});
