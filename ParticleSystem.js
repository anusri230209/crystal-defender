/**
 * Manages ambient arcane motes and interactive burst particles.
 */
export class ParticleSystem {
  constructor(logicalWidth, logicalHeight) {
    this.width = logicalWidth;
    this.height = logicalHeight;
    this.particles = [];
    this.maxAmbient = 65;
    this.initAmbient();
  }

  initAmbient() {
    this.particles.length = 0;
    for (let i = 0; i < this.maxAmbient; i++) {
      this.particles.push(this._createAmbientParticle(true));
    }
  }

  _createAmbientParticle(randomY = false) {
    const colors = ['#00e5ff', '#38bdf8', '#818cf8', '#a78bfa'];
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : this.height + 10,
      vx: (Math.random() - 0.5) * 14,
      vy: -12 - Math.random() * 22,
      radius: 1 + Math.random() * 2.2,
      alpha: 0.25 + Math.random() * 0.55,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: Infinity,
      maxLife: Infinity,
      isAmbient: true
    };
  }

  spawnBurst(x, y, count = 10, color = '#00e5ff') {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 28 + Math.random() * 72;
      const life = 0.45 + Math.random() * 0.45;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.5 + Math.random() * 2.2,
        alpha: 0.9,
        color,
        life,
        maxLife: life,
        isAmbient: false
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.isAmbient) {
        if (p.y < -12 || p.x < -12 || p.x > this.width + 12) {
          this.particles[i] = this._createAmbientParticle(false);
        }
      } else {
        p.life -= dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.alpha = Math.max(0, (p.life / p.maxLife) * 0.9);
        if (p.life <= 0) {
          this.particles.splice(i, 1);
        }
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
