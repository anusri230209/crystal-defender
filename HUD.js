import { GameStates } from './GameState.js';

/**
 * Manages DOM-based HUD elements, spell slots, sound toggles, and menu screens.
 */
export class HUD {
  constructor(callbacks) {
    this.callbacks = callbacks;

    this.hudOverlay = document.getElementById('hud-overlay');
    this.menuOverlay = document.getElementById('menu-overlay');
    this.levelNameEl = document.getElementById('hud-level-name');
    this.scoreEl = document.getElementById('hud-score');
    this.timerEl = document.getElementById('hud-timer');
    this.healthTextEl = document.getElementById('hud-health-text');
    this.healthFillEl = document.getElementById('hud-health-fill');
    this.manaTextEl = document.getElementById('hud-mana-text');
    this.manaFillEl = document.getElementById('hud-mana-fill');
    this.levelGridEl = document.getElementById('level-grid');
    this.menuSoundLabelEl = document.getElementById('menu-sound-label');
    this.hudSoundBtnEl = document.getElementById('btn-hud-sound');
    this.tutorialHintEl = document.getElementById('hud-tutorial-hint');
    this.spellSlots = Array.from(document.querySelectorAll('.spell-slot'));
    this.spellCdEls = Array.from(document.querySelectorAll('.spell-cd'));

    this.screens = {
      [GameStates.MAIN_MENU]: document.getElementById('screen-main-menu'),
      [GameStates.LEVEL_SELECT]: document.getElementById('screen-level-select'),
      [GameStates.PAUSED]: document.getElementById('screen-pause'),
      [GameStates.LEVEL_COMPLETE]: document.getElementById('screen-level-complete'),
      [GameStates.GAME_OVER]: document.getElementById('screen-game-over')
    };

    this._boundHandlers = [];
    this._bindButtons();
  }

  _bindClick(id, handler) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', handler);
    this._boundHandlers.push({ el, handler });
  }

  _bindButtons() {
    this._bindClick('btn-play', () => this.callbacks.onPlay());
    this._bindClick('btn-level-select', () => this.callbacks.onOpenLevelSelect());
    this._bindClick('btn-back-main', () => this.callbacks.onMainMenu());
    this._bindClick('btn-sound', () => this.callbacks.onToggleSound());
    this._bindClick('btn-hud-sound', () => this.callbacks.onToggleSound());
    this._bindClick('btn-pause', () => this.callbacks.onTogglePause());
    this._bindClick('btn-resume', () => this.callbacks.onTogglePause());
    this._bindClick('btn-restart', () => this.callbacks.onPlay());
    this._bindClick('btn-pause-menu', () => this.callbacks.onMainMenu());
    this._bindClick('btn-next-level', () => this.callbacks.onNextLevel());
    this._bindClick('btn-complete-menu', () => this.callbacks.onMainMenu());
    this._bindClick('btn-retry', () => this.callbacks.onPlay());
    this._bindClick('btn-gameover-menu', () => this.callbacks.onMainMenu());

    this.spellSlots.forEach((slot) => {
      const handler = () => {
        const index = Number(slot.dataset.spell);
        this.callbacks.onSelectSpell(index);
      };
      slot.addEventListener('click', handler);
      this._boundHandlers.push({ el: slot, handler });
    });
  }

  populateLevels(levels) {
    if (!this.levelGridEl) return;
    this.levelGridEl.innerHTML = '';

    levels.forEach((level, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `level-card${level.unlocked ? '' : ' locked'}`;
      card.disabled = !level.unlocked;
      card.innerHTML = `
        <div class="level-card-header">
          <span class="level-card-index">LEVEL ${level.number}</span>
          <span class="level-badge">${level.unlocked ? 'AVAILABLE' : 'LOCKED'}</span>
        </div>
        <div class="level-card-name">${level.name}</div>
        <div class="level-card-desc">${level.description}</div>
      `;
      if (level.unlocked) {
        card.addEventListener('click', () => this.callbacks.onSelectLevel(index));
      }
      this.levelGridEl.appendChild(card);
    });
  }

  updateState(state, level) {
    if (level && this.levelNameEl) {
      this.levelNameEl.textContent = `${level.number} • ${level.name}`;
    }
    if (level && this.tutorialHintEl) {
      this.tutorialHintEl.textContent = level.tutorialHint || '';
    }

    const showHud = state === GameStates.PLAYING || state === GameStates.PAUSED;
    this.hudOverlay.classList.toggle('hidden', !showHud);
    this.hudOverlay.setAttribute('aria-hidden', String(!showHud));

    const showMenu = state !== GameStates.PLAYING;
    this.menuOverlay.classList.toggle('hidden', !showMenu);

    Object.entries(this.screens).forEach(([screenState, el]) => {
      if (el) {
        el.classList.toggle('active', screenState === state);
      }
    });
  }

  updateSoundState(enabled) {
    if (this.menuSoundLabelEl) {
      this.menuSoundLabelEl.textContent = `Sound: ${enabled ? 'ON' : 'OFF'}`;
    }
    if (this.hudSoundBtnEl) {
      const icon = this.hudSoundBtnEl.querySelector('.btn-icon');
      if (icon) {
        icon.textContent = enabled ? '🔊' : '🔇';
      }
    }
  }

  updateGameplayStats({ health, maxHealth, mana, maxMana, score, timerSeconds, activeSpell }) {
    const healthPct = Math.max(0, Math.min(100, (health / maxHealth) * 100));
    const manaPct = Math.max(0, Math.min(100, (mana / maxMana) * 100));

    if (this.healthTextEl) this.healthTextEl.textContent = `${health} / ${maxHealth}`;
    if (this.healthFillEl) this.healthFillEl.style.width = `${healthPct}%`;
    if (this.manaTextEl) this.manaTextEl.textContent = `${mana} / ${maxMana}`;
    if (this.manaFillEl) this.manaFillEl.style.width = `${manaPct}%`;
    if (this.scoreEl) this.scoreEl.textContent = String(score);

    if (this.timerEl) {
      const mins = Math.floor(timerSeconds / 60);
      const secs = Math.floor(timerSeconds % 60);
      this.timerEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    this.spellSlots.forEach((slot) => {
      slot.classList.toggle('active', Number(slot.dataset.spell) === activeSpell);
    });
  }

  updateSpellCooldowns(spells) {
    spells.forEach((spell, idx) => {
      const cdEl = this.spellCdEls[idx];
      const slot = this.spellSlots[idx];
      if (!cdEl || !slot) return;
      if (spell.timer > 0) {
        cdEl.textContent = `${spell.timer.toFixed(1)}s`;
        slot.classList.add('on-cooldown');
      } else {
        cdEl.textContent = '';
        slot.classList.remove('on-cooldown');
      }
    });
  }

  destroy() {
    for (const { el, handler } of this._boundHandlers) {
      el.removeEventListener('click', handler);
    }
    this._boundHandlers = [];
  }
}
