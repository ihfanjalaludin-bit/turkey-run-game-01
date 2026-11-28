// Gobble Dash — the turkey: physics (run, jump, duck, dash), the hitbox
// the world collides against, and all of its canvas drawing.
import {
  GRAVITY,
  GROUND_Y,
  JUMP_VELOCITY,
  PLAYER_X,
  TURKEY_DUCK_HEIGHT,
  TURKEY_HEIGHT,
  TURKEY_WIDTH,
} from './config.js';

export class Turkey {
  constructor() {
    this.x = PLAYER_X;
    this.y = GROUND_Y - TURKEY_HEIGHT;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.invulnerable = 0;
    this.runCycle = 0;
    this.dead = false;
  }

  get width() {
    return TURKEY_WIDTH;
  }

  get height() {
    return this.ducking ? TURKEY_DUCK_HEIGHT : TURKEY_HEIGHT;
  }

  // Forgiving hitbox: shaved a few pixels on every side.
  hitbox() {
    return {
      x: this.x + 8,
      y: this.y + 6,
      w: this.width - 16,
      h: this.height - 8,
    };
  }

  feetY() {
    return this.y + this.height;
  }

  update(input, dtSeconds) {
    if (this.dead) return;
    this.runCycle += dtSeconds * 11;
    if (this.invulnerable > 0) this.invulnerable -= 1;
    if (this.dashCooldown > 0) this.dashCooldown -= dtSeconds;
    if (this.dashTime > 0) this.dashTime -= dtSeconds;

    this.ducking = input.ducking && this.onGround;

    if (input.takeJump() && this.onGround && !this.ducking) {
      this.vy = JUMP_VELOCITY;
      this.onGround = false;
      this.jumpSound = true;
    }
    if (input.dashing && this.dashCooldown <= 0 && this.dashTime <= 0) {
      this.dashTime = 0.35;
      this.dashCooldown = 2.0;
      this.dashSound = true;
    }
    // Fast-fall: pressing down in the air slams the turkey down.
    if (!this.onGround && input.ducking) this.vy += GRAVITY * 1.6;

    this.vy += GRAVITY;
    this.y += this.vy;
    if (this.y + this.height >= GROUND_Y) {
      this.y = GROUND_Y - this.height;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }
  }

  get dashing() {
    return this.dashTime > 0;
  }

  hurt() {
    this.invulnerable = 72;
  }

  draw(ctx, time) {
    const blink = this.invulnerable > 0 && Math.floor(time / 90) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;
    const bob = this.onGround ? Math.sin(this.runCycle) * 2 : 0;
    const cx = this.x + this.width / 2;
    const top = this.y + bob;

    // Tail fan.
    ctx.save();
    ctx.translate(this.x + 12, top + 26);
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.rotate((i * 0.42) - 0.5);
      ctx.fillStyle = i % 2 === 0 ? '#8a5a2e' : '#a9713a';
      ctx.beginPath();
      ctx.ellipse(-16, -14, 7, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8b04b';
      ctx.beginPath();
      ctx.ellipse(-16, -26, 3.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Body.
    ctx.fillStyle = '#7c4a22';
    ctx.beginPath();
    ctx.ellipse(cx, top + 32, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    const flap = this.onGround ? Math.sin(this.runCycle) * 4 : -6;
    ctx.fillStyle = '#5d3618';
    ctx.beginPath();
    ctx.ellipse(cx - 4, top + 30 + flap * 0.4, 16, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.strokeStyle = '#e07840';
    ctx.lineWidth = 3;
    const legSwing = this.onGround ? Math.sin(this.runCycle) * 7 : 4;
    ctx.beginPath();
    ctx.moveTo(cx - 8, top + 48);
    ctx.lineTo(cx - 8 + legSwing, GROUND_Y);
    ctx.moveTo(cx + 8, top + 48);
    ctx.lineTo(cx + 8 - legSwing, GROUND_Y);
    ctx.stroke();
    // Neck and head.
    ctx.fillStyle = '#8a5a2e';
    ctx.beginPath();
    ctx.ellipse(cx + 20, top + 12, 7, 12, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a9713a';
    ctx.beginPath();
    ctx.arc(cx + 24, top + 2, 10, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f2a541';
    ctx.beginPath();
    ctx.moveTo(cx + 32, top - 2);
    ctx.lineTo(cx + 44, top + 2);
    ctx.lineTo(cx + 32, top + 6);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d94f2b';
    ctx.beginPath();
    ctx.ellipse(cx + 30, top + 10, 3, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(cx + 27, top - 1, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}
