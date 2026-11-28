// Gobble Dash — the world: obstacle and corn spawning per stage, movement,
// and collision tests against the turkey's hitbox.
import { GROUND_Y, PIXELS_PER_METRE, VIEW } from './config.js';
import { chance, pick, range } from './random.js';

// Obstacle shapes. `duck` obstacles hang at head height: duck under them.
// Everything else is jumped over. Widths and heights are in pixels.
const SHAPES = {
  fence: { w: 34, h: 52, duck: false },
  hay: { w: 56, h: 46, duck: false },
  crate: { w: 48, h: 62, duck: false },
  oven: { w: 74, h: 78, duck: false },
  puddle: { w: 70, h: 14, duck: false },
  branch: { w: 60, h: 30, duck: true },
  lantern: { w: 30, h: 34, duck: true },
  knife: { w: 26, h: 96, duck: true },
};

const STAGE_POOLS = [
  ['fence', 'hay', 'branch', 'puddle'],
  ['crate', 'hay', 'lantern', 'fence'],
  ['oven', 'knife', 'lantern', 'crate'],
];

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class World {
  constructor(rng) {
    this.rng = rng;
    this.obstacles = [];
    this.corns = [];
    this.lastSpawnDistance = -12;
    this.dodged = 0;
    this.collected = 0;
  }

  reset() {
    this.obstacles = [];
    this.corns = [];
    this.lastSpawnDistance = -12;
    this.dodged = 0;
    this.collected = 0;
  }

  poolFor(stageIndex) {
    return STAGE_POOLS[Math.min(stageIndex, STAGE_POOLS.length - 1)];
  }

  makeObstacle(type, x) {
    const shape = SHAPES[type];
    // Duck obstacles hang at head height: their bottom sits between the
    // standing turkey's head (y 412) and the ducking turkey's head (y 434),
    // so standing hits them and ducking passes under.
    const y = type === 'knife'
      ? GROUND_Y - 108
      : shape.duck
        ? GROUND_Y - 67
        : GROUND_Y - shape.h;
    return {
      type,
      x,
      y,
      w: shape.w,
      h: shape.h,
      duck: shape.duck,
      swing: 0,
      passed: false,
    };
  }

  spawnPattern(distanceMetres, stageIndex) {
    const pool = this.poolFor(stageIndex);
    const x = VIEW.width + range(this.rng, 30, 160);
    const roll = this.rng();
    if (roll < 0.42) {
      // A corn arc to jump through, no obstacle.
      const apex = range(this.rng, 300, 350);
      for (let i = 0; i < 5; i += 1) {
        const t = i / 4;
        this.corns.push({
          x: x + t * 150,
          y: apex + Math.abs(t - 0.5) * 90,
          taken: false,
        });
      }
    } else if (roll < 0.72) {
      // One obstacle, sometimes with a corn line behind it.
      this.obstacles.push(this.makeObstacle(pick(this.rng, pool), x));
      if (chance(this.rng, 0.5)) {
        for (let i = 0; i < 3; i += 1) {
          this.corns.push({ x: x + 90 + i * 26, y: GROUND_Y - 46, taken: false });
        }
      }
    } else {
      // Two obstacles with a jumpable gap, corn in between.
      const first = pick(this.rng, pool);
      let second = pick(this.rng, pool);
      if (second === first) second = pool[(pool.indexOf(first) + 1) % pool.length];
      this.obstacles.push(this.makeObstacle(first, x));
      this.obstacles.push(this.makeObstacle(second, x + 190));
      this.corns.push({ x: x + 95, y: GROUND_Y - 130, taken: false });
    }
  }

  update(speed, distanceMetres, stageIndex, dtSeconds) {
    const move = speed * (dtSeconds * 60);
    for (const obstacle of this.obstacles) {
      obstacle.x -= move;
      if (obstacle.type === 'knife') {
        obstacle.swing += dtSeconds * 2.4;
      }
    }
    for (const corn of this.corns) corn.x -= move;
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -40);
    this.corns = this.corns.filter((c) => c.x > -20);
    // Spawn by distance travelled, not by screen position: frame-rate safe.
    const spacingPx = Math.max(300, 520 - distanceMetres * 0.12) + range(this.rng, 0, 140);
    if (distanceMetres - this.lastSpawnDistance >= spacingPx / PIXELS_PER_METRE) {
      this.spawnPattern(distanceMetres, stageIndex);
      this.lastSpawnDistance = distanceMetres;
    }
  }

  knifeBox(obstacle) {
    // The blade hangs from a hook and swings: its box follows the pendulum.
    // Bottom of the blade (y 425) sits between the standing turkey's head
    // (y 412) and the ducking turkey's head (y 434).
    const swing = Math.sin(obstacle.swing) * 18;
    return {
      x: obstacle.x + swing,
      y: obstacle.y + 40,
      w: obstacle.w,
      h: 31,
    };
  }

  obstacleBox(obstacle) {
    if (obstacle.type === 'knife') return this.knifeBox(obstacle);
    return { x: obstacle.x, y: obstacle.y, w: obstacle.w, h: obstacle.h };
  }

  // Returns the first obstacle overlapping the hitbox, or null.
  hitObstacle(hitbox) {
    for (const obstacle of this.obstacles) {
      const box = this.obstacleBox(obstacle);
      const shrunk = {
        x: box.x + 5,
        y: box.y + 5,
        w: box.w - 10,
        h: box.h - 8,
      };
      if (boxesOverlap(hitbox, shrunk)) return obstacle;
    }
    return null;
  }

  // Collects corn overlapping the hitbox; returns how many were taken.
  collectCorn(hitbox) {
    let taken = 0;
    for (const corn of this.corns) {
      if (corn.taken) continue;
      const box = { x: corn.x - 11, y: corn.y - 11, w: 22, h: 22 };
      if (boxesOverlap(hitbox, box)) {
        corn.taken = true;
        taken += 1;
      }
    }
    this.collected += taken;
    return taken;
  }

  // Counts obstacles the turkey has fully passed; returns how many new.
  countDodged(turkeyX) {
    let fresh = 0;
    for (const obstacle of this.obstacles) {
      if (!obstacle.passed && obstacle.x + obstacle.w < turkeyX) {
        obstacle.passed = true;
        fresh += 1;
      }
    }
    this.dodged += fresh;
    return fresh;
  }
}
