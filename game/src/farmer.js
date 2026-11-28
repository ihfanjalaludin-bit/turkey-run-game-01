// Gobble Dash — the farmer: he trails the turkey and closes in whenever
// it stumbles. His screen position is the turkey's x minus the gap, so
// the player can always see how close dinner-time is.
import { GROUND_Y, PLAYER_X } from './config.js';

export class Farmer {
  constructor() {
    this.gap = 250;
    this.runCycle = 0;
  }

  get x() {
    return PLAYER_X - this.gap - 46;
  }

  update(dtSeconds, stumbled) {
    this.runCycle += dtSeconds * 10;
    if (!stumbled) this.gap += 0.35;
    if (this.gap > 320) this.gap = 320;
  }

  closeIn(amount) {
    this.gap = Math.max(0, this.gap - amount);
  }

  get caught() {
    return this.gap <= 26;
  }

  draw(ctx) {
    const x = this.x;
    if (x < -70) return; // Off-screen left: still chasing, just unseen.
    const bob = Math.abs(Math.sin(this.runCycle)) * 3;
    const top = GROUND_Y - 86 - bob;
    // Legs.
    ctx.strokeStyle = '#3a4a6b';
    ctx.lineWidth = 6;
    const swing = Math.sin(this.runCycle) * 9;
    ctx.beginPath();
    ctx.moveTo(x + 18, top + 58);
    ctx.lineTo(x + 18 + swing, GROUND_Y);
    ctx.moveTo(x + 32, top + 58);
    ctx.lineTo(x + 32 - swing, GROUND_Y);
    ctx.stroke();
    // Overalls.
    ctx.fillStyle = '#3a4a6b';
    ctx.fillRect(x + 10, top + 34, 30, 28);
    // Shirt.
    ctx.fillStyle = '#b8452c';
    ctx.fillRect(x + 8, top + 20, 34, 18);
    // Reaching arms.
    ctx.strokeStyle = '#b8452c';
    ctx.lineWidth = 6;
    const reach = Math.sin(this.runCycle) * 4;
    ctx.beginPath();
    ctx.moveTo(x + 38, top + 26);
    ctx.lineTo(x + 56, top + 18 + reach);
    ctx.moveTo(x + 38, top + 32);
    ctx.lineTo(x + 54, top + 34 - reach);
    ctx.stroke();
    // Head.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(x + 25, top + 10, 11, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.ellipse(x + 25, top + 2, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 15, top - 10, 20, 10);
    // Angry eyes.
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(x + 29, top + 8, 1.8, 0, Math.PI * 2);
    ctx.arc(x + 35, top + 8, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // Moustache.
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 28, top + 15);
    ctx.lineTo(x + 38, top + 15);
    ctx.stroke();
  }
}
