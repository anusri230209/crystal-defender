/**
 * Manages defensive spells: Energy Bolt, Magic Barrier, and Arcane Blast.
 */
export class SpellSystem {
  constructor(particles, sound) {
    this.particles = particles;
    this.sound = sound;

    this.spells = [
      { id: 'bolt', name: 'Energy Bolt', manaCost: 12, cooldown: 0.32, timer: 0 },
      { id: 'barrier', name: 'Magic Barrier', manaCost: 30, cooldown: 8.0, timer: 0 },
      { id: 'blast', name: 'Arcane Blast', manaCost: 38, cooldown: 5.5, timer: 0 }
    ];

    this.activeSpellIndex = 0;
    this.projectiles = [];
    this.blasts = [];
    this.barrierTimer = 0;
    this.barrierDuration = 5.0;
  }

  reset() {
    this.projectiles.length = 0;
    this.blasts.length = 0;
    this.barrierTimer = 0;
    for (const s of this.spells) {
      s.timer = 0;
    }
  }

  selectSpell(index) {
    if (index >= 0 && index < this.spells.length) {
      this.activeSpellIndex = index;
    }
  }

  isBarrierActive() {
    return this.barrierTimer > 0;
  }

  castActiveSpell(originX, originY, targetX, targetY, mana, onConsumeMana, onScreenShake) {
    const spell = this.spells[this.activeSpellIndex];
    if (!spell || spell.timer > 0 || mana < spell.manaCost) {
      return false;
    }

    onConsumeMana(spell.manaCost);
    spell.timer = spell.cooldown;

    if (spell.id === 'bolt') {
      const dx = targetX - originX;
      const dy = targetY - originY;
      const dist = Math.hypot(dx, dy) || 1;
      const speed = 640;
      this.projectiles.push({
        x: originX,
        y: originY,
        vx: (dx / dist) * speed,
        vy: (dy / dist) * speed,
        radius: 7,
        damage: 28,
        life: 2.2
      });
      this.sound.playBolt();
      this.particles.spawnBurst(originX, originY, 6, '#00e5ff');
    } else if (spell.id === 'barrier') {
      this.barrierTimer = this.barrierDuration;
      this.sound.playBarrier();
      this.particles.spawnBurst(originX, originY, 18, '#38bdf8');
    } else if (spell.id === 'blast') {
      this.blasts.push({
        x: targetX,
        y: targetY,
        radius: 14,
        maxRadius: 135,
        damage: 65,
        alpha: 1,
        hitEnemies: new Set()
      });
      this.sound.playBlast();
      this.particles.spawnBurst(targetX, targetY, 24, '#8b5cf6');
      if (onScreenShake) onScreenShake(7);
    }

    return true;
  }

  update(dt, obstacles) {
    for (const s of this.spells) {
      if (s.timer > 0) {
        s.timer = Math.max(0, s.timer - dt);
      }
    }

    if (this.barrierTimer > 0) {
      this.barrierTimer = Math.max(0, this.barrierTimer - dt);
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      if (Math.random() < 0.65) {
        this.particles.spawnBurst(p.x, p.y, 1, '#00e5ff');
      }

      let hitObstacle = false;
      for (const obs of obstacles) {
        if (Math.hypot(p.x - obs.x, p.y - obs.y) < p.radius + obs.radius) {
          hitObstacle = true;
          this.particles.spawnBurst(p.x, p.y, 6, '#60a5fa');
          break;
        }
      }

      if (p.life <= 0 || hitObstacle) {
        this.projectiles.splice(i, 1);
      }
    }

    for (let i = this.blasts.length - 1; i >= 0; i--) {
      const b = this.blasts[i];
      b.radius += 360 * dt;
      b.alpha = Math.max(0, 1 - b.radius / b.maxRadius);
      if (b.radius >= b.maxRadius) {
        this.blasts.splice(i, 1);
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const p of this.projectiles) {
      const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.radius * 2.4);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, '#00e5ff');
      grad.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const b of this.blasts) {
      ctx.globalAlpha = b.alpha;
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(139, 92, 246, 0.16)';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
