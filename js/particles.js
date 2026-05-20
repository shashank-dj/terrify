// ═══════════════════════════════════════════
//  TERRIFY — Particle System
// ═══════════════════════════════════════════

const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let W, H, particles = [];
const PARTICLE_COUNT = 60;

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

class Particle {
  constructor() { this.reset(); }

  reset() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.size = Math.random() * 1.5 + 0.3;
    this.speedX = (Math.random() - 0.5) * 0.3;
    this.speedY = (Math.random() - 0.5) * 0.3 - 0.1;
    this.opacity = Math.random() * 0.4 + 0.1;
    this.color = Math.random() > 0.6
      ? `rgba(74, 255, 140, ${this.opacity})`
      : Math.random() > 0.5
        ? `rgba(56, 212, 232, ${this.opacity})`
        : `rgba(255, 255, 255, ${this.opacity * 0.3})`;
    this.life = 0;
    this.maxLife = Math.random() * 300 + 200;
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.life++;
    if (this.life > this.maxLife || this.y < -10 || this.x < -10 || this.x > W + 10) {
      this.reset();
      this.y = H + 10;
    }
  }

  draw() {
    const fade = this.life < 30 ? this.life / 30 : this.life > this.maxLife - 30 ? (this.maxLife - this.life) / 30 : 1;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

for (let i = 0; i < PARTICLE_COUNT; i++) {
  const p = new Particle();
  p.life = Math.random() * p.maxLife; // stagger
  particles.push(p);
}

// Occasional bright streaks
class Streak {
  constructor() { this.reset(); }

  reset() {
    this.x = Math.random() * W;
    this.y = H + 20;
    this.len = Math.random() * 40 + 20;
    this.speed = Math.random() * 2 + 1;
    this.opacity = Math.random() * 0.3 + 0.1;
    this.active = Math.random() > 0.7;
  }

  update() {
    if (!this.active) { this.active = Math.random() > 0.997; return; }
    this.y -= this.speed;
    if (this.y < -this.len) { this.reset(); }
  }

  draw() {
    if (!this.active) return;
    const grad = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.len);
    grad.addColorStop(0, `rgba(74,255,140,${this.opacity})`);
    grad.addColorStop(1, 'transparent');
    ctx.save();
    ctx.strokeStyle = grad;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x, this.y + this.len);
    ctx.stroke();
    ctx.restore();
  }
}

const streaks = Array.from({ length: 15 }, () => new Streak());

function animate() {
  ctx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });
  streaks.forEach(s => { s.update(); s.draw(); });
  requestAnimationFrame(animate);
}

animate();
