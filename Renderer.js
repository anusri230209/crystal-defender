/**
 * Handles high-DPI responsive canvas scaling and layered dark fantasy arena rendering.
 */
export class Renderer {
  constructor(canvas, logicalWidth = 1280, logicalHeight = 720) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) {
      throw new Error('Failed to acquire 2D rendering context.');
    }

    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;
    this.dpr = 1;

    this._stars = this._generateStars(90);
    this._onResize = this.resize.bind(this);
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  _generateStars(count) {
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * this.logicalWidth,
        y: Math.random() * (this.logicalHeight * 0.65),
        r: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8
      });
    }
    return stars;
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(rect.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * this.dpr));
  }

  beginFrame(shakeAmount = 0) {
    const scaleX = this.canvas.width / this.logicalWidth;
    const scaleY = this.canvas.height / this.logicalHeight;
    const sx = shakeAmount > 0 ? (Math.random() - 0.5) * shakeAmount * 2 : 0;
    const sy = shakeAmount > 0 ? (Math.random() - 0.5) * shakeAmount * 2 : 0;

    this.ctx.setTransform(scaleX, 0, 0, scaleY, sx * scaleX, sy * scaleY);
    this.ctx.clearRect(-20, -20, this.logicalWidth + 40, this.logicalHeight + 40);
  }

  renderEnvironment(time, level, mouse, crystalState = {}) {
    const ctx = this.ctx;
    const w = this.logicalWidth;
    const h = this.logicalHeight;
    const cx = w * 0.5;
    const cy = h * 0.54;

    // 1. Atmospheric sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, level.skyTop);
    skyGrad.addColorStop(0.55, level.skyMid);
    skyGrad.addColorStop(1, level.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Twinkling stars
    for (const s of this._stars) {
      const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
      ctx.fillStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Distant mountain silhouettes
    this._drawMountainLayer(ctx, w, h, 0.72, '#0b0a22', 0.85, 110, 0.0045, 0.0);
    this._drawMountainLayer(ctx, w, h, 0.80, '#07091c', 0.95, 75, 0.0068, 1.7);

    // 4. Fantasy Stone Arena
    this._drawStoneArena(ctx, w, h, cx, cy);

    // 5. Enemy Entry Portals
    for (const portal of level.portals) {
      this._drawPortal(ctx, portal.x, portal.y, time);
    }

    // 6. Static Stone Obstacles
    for (const obs of level.obstacles) {
      this._drawObstacle(ctx, obs.x, obs.y, obs.radius);
    }

    // 7. Dynamic Moving Hazards (Level 2)
    for (const haz of level.hazards) {
      const hx = haz.cx + Math.cos(haz.angle) * haz.orbitRadius;
      const hy = haz.cy + Math.sin(haz.angle) * (haz.orbitRadius * 0.52);
      this._drawHazard(ctx, hx, hy, haz.radius, time);
    }

    // 8. Arcane Rune Rings & Central Nexus Crystal
    this._drawArcaneRings(ctx, cx, cy, time, level.crystalColor);
    this._drawNexusCrystal(ctx, cx, cy, time, level.crystalColor, crystalState);

    // 9. Interactive mouse aura
    if (mouse && mouse.inside) {
      const aura = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 56);
      aura.addColorStop(0, 'rgba(0, 229, 255, 0.16)');
      aura.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 56, 0, Math.PI * 2);
      ctx.fill();
    }

    // 10. Vignette
    const vignette = ctx.createRadialGradient(cx, h * 0.5, w * 0.28, cx, h * 0.5, w * 0.74);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(2, 4, 14, 0.55)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  }

  _drawStoneArena(ctx, w, h, cx, cy) {
    const groundY = h * 0.78;
    const groundGrad = ctx.createLinearGradient(0, groundY, 0, h);
    groundGrad.addColorStop(0, '#0c122e');
    groundGrad.addColorStop(1, '#040612');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, groundY, w, h - groundY);

    ctx.save();
    ctx.translate(cx, cy + 78);
    ctx.scale(1, 0.36);

    const arenaGrad = ctx.createRadialGradient(0, 0, 40, 0, 0, 440);
    arenaGrad.addColorStop(0, '#172047');
    arenaGrad.addColorStop(0.75, '#0e1430');
    arenaGrad.addColorStop(1, '#070a1c');
    ctx.fillStyle = arenaGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 440, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  _drawPortal(ctx, x, y, time) {
    ctx.save();
    const pulse = 1 + Math.sin(time * 4) * 0.12;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, 36 * pulse);
    grad.addColorStop(0, '#f43f5e');
    grad.addColorStop(0.45, 'rgba(168, 85, 247, 0.65)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 36 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawObstacle(ctx, x, y, radius) {
    ctx.save();
    const grad = ctx.createRadialGradient(x - 6, y - 6, 4, x, y, radius);
    grad.addColorStop(0, '#334155');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  _drawHazard(ctx, x, y, radius, time) {
    ctx.save();
    const glow = ctx.createRadialGradient(x, y, 2, x, y, radius * 2.1);
    glow.addColorStop(0, '#fb7185');
    glow.addColorStop(0.5, 'rgba(244, 63, 94, 0.45)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius * 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius * (0.85 + Math.sin(time * 6) * 0.1), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawMountainLayer(ctx, w, h, baseRatio, color, alpha, amp, freq, offset) {
    const baseY = h * baseRatio;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 24) {
      const y =
        baseY -
        Math.abs(Math.sin(x * freq + offset)) * amp -
        Math.sin(x * freq * 2.1 + offset) * (amp * 0.3);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  _drawArcaneRings(ctx, cx, cy, time, accentColor) {
    ctx.save();
    ctx.translate(cx, cy + 78);
    ctx.scale(1, 0.34);

    ctx.save();
    ctx.rotate(time * 0.22);
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([16, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 145, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(-time * 0.38);
    ctx.strokeStyle = accentColor;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, 98, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  _drawNexusCrystal(ctx, cx, cy, time, accentColor, crystalState) {
    const { damageFlash = 0, barrierActive = false, healthRatio = 1 } = crystalState;
    if (healthRatio <= 0) return;

    const floatY = cy + Math.sin(time * 1.8) * 8;

    // Ambient glow
    const glow = ctx.createRadialGradient(cx, floatY, 8, cx, floatY, 150);
    glow.addColorStop(0, damageFlash > 0 ? 'rgba(244, 63, 94, 0.55)' : 'rgba(0, 229, 255, 0.36)');
    glow.addColorStop(0.5, 'rgba(59, 130, 246, 0.14)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, floatY, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, floatY);

    ctx.fillStyle = damageFlash > 0 ? '#fda4af' : '#0ea5e9';
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.lineTo(-34, -8);
    ctx.lineTo(0, 62);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = damageFlash > 0 ? '#f43f5e' : accentColor;
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.lineTo(34, -8);
    ctx.lineTo(0, 62);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(14, -10);
    ctx.lineTo(0, 32);
    ctx.lineTo(-10, -10);
    ctx.closePath();
    ctx.fill();

    // Magic Barrier dome
    if (barrierActive) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.beginPath();
      ctx.arc(0, 0, 82 + Math.sin(time * 6) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  destroy() {
    window.removeEventListener('resize', this._onResize);
  }
}
