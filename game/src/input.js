// Gobble Dash — keyboard and mouse input. The game reads this one object:
// held keys, one-shot jump presses, and canvas clicks (a click jumps too).
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.jumpQueued = false;
    this.clickQueued = false;
    this.mouse = { x: 0, y: 0 };
    this.enabled = true;

    window.addEventListener('keydown', (event) => {
      if (!this.enabled) return;
      if (['ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
        event.preventDefault();
      }
      if (event.repeat) return;
      this.keys.add(event.code);
      if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
        this.jumpQueued = true;
      }
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.code);
    });
    window.addEventListener('blur', () => this.keys.clear());

    canvas.addEventListener('pointerdown', (event) => {
      if (!this.enabled) return;
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
      this.mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
      this.clickQueued = true;
      this.jumpQueued = true;
    });
  }

  down(code) {
    return this.keys.has(code);
  }

  get ducking() {
    return this.down('ArrowDown') || this.down('KeyS');
  }

  get dashing() {
    return this.down('ShiftLeft') || this.down('ShiftRight') || this.down('KeyX');
  }

  takeJump() {
    const jump = this.jumpQueued;
    this.jumpQueued = false;
    return jump;
  }

  takeClick() {
    const click = this.clickQueued;
    this.clickQueued = false;
    return click;
  }

  reset() {
    this.keys.clear();
    this.jumpQueued = false;
    this.clickQueued = false;
  }
}
