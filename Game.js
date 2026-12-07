import { GameStates, GameStateManager } from './GameState.js';
import { Renderer } from './Renderer.js';
import { InputManager } from './InputManager.js';
import { ParticleSystem } from './ParticleSystem.js';
import { LevelManager } from './LevelManager.js';
import { HUD } from './HUD.js';
import { SoundManager } from './SoundManager.js';
import { SpellSystem } from './SpellSystem.js';
import { EnemySystem } from './EnemySystem.js';

/**
 * Core game engine orchestrating the animation loop, state transitions, and gameplay.
 */
export class Game {
  constructor(canvas) {
    this.logicalWidth = 1280;
    this.logicalHeight = 720;
    this.crystalPos = { x: this.logicalWidth * 0.5, y: this.logicalHeight * 0.54 };
    this.crystalRadius = 46;

    this.stateManager = new GameStateManager(GameStates.MAIN_MENU);
    this.renderer = new Renderer(canvas, this.logicalWidth, this.logicalHeight);
    this.input = new InputManager(canvas, this.logicalWidth, this.logicalHeight);
    this.particles = new ParticleSystem(this.logicalWidth, this.logicalHeight);
    this.levelManager = new LevelManager();
    this.sound = new SoundManager();
    this.spells = new SpellSystem(this.particles, this.sound);
    this.enemies = new EnemySystem(this.particles, this.sound);

    this.soundEnabled = true;
    this.screenShake = 0;
    this.crystalFlash = 0;

    this.hudStats = {
      health: 100,
      maxHealth: 100,
      mana: 100,
      maxMana: 100,
      score: 0,
      timerSeconds: 60,
      activeSpell: 0
    };

    this.hud = new HUD({
      onPlay: () => this.startPlaying(),
      onOpenLevelSelect: () => {
        this.hud.populateLevels(this.levelManager.getAllLevels());
        this.stateManager.transitionTo(GameStates.LEVEL_SELECT);
      },
      onSelectLevel: (index) => {
        if (this.levelManager.selectLevel(index)) {
          this.startPlaying();
        }
      },
      onTogglePause: () => this.togglePause(),
      onToggleSound: () => this.toggleSound(),
      onSelectSpell: (index) => this.selectSpell(index),
      onNextLevel: () => {
        this.levelManager.nextLevel();
        this.startPlaying();
      },
      onMainMenu: () => this.stateManager.transitionTo(GameStates.MAIN_MENU)
    });

    this.hud.populateLevels(this.levelManager.getAllLevels());
    this.hud.updateSoundState(this.soundEnabled);
    this.hud.updateGameplayStats(this.hudStats);

    this._unsubscribeState = this.stateManager.subscribe((nextState) => {
      if (nextState === GameStates.LEVEL_COMPLETE) {
        this.levelManager.completeCurrentLevel();
        this.hud.populateLevels(this.levelManager.getAllLevels());
      }
      this.hud.updateState(nextState, this.levelManager.getCurrentLevel());
    });
    this.hud.updateState(this.stateManager.current, this.levelManager.getCurrentLevel());

    this._rafId = null;
    this._lastTimestamp = 0;
    this._elapsedTime = 0;
    this._loop = this._tick.bind(this);
  }

  start() {
    if (this._rafId !== null) return;
    this._lastTimestamp = performance.now();
    this._rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  startPlaying() {
    const level = this.levelManager.getCurrentLevel();
    this.particles.initAmbient();
    this.spells.reset();
    this.enemies.reset();

    this.hudStats.health = this.hudStats.maxHealth;
    this.hudStats.mana = this.hudStats.maxMana;
    this.hudStats.score = 0;
    this.hudStats.timerSeconds = level.durationSeconds;
    this.screenShake = 0;
    this.crystalFlash = 0;

    this.hud.updateGameplayStats(this.hudStats);
    this.hud.updateSpellCooldowns(this.spells.spells);
    this.stateManager.transitionTo(GameStates.PLAYING);
  }

  togglePause() {
    if (this.stateManager.is(GameStates.PLAYING)) {
      this.stateManager.transitionTo(GameStates.PAUSED);
    } else if (this.stateManager.is(GameStates.PAUSED)) {
      this.stateManager.transitionTo(GameStates.PLAYING);
    }
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    this.sound.setEnabled(this.soundEnabled);
    this.hud.updateSoundState(this.soundEnabled);
  }

  selectSpell(index) {
    if (index >= 0 && index <= 2) {
      this.spells.selectSpell(index);
      this.hudStats.activeSpell = index;
      this.hud.updateGameplayStats(this.hudStats);
    }
  }

  _tick(timestamp) {
    const rawDt = (timestamp - this._lastTimestamp) / 1000;
    this._lastTimestamp = timestamp;
    const dt = Math.min(rawDt, 0.1);

    this.update(dt);
    this.render();
    this.input.endFrame();

    this._rafId = requestAnimationFrame(this._loop);
  }

  update(dt) {
    if (this.input.wasKeyPressed('Escape') || this.input.wasKeyPressed('KeyP')) {
      if (this.stateManager.is(GameStates.PLAYING) || this.stateManager.is(GameStates.PAUSED)) {
        this.togglePause();
      }
    }

    if (this.stateManager.is(GameStates.PAUSED)) {
      return;
    }

    this._elapsedTime += dt;
    this.particles.update(dt);

    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 18);
    }
    if (this.crystalFlash > 0) {
      this.crystalFlash = Math.max(0, this.crystalFlash - dt);
    }

    if (!this.stateManager.is(GameStates.PLAYING)) {
      return;
    }

    // Spell selection keys
    if (this.input.wasKeyPressed('Digit1')) this.selectSpell(0);
    if (this.input.wasKeyPressed('Digit2')) this.selectSpell(1);
    if (this.input.wasKeyPressed('Digit3')) this.selectSpell(2);

    // Mana regeneration
    this.hudStats.mana = Math.min(this.hudStats.maxMana, this.hudStats.mana + 13 * dt);

    // Cast active spell on mouse click
    if (this.input.mouse.justClicked) {
      this.spells.castActiveSpell(
        this.crystalPos.x,
        this.crystalPos.y,
        this.input.mouse.x,
        this.input.mouse.y,
        this.hudStats.mana,
        (cost) => {
          this.hudStats.mana = Math.max(0, this.hudStats.mana - cost);
        },
        (shake) => {
          this.screenShake = Math.max(this.screenShake, shake);
        }
      );
    }

    const level = this.levelManager.getCurrentLevel();

    // Update dynamic moving hazards (Level 2)
    for (const haz of level.hazards) {
      haz.angle += haz.speed * dt;
      const hx = haz.cx + Math.cos(haz.angle) * haz.orbitRadius;
      const hy = haz.cy + Math.sin(haz.angle) * (haz.orbitRadius * 0.52);

      // Hazards intercept Energy Bolts
      for (let i = this.spells.projectiles.length - 1; i >= 0; i--) {
        const p = this.spells.projectiles[i];
        if (Math.hypot(p.x - hx, p.y - hy) < p.radius + haz.radius) {
          this.particles.spawnBurst(p.x, p.y, 8, '#fb7185');
          this.spells.projectiles.splice(i, 1);
        }
      }
    }

    this.spells.update(dt, level.obstacles);

    this.enemies.update(
      dt,
      level,
      this.crystalPos,
      this.crystalRadius,
      this.spells,
      (damage) => {
        this.hudStats.health = Math.max(0, this.hudStats.health - damage);
        this.crystalFlash = 0.2;
        this.screenShake = 8;
        this.sound.playCrystalDamage();
      },
      (scoreGain) => {
        this.hudStats.score += scoreGain;
      }
    );

    // Countdown timer
    this.hudStats.timerSeconds = Math.max(0, this.hudStats.timerSeconds - dt);

    this.hud.updateGameplayStats({
      ...this.hudStats,
      health: Math.ceil(this.hudStats.health),
      mana: Math.floor(this.hudStats.mana)
    });
    this.hud.updateSpellCooldowns(this.spells.spells);

    // Check Game Over / Level Complete
    if (this.hudStats.health <= 0) {
      this.particles.spawnBurst(this.crystalPos.x, this.crystalPos.y, 40, '#f43f5e');
      this.sound.playGameOver();
      this.stateManager.transitionTo(GameStates.GAME_OVER);
    } else if (this.hudStats.timerSeconds <= 0) {
      this.sound.playVictory();
      this.stateManager.transitionTo(GameStates.LEVEL_COMPLETE);
    }
  }

  render() {
    const level = this.levelManager.getCurrentLevel();
    this.renderer.beginFrame(this.screenShake);
    this.renderer.renderEnvironment(this._elapsedTime, level, this.input.mouse, {
      damageFlash: this.crystalFlash,
      barrierActive: this.spells.isBarrierActive(),
      healthRatio: this.hudStats.health / this.hudStats.maxHealth
    });
    this.spells.render(this.renderer.ctx);
    this.enemies.render(this.renderer.ctx);
    this.particles.render(this.renderer.ctx);
  }

  destroy() {
    this.stop();
    if (this._unsubscribeState) {
      this._unsubscribeState();
    }
    this.input.destroy();
    this.renderer.destroy();
    this.hud.destroy();
    this.stateManager.clearListeners();
  }
}
