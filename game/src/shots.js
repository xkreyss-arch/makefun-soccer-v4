// COUNTER — the four screenshots: four DIFFERENT moments of one match,
// not one trick repeated. The cover is a goal from a through ball; shot 3
// is the moment v3 never had — the through ball gets cut out and RED
// counters, with a BLU player GASSED chasing back.
//
//   1 cover    GOAL from a through ball      BLU 2–1 RED  34:24
//   2 buildup  lane preview behind the line  BLU 1–1 RED  34:12
//   3 counter  interception -> COUNTER!      BLU 2–1 RED  67:24
//   4 fulltime FULL TIME + match stats       BLU 2–1 RED  90:00
//
// All states are built on the real match object, so every pixel is drawn
// by the same renderer as the live game. Ball always inside the pitch and
// the frame (x <= 1180); both goals visible; crowd 10.5% of the frame.
import { PITCH, GOAL_CY } from './config.js';
import { createMatch, byNumber } from './match.js';

export const SHOT_META = {
  1: { file: '01-cover.jpg', score: { blu: 2, red: 1 }, clock: '34:24', banner: 'GOAL!' },
  2: { file: '02-buildup.jpg', score: { blu: 1, red: 1 }, clock: '34:12', banner: null },
  3: { file: '03-counter.jpg', score: { blu: 2, red: 1 }, clock: '67:24', banner: 'COUNTER!' },
  4: { file: '04-fulltime.jpg', score: { blu: 2, red: 1 }, clock: '90:00', banner: 'FULL TIME' },
};

function setPlayer(state, team, num, patch) {
  const p = byNumber(state, team, num);
  Object.assign(p, patch);
  return p;
}

function base(elapsed, score, stats) {
  const s = createMatch(20261208);
  s.elapsed = elapsed;
  s.score = { ...score };
  s.stats = { ...s.stats, ...stats };
  s.rngSeed = 7;
  return s;
}

// Shot 1 — COVER: the through ball has split RED and #9 has scored.
// FIXER v4 (8 Des ~19:15 WIB, SATU variabel: restage cover saja) —
// panel konvergen: bola lama (1150,432) BUKAN di dalam jala (garis gawang
// x=1216; bola masih 66px di depannya) dan menimpa kaki kiper yang
// menyelam (jangkauan kiper s.d. x~1149); lane lama melintasi RED #2
// (900,430), kepala RED #5 (830,540) dan kepala RED #8 (700,580).
// Restage: bola KE DALAM jala (1230,411 — tengah kedalaman jala 1216–
// 1242, y di antara garis mesh 393/429, clearance 6px tiap sisi, cakram
// bola 1218–1242 tidak menyentuh mesh maupun kiper); kiper geser ke
// (1050,500) — menyelam rendah ke arah SALAH, kepala 31px dari lane
// (10px bersih dari glow), tubuh di luar ujung lane; #9 pencetak gol ke
// (1080,350) — selebrasi di ruang kosong, 76px dari ujung arrowhead;
// RED #2 ke (900,300), #5 ke (830,590), #8 ke (700,620) — semuanya
// ≥15px bersih dari lane (kepala–lane ≥36px dikurangi radius+glow);
// splitTag pindah ke RED #3 (830,320), tag di y~202 jauh dari lane.
// LANE TIDAK BERUBAH: (620,500)→(1040,430), pangkal di kaki #10
// (konvensi sama seperti shot 2 yang lolos). Skor/jam/banner/confetti/
// crowd/gawang/scoreboard TIDAK berubah. Shot 2–4 TIDAK disentuh.
export function shot1() {
  const s = base(45.87, { blu: 2, red: 1 }, { possession: 54, shotsBlu: 6, shotsRed: 3, throughBalls: 2, interceptions: 0, counters: 0, splits: 2 });
  s.phase = 'goal';
  s.banner = 'GOAL!';
  s.bannerSub = '#9 SCORES — through ball, 2–1';
  s.bannerT = 99;
  s.riskLabel = 'SPLIT → GOAL';
  s.stamina = 78;
  // BLU.
  setPlayer(s, 'blu', 1, { x: 90, y: GOAL_CY, pose: 'idle', facing: 1 });
  setPlayer(s, 'blu', 4, { x: 330, y: 280, pose: 'run', facing: 1, phase: 0.2 });
  setPlayer(s, 'blu', 5, { x: 330, y: 545, pose: 'run', facing: 1, phase: 0.6 });
  setPlayer(s, 'blu', 8, { x: 520, y: 330, pose: 'run', facing: 1, phase: 0.4 });
  setPlayer(s, 'blu', 10, { x: 620, y: 500, pose: 'celebrate', facing: 1 });
  setPlayer(s, 'blu', 9, { x: 1080, y: 350, pose: 'celebrate', facing: 1 });
  // RED: two defenders beaten behind the lane, keeper diving wrong.
  setPlayer(s, 'red', 1, { x: 1050, y: 500, pose: 'dive', facing: -1 });
  setPlayer(s, 'red', 3, { x: 830, y: 320, pose: 'run', facing: -1, phase: 0.3, splitTag: true });
  setPlayer(s, 'red', 5, { x: 830, y: 590, pose: 'run', facing: -1, phase: 0.7 });
  setPlayer(s, 'red', 2, { x: 900, y: 300, pose: 'run', facing: -1, phase: 0.1 });
  setPlayer(s, 'red', 8, { x: 700, y: 620, pose: 'run', facing: -1, phase: 0.5 });
  setPlayer(s, 'red', 7, { x: 560, y: 250, pose: 'idle', facing: -1 });
  // The lane that made the goal, still glowing. Ball IN the net.
  s.ball = { x: 1230, y: 411, vx: 0, vy: 0, owner: null, moving: false,
    lane: { from: { x: 620, y: 500 }, to: { x: 1040, y: 430 } }, target: null };
  s.controlled = 9;
  return s;
}

// Shot 2 — BUILDUP: #10 has the ball, the gold lane preview runs to the
// empty space BEHIND the three-man RED line; #9 is already running onto
// it. No banner — the tension is the open space.
export function shot2() {
  const s = base(45.6, { blu: 1, red: 1 }, { possession: 52, shotsBlu: 4, shotsRed: 3, throughBalls: 1, interceptions: 0, counters: 0, splits: 1 });
  s.phase = 'play';
  s.riskLabel = 'THROUGH = GAMBLE';
  s.stamina = 82;
  setPlayer(s, 'blu', 1, { x: 90, y: GOAL_CY, pose: 'idle', facing: 1 });
  setPlayer(s, 'blu', 4, { x: 300, y: 250, pose: 'idle', facing: 1 });
  setPlayer(s, 'blu', 5, { x: 300, y: 560, pose: 'idle', facing: 1 });
  setPlayer(s, 'blu', 8, { x: 480, y: 330, pose: 'run', facing: 1, phase: 0.2 });
  setPlayer(s, 'blu', 10, { x: 620, y: 500, pose: 'kick', facing: 1 });
  setPlayer(s, 'blu', 9, { x: 885, y: 450, pose: 'run', facing: 1, phase: 0.35 });
  setPlayer(s, 'red', 1, { x: 1190, y: GOAL_CY, pose: 'idle', facing: -1 });
  setPlayer(s, 'red', 3, { x: 900, y: 320, pose: 'idle', facing: -1 });
  setPlayer(s, 'red', 5, { x: 900, y: 520, pose: 'idle', facing: -1 });
  setPlayer(s, 'red', 2, { x: 1010, y: 640, pose: 'idle', facing: -1 });
  setPlayer(s, 'red', 8, { x: 700, y: 580, pose: 'run', facing: -1, phase: 0.5 });
  setPlayer(s, 'red', 7, { x: 740, y: 280, pose: 'run', facing: -1, phase: 0.1 });
  s.ball = { x: 642, y: 514, vx: 0, vy: 0, owner: { team: 'blu', num: 10 }, moving: false,
    lane: { from: { x: 620, y: 500 }, to: { x: 952, y: 430 } }, target: null };
  s.controlled = 10;
  return s;
}

// Shot 3 — THE CONSEQUENCE: BLU forced a through ball, RED #2 cut the
// lane, and now RED counter. Red dashed lane to the BLU goal, RED #9
// sprinting through, BLU #10 GASSED (tag + bent pose + empty stamina)
// chasing back, BLU keeper off his line. The risk, in pixels.
export function shot3() {
  const s = base(89.87, { blu: 2, red: 1 }, { possession: 48, shotsBlu: 7, shotsRed: 5, throughBalls: 3, interceptions: 1, counters: 1, splits: 2 });
  s.phase = 'play';
  s.banner = 'COUNTER!';
  s.bannerSub = 'RED steal it — and run the other way';
  s.bannerT = 99;
  s.riskLabel = 'INTERCEPTED — COUNTER!';
  s.stamina = 8;
  // RED counter: carrier + runner through, lane to the BLU goal.
  setPlayer(s, 'red', 2, { x: 700, y: 500, pose: 'run', facing: -1, phase: 0.2 });
  setPlayer(s, 'red', 7, { x: 450, y: 380, pose: 'run', facing: -1, phase: 0.45 });
  setPlayer(s, 'red', 1, { x: 1190, y: GOAL_CY, pose: 'idle', facing: -1 });
  setPlayer(s, 'red', 3, { x: 980, y: 320, pose: 'run', facing: -1, phase: 0.6 });
  setPlayer(s, 'red', 5, { x: 980, y: 540, pose: 'run', facing: -1, phase: 0.15 });
  setPlayer(s, 'red', 8, { x: 820, y: 580, pose: 'run', facing: -1, phase: 0.3 });
  // BLU: keeper off his line, #10 GASSED chasing back, #4 chasing too.
  setPlayer(s, 'blu', 1, { x: 215, y: 405, pose: 'run', facing: 1, phase: 0.3 });
  setPlayer(s, 'blu', 4, { x: 560, y: 300, pose: 'run', facing: -1, phase: 0.55 });
  setPlayer(s, 'blu', 5, { x: 600, y: 600, pose: 'run', facing: -1, phase: 0.1 });
  setPlayer(s, 'blu', 8, { x: 760, y: 340, pose: 'run', facing: -1, phase: 0.4 });
  setPlayer(s, 'blu', 10, { x: 520, y: 520, pose: 'gassed', facing: -1, gassed: true, stamina: 8 });
  setPlayer(s, 'blu', 9, { x: 900, y: 420, pose: 'run', facing: -1, phase: 0.7 });
  s.ball = { x: 678, y: 514, vx: 0, vy: 0, owner: { team: 'red', num: 2 }, moving: false, lane: null, target: null };
  s.counter = { team: 'red', since: 89.0, carrier: 2, laneTo: { x: PITCH.x0 + 140, y: GOAL_CY } };
  s.controlled = 10;
  return s;
}

// Shot 4 — FULL TIME: BLU won 2–1. Celebrations, confetti, standing
// crowd, and the match stats that prove the loop happened all game:
// 3 through balls, 1 intercepted, 1 counter survived.
export function shot4() {
  const s = base(120, { blu: 2, red: 1 }, { possession: 54, shotsBlu: 8, shotsRed: 5, throughBalls: 3, interceptions: 1, counters: 1, splits: 2 });
  s.phase = 'fulltime';
  s.banner = 'FULL TIME';
  s.bannerSub = 'BLU 2–1 RED — the gamble paid off';
  s.bannerT = 99;
  s.riskLabel = 'SPLIT → GOAL · COUNTER SURVIVED';
  s.stamina = 64;
  setPlayer(s, 'blu', 1, { x: 120, y: 420, pose: 'celebrate', facing: 1 });
  setPlayer(s, 'blu', 4, { x: 420, y: 320, pose: 'celebrate', facing: 1 });
  setPlayer(s, 'blu', 5, { x: 420, y: 540, pose: 'celebrate', facing: 1 });
  setPlayer(s, 'blu', 8, { x: 600, y: 380, pose: 'celebrate', facing: 1 });
  setPlayer(s, 'blu', 10, { x: 640, y: 500, pose: 'celebrate', facing: 1 });
  setPlayer(s, 'blu', 9, { x: 780, y: 430, pose: 'celebrate', facing: 1 });
  setPlayer(s, 'red', 1, { x: 1190, y: GOAL_CY, pose: 'idle', facing: -1 });
  setPlayer(s, 'red', 3, { x: 900, y: 300, pose: 'idle', facing: -1 });
  setPlayer(s, 'red', 5, { x: 900, y: 540, pose: 'idle', facing: -1 });
  setPlayer(s, 'red', 2, { x: 1000, y: 430, pose: 'idle', facing: -1 });
  setPlayer(s, 'red', 8, { x: 700, y: 580, pose: 'idle', facing: -1 });
  setPlayer(s, 'red', 7, { x: 700, y: 260, pose: 'idle', facing: -1 });
  s.ball = { x: 640, y: 411, vx: 0, vy: 0, owner: null, moving: false, lane: null, target: null };
  s.controlled = 9;
  return s;
}

export function getShot(n) {
  if (n === 1) return shot1();
  if (n === 2) return shot2();
  if (n === 3) return shot3();
  if (n === 4) return shot4();
  throw new Error(`no shot ${n}`);
}
