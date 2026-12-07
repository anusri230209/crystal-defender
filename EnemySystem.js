/**
 * Manages enemy spawning, movement, collisions, and death effects.
 */
export class EnemySystem {
  constructor(particles, sound) {
    this.particles = particles;
    this.sound = sound;
    this.enemies = [];
    this.spawnTimer = 1.2;
  }

  reset() {
    this.enemies.length = 0;
    this.spawnTimer = 1.0;
  }

  spawnEnemy(portal, type, speedMultiplier = 1) {
    const isGuardian = type === 'guardian';
    this.enemies.push({
      type,
      x: portal.x,
      y: portal.y,
      radius: isGuardian ? 20 : 14,
      hp: isGuardian ? 105 : 40,
      maxHp: isGuardian ? 105 : 40,
      speed: (isGuardian ? 48 : 78) * speedMultiplier,
      damage: isGuardian ? 20 : 10,
      scoreValue: isGuardian ? 35 : 15,
      flashTimer: 0,
      phase: Math.random() * Math.PI * 2,
      color: isGuardian ? '#f43f5e' : '#a855f7'
    });
  }

  update(dt, level, crystalPos, crystalRadius, spellSystem, onCrystalHit, onEnemyKilled) {
    // Spawn waves
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && level.portals.length > 0) {
      const portalsToSpawn = level.simultaneousPortals || 1;
      for (let i = 0; i < portalsToSpawn; i++) {
        const portal = level.portals[Math.floor(Math.random() * level.portals.length)];
        const type = Math.random() < (level.guardianChance || 0.25) ? 'guardian' : 'shadow';
        this.spawnEnemy(portal, type, level.enemySpeedMultiplier || 1);
      }
      this.spawnTimer = level.spawnInterval || 2.4;
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.phase += dt * 5;
      if (e.flashTimer > 0) e.flashTimer = Math.max(0, e.flashTimer - dt);

      // Move toward crystal
      const dx = crystalPos.x - e.x;
      const dy = crystalPos.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      let vx = (dx / dist) * e.speed;
      let vy = (dy / dist) * e.speed;

      // Simple obstacle avoidance
      for (const obs of level.obstacles) {
        const ox = e.x - obs.x;
        const oy = e.y - obs.y;
        const odist = Math.hypot(ox, oy) || 1;
        const minDist = e.radius + obs.radius + 6;
        if (odist < minDist) {
          vx += (ox / odist) * e.speed * 1.4;
          vy += (oy / odist) * e.speed * 1.4;
        }
      }

      e.x += vx * dt;
      e.y += vy * dt;

      // Check projectile collisions
      for (let j = spellSystem.projectiles.length - 1; j >= 0; j--) {
        const p = spellSystem.projectiles[j];
        if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius) {
          e.hp -= p.damage;
          e.flashTimer = 0.12;
          this.sound.playHit();
          this.particles.spawnBurst(p.x, p.y, 8, '#00e5ff');
          spellSystem.projectiles.splice(j, 1);
        }
      }

      // Check Arcane Blast AoE collisions
      for (const b of spellSystem.blasts) {
        if (!b.hitEnemies.has(e) && Math.hypot(e.x - b.x, e.y - b.y) < b.radius + e.radius) {
          b.hitEnemies.add(e);
          e.hp -= b.damage;
          e.flashTimer = 0.15;
          this.sound.playHit();
        }
      }

      // Check death
      if (e.hp <= 0) {
        this.particles.spawnBurst(e.x, e.y, 16, e.color);
        onEnemyKilled(e.scoreValue);
        this.enemies.splice(i, 1);
        continue;
      }

      // Check crystal / barrier collision
      const barrierRadius = spellSystem.isBarrierActive() ? crystalRadius + 36 : crystalRadius;
      if (Math.hypot(e.x - crystalPos.x, e.y - crystalPos.y) < e.radius + barrierRadius) {
        if (spellSystem.isBarrierActive()) {
          this.particles.spawnBurst(e.x, e.y, 14, '#38bdf8');
          this.sound.playHit();
          onEnemyKilled(e.scoreValue);
        } else {
          this.particles.spawnBurst(e.x, e.y, 14, '#f43f5e');
          onCrystalHit(e.damage);
        }
        this.enemies.splice(i, 1);
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const e of this.enemies) {
      const pulseR = e.radius * (1 + Math.sin(e.phase) * 0.08);
      // Glow
      const glow = ctx.createRadialGradient(e.x, e.y, 2, e.x, e.y, pulseR * 1.9);
      glow.addColorStop(0, e.flashTimer > 0 ? '#ffffff' : e.color);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(e.x, e.y, pulseR * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Core body
      ctx.fillStyle = e.flashTimer > 0 ? '#ffffff' : e.color;
      ctx.beginPath();
      ctx.arc(e.x, e.y, pulseR, 0, Math.PI * 2);
      ctx.fill();

      // HP bar above enemy
      const barW = e.radius * 2.2;
      const hpPct = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(e.x - barW * 0.5, e.y - e.radius - 10, barW, 4);
      ctx.fillStyle = e.type === 'guardian' ? '#fb7185' : '#c084fc';
      ctx.fillRect(e.x - barW * 0.5, e.y - e.radius - 10, barW * hpPct, 4);
    }
    ctx.restore();
  }
}
