// Gobble Dash — the game loop: states (title / playing / caught / escaped),
// scoring, the HUD, and the ?shot= hooks the screenshots use.
import {
  CORN_SCORE,
  ESCAPE_DISTANCE,
  FARMER_CATCH_GAP,
  GROUND_Y,
  PIXELS_PER_METRE,
  STAGE_BONUS,
  STAGE_LENGTH,
  START_FARMER_GAP,
  START_LIVES,
  VIEW,
  speedFor,
  stageFor,
} from './config.js';
import { makeRng } from './random.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { drawBackground, drawCorn, drawObstacle } from './render.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input(canvas);
const sounds = new SoundBank();

const hud = {
  score: document.getElementById('hud-score'),
  distance: document.getElementById('hud-distance'),
  lives: document.getElementById('hud-lives'),
  stage: document.getElementById('hud-stage'),
  toast: document.getElementById('hud-toast'),
  dash: document.getElementById('hud-dash'),
  mute: document.getElementById('hud-mute'),
};
const titleScreen = document.getElementById('title-screen');
const endScreen = document.getElementById('end-screen');
const endTitle = document.getElementById('end-title');
const endText = document.getElementById('end-text');
const endScore = document.getElementById('end-score');

const rng = makeRng(seed);
const world = new World(rng);
const turkey = new Turkey();
const farmer = new Farmer();

let state = 'title';
let distanceMetres = 0;
let score = 0;
let lives = START_LIVES;
let stageIndex = 0;
let stageBonusTotal = 0;
let toastUntil = 0;
let time = 0;
let lastFrame = 0;
let shake = 0;

function showToast(text) {
  hud.toast.textContent = text;
  hud.toast.classList.remove('hidden');
  toastUntil = time + 2000;
}

function updateHud() {
  hud.score.textContent = `Score ${score}`;
  hud.distance.textContent = `${Math.floor(distanceMetres)} m / ${ESCAPE_DISTANCE} m`;
  hud.lives.textContent = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, START_LIVES - lives));
  hud.stage.textContent = stageFor(distanceMetres).name;
  const cooldown = Math.max(0, turkey.dashCooldown);
  hud.dash.textContent = cooldown <= 0 ? 'Dash ready (Shift)' : `Dash ${cooldown.toFixed(1)}s`;
  if (time > toastUntil) hud.toast.classList.add('hidden');
}

function setState(next) {
  state = next;
  titleScreen.classList.toggle('hidden', next !== 'title');
  endScreen.classList.toggle('hidden', next !== 'caught' && next !== 'escaped');
  if (next === 'title') input.reset();
}

function startRun() {
  world.reset();
  turkey.x = 170;
  turkey.y = GROUND_Y - turkey.height;
  turkey.vy = 0;
  turkey.dead = false;
  turkey.invulnerable = 0;
  turkey.dashCooldown = 0;
  turkey.dashTime = 0;
  farmer.gap = START_FARMER_GAP;
  distanceMetres = 0;
  score = 0;
  lives = START_LIVES;
  stageIndex = 0;
  stageBonusTotal = 0;
  shake = 0;
  sounds.unlock();
  setState('playing');
  showToast('Run, Gobbles, run!');
}

function endRun(escaped) {
  turkey.dead = true;
  if (escaped) {
    sounds.escaped();
    endTitle.textContent = 'ESCAPED!';
    endTitle.className = 'win';
    endText.textContent = `Gobbles made it to the forest, ${Math.floor(distanceMetres)} metres from the farm. Thanksgiving is cancelled — for this turkey.`;
  } else {
    sounds.caught();
    endTitle.textContent = 'CAUGHT!';
    endTitle.className = 'lose';
    endText.textContent = lives <= 0
      ? 'Three stumbles too many — the farmer finally got his hands on Gobbles.'
      : 'The farmer closed in and grabbed Gobbles by the tail feathers.';
  }
  endScore.textContent = `Final score: ${score} · Distance: ${Math.floor(distanceMetres)} m · Corn: ${world.collected}`;
  setState(escaped ? 'escaped' : 'caught');
}

function step(dtSeconds) {
  const speed = speedFor(distanceMetres) * (turkey.dashing ? 1.6 : 1);
  turkey.update(input, dtSeconds);
  if (turkey.jumpSound) {
    sounds.jump();
    turkey.jumpSound = false;
  }
  if (turkey.dashSound) {
    sounds.dash();
    turkey.dashSound = false;
  }

  distanceMetres += (speed * dtSeconds * 60) / PIXELS_PER_METRE;
  const newStage = Math.min(2, Math.floor(distanceMetres / STAGE_LENGTH));
  if (newStage > stageIndex) {
    stageIndex = newStage;
    stageBonusTotal += STAGE_BONUS;
    sounds.stage();
    showToast(`Stage ${newStage + 1} — ${stageFor(distanceMetres).name}!`);
  }

  world.update(speed, distanceMetres, stageIndex, dtSeconds);
  farmer.update(dtSeconds, false);

  const hitbox = turkey.hitbox();
  const hit = world.hitObstacle(hitbox);
  if (hit && turkey.invulnerable <= 0) {
    lives -= 1;
    turkey.hurt();
    farmer.closeIn(78);
    shake = 10;
    sounds.thud();
    const index = world.obstacles.indexOf(hit);
    if (index !== -1) world.obstacles.splice(index, 1);
    if (lives <= 0) {
      endRun(false);
      return;
    }
  }
  const eaten = world.collectCorn(hitbox);
  if (eaten > 0) sounds.corn();
  const dodged = world.countDodged(turkey.x);
  score = Math.floor(distanceMetres) + world.collected * CORN_SCORE + world.dodged * 10 + stageBonusTotal;

  if (farmer.caught || farmer.gap <= FARMER_CATCH_GAP) {
    endRun(false);
    return;
  }
  if (distanceMetres >= ESCAPE_DISTANCE) {
    endRun(true);
  }
}

function draw() {
  ctx.save();
  if (shake > 0) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    shake *= 0.85;
    if (shake < 0.5) shake = 0;
  }
  const distancePx = distanceMetres * PIXELS_PER_METRE;
  drawBackground(ctx, stageFor(distanceMetres), distancePx, time);
  for (const corn of world.corns) {
    if (!corn.taken) drawCorn(ctx, corn, time);
  }
  for (const obstacle of world.obstacles) drawObstacle(ctx, obstacle, time);
  farmer.draw(ctx);
  turkey.draw(ctx, time);
  ctx.restore();
}

function frame(now) {
  const dt = Math.min(1 / 30, Math.max(1 / 120, (now - lastFrame) / 1000 || 1 / 60));
  lastFrame = now;
  time = now;
  if (state === 'playing') step(dt);
  draw();
  updateHud();
  if (state === 'title' && (input.takeJump() || input.takeClick())) {
    sounds.unlock();
    startRun();
  }
  if ((state === 'caught' || state === 'escaped') && input.takeJump()) {
    startRun();
  }
  requestAnimationFrame(frame);
}

document.getElementById('start-button').addEventListener('click', () => {
  sounds.unlock();
  startRun();
});
document.getElementById('restart-button').addEventListener('click', () => {
  sounds.unlock();
  startRun();
});
hud.mute.addEventListener('click', () => {
  const muted = sounds.toggleMute();
  hud.mute.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
});
window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyM') {
    const muted = sounds.toggleMute();
    hud.mute.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
  }
  if (event.code === 'Enter' && state !== 'playing') {
    sounds.unlock();
    startRun();
  }
});

// --- Screenshot hooks: ?shot=start|play|end&seed=N renders one frozen frame.
function autopilot() {
  // Jump when an obstacle is close and the turkey is on the ground; hold
  // duck while a hanging obstacle is near. Keys are reset every step so
  // the pre-simulation stays in sync with the live loop.
  input.keys.delete('ArrowDown');
  for (const obstacle of world.obstacles) {
    if (!obstacle.duck && obstacle.x > turkey.x && obstacle.x - turkey.x < 300 && turkey.onGround) {
      input.jumpQueued = true;
      return;
    }
    if (obstacle.duck && obstacle.x > turkey.x && obstacle.x - turkey.x < 300) {
      input.keys.add('ArrowDown');
      return;
    }
  }
}

if (shot === 'start') {
  setState('title');
  // Stage a lively title scene: corn to grab, a fence and a hay bale ahead.
  world.corns.push(
    { x: 520, y: GROUND_Y - 46, taken: false },
    { x: 546, y: GROUND_Y - 46, taken: false },
    { x: 572, y: GROUND_Y - 46, taken: false },
  );
  world.obstacles.push(world.makeObstacle('fence', 660));
  world.obstacles.push(world.makeObstacle('hay', 830));
  draw();
  updateHud();
  window.__shotReady = true;
} else if (shot === 'play') {
  startRun();
  // Pre-simulate a run with the autopilot, stopping on a busy frame: an
  // obstacle approaching the turkey, corn nearby, all three lives intact.
  let stopped = false;
  for (let i = 0; i < 420 && !stopped; i += 1) {
    autopilot();
    step(1 / 60);
    if (state !== 'playing') break;
    const near = world.obstacles.some(
      (o) => o.x > turkey.x + 180 && o.x < turkey.x + 480,
    );
    const cornNear = world.corns.some(
      (c) => !c.taken && c.x > turkey.x + 60 && c.x < turkey.x + 500,
    );
    if (i > 120 && near && cornNear && lives === START_LIVES) stopped = true;
  }
  draw();
  updateHud();
  window.__shotReady = true;
} else if (shot === 'end') {
  startRun();
  for (let i = 0; i < 200; i += 1) {
    autopilot();
    step(1 / 60);
    if (state !== 'playing') break;
  }
  // Force the caught ending for the shot if the run survived the pre-sim.
  if (state === 'playing') {
    lives = 1;
    farmer.gap = 30;
    endRun(false);
  }
  draw();
  updateHud();
  window.__shotReady = true;
} else {
  setState('title');
  requestAnimationFrame(frame);
}
