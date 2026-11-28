// Gobble Dash — all scenery and obstacle drawing: sky, parallax hills,
// the ground, and every obstacle and corn kernel the world spawns.
import { GROUND_Y, VIEW } from './config.js';

export function drawBackground(ctx, stage, distancePx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);

  // Sun.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(820, 74, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath();
  ctx.arc(820, 74, 26, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = (((i * 260 + 120 - distancePx * 0.12) % 1100) + 1100) % 1100 - 80;
    const cy = 56 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 5, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Parallax hills.
  ctx.fillStyle = stage.hills;
  for (let i = 0; i < 3; i += 1) {
    const hx = (((i * 420 - distancePx * 0.3) % 1300) + 1300) % 1300 - 180;
    ctx.beginPath();
    ctx.ellipse(hx, GROUND_Y + 6, 260, 84, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // Ground and grass strip.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 12);
  // Speed lines on the dirt.
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i += 1) {
    const lx = (((i * 190 - distancePx) % 1100) + 1100) % 1100 - 80;
    ctx.beginPath();
    ctx.moveTo(lx, GROUND_Y + 30 + (i % 3) * 16);
    ctx.lineTo(lx + 44, GROUND_Y + 30 + (i % 3) * 16);
    ctx.stroke();
  }
  void time;
}

function drawFence(ctx, o) {
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(o.x, o.y + 6, 5, o.h - 6);
  ctx.fillRect(o.x + o.w - 5, o.y + 6, 5, o.h - 6);
  ctx.fillRect(o.x, o.y + 10, o.w, 7);
  ctx.fillRect(o.x, o.y + 30, o.w, 7);
  ctx.fillStyle = '#a9713a';
  ctx.fillRect(o.x, o.y, o.w, 6);
}

function drawHay(ctx, o) {
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h - 12, o.w / 2, 20, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a13b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(o.x + o.w / 2, o.y + o.h - 12, o.w / 2 - 8, Math.PI, Math.PI * 2);
  ctx.stroke();
}

function drawCrate(ctx, o) {
  ctx.fillStyle = '#a9713a';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.strokeStyle = '#7c4a22';
  ctx.lineWidth = 3;
  ctx.strokeRect(o.x + 2, o.y + 2, o.w - 4, o.h - 4);
  ctx.beginPath();
  ctx.moveTo(o.x + 2, o.y + 2);
  ctx.lineTo(o.x + o.w - 2, o.y + o.h - 2);
  ctx.moveTo(o.x + o.w - 2, o.y + 2);
  ctx.lineTo(o.x + 2, o.y + o.h - 2);
  ctx.stroke();
}

function drawOven(ctx, o, time) {
  ctx.fillStyle = '#4a4a52';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = '#2e2e34';
  ctx.fillRect(o.x + 8, o.y + 12, o.w - 16, o.h - 22);
  // Fire glow inside the oven door.
  const flicker = 0.75 + Math.sin(time / 90) * 0.25;
  ctx.fillStyle = `rgba(242,120,40,${flicker})`;
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h - 18, 20, 12, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h - 18, 11, 7, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Chimney.
  ctx.fillStyle = '#3a3a42';
  ctx.fillRect(o.x + o.w - 22, o.y - 18, 16, 18);
}

function drawPuddle(ctx, o) {
  ctx.fillStyle = '#7fb3d9';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, GROUND_Y - 4, o.w / 2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2 - 10, GROUND_Y - 6, 14, 3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBranch(ctx, o) {
  // A low tree limb at head height, grown from a small trunk at its right
  // end: the turkey ducks under the limb to pass.
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(o.x + o.w - 8, o.y + 4, 8, GROUND_Y - o.y - 4);
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(o.x - 6, o.y + 4);
  ctx.lineTo(o.x + o.w + 6, o.y + 4);
  ctx.stroke();
  ctx.fillStyle = '#c96a2e';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(o.x + 8 + i * 15, o.y - 2, 9, 6, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLantern(ctx, o, time) {
  const sway = Math.sin(time / 500) * 4;
  ctx.strokeStyle = '#3a3a42';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(o.x + o.w / 2, 0);
  ctx.lineTo(o.x + o.w / 2 + sway, o.y);
  ctx.stroke();
  ctx.fillStyle = '#e8b04b';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2 + sway, o.y + o.h / 2, 13, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7dc7d';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2 + sway, o.y + o.h / 2, 7, 10, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawKnife(ctx, o) {
  const swing = Math.sin(o.swing) * 18;
  const pivotX = o.x + o.w / 2;
  ctx.strokeStyle = '#3a3a42';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pivotX, 0);
  ctx.lineTo(pivotX + swing, o.y + 40);
  ctx.stroke();
  ctx.save();
  ctx.translate(pivotX + swing, o.y + 40);
  ctx.rotate(Math.sin(o.swing) * 0.3);
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(10, 0);
  ctx.lineTo(14, 31);
  ctx.lineTo(-8, 31);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3618';
  ctx.fillRect(-6, -14, 20, 14);
  ctx.restore();
}

export function drawObstacle(ctx, obstacle, time) {
  switch (obstacle.type) {
    case 'fence': drawFence(ctx, obstacle); break;
    case 'hay': drawHay(ctx, obstacle); break;
    case 'crate': drawCrate(ctx, obstacle); break;
    case 'oven': drawOven(ctx, obstacle, time); break;
    case 'puddle': drawPuddle(ctx, obstacle); break;
    case 'branch': drawBranch(ctx, obstacle); break;
    case 'lantern': drawLantern(ctx, obstacle, time); break;
    case 'knife': drawKnife(ctx, obstacle); break;
    default: break;
  }
}

export function drawCorn(ctx, corn, time) {
  const bob = Math.sin(time / 300 + corn.x / 40) * 2;
  ctx.fillStyle = '#f2c14e';
  ctx.save();
  ctx.translate(corn.x, corn.y + bob);
  ctx.rotate(0.5);
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d99a26';
  ctx.beginPath();
  ctx.ellipse(0, 0, 3.5, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
