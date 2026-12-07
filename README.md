# Crystal Defender (G0443)

A 2D dark-fantasy tower/crystal defense game built with HTML5 Canvas, CSS3, and Vanilla ES6 JavaScript. Defend the primordial Nexus Crystal against encroaching void creatures across two escalating realms.

## Features

- **Dark Fantasy Visuals**: Layered midnight-blue and deep-purple atmospheric backgrounds, twinkling stars, mountain silhouettes, stone arena, rotating arcane rune rings, and glowing particle effects.
- **Three Defensive Spells**:
  - **Energy Bolt (`1`)**: Mouse-targeted projectile that damages enemies on impact.
  - **Magic Barrier (`2`)**: Temporary protective dome around the crystal that blocks attacks and destroys enemies on contact.
  - **Arcane Blast (`3`)**: Area-of-effect shockwave at the cursor with heavy AoE damage and screen shake.
- **Two Playable Levels**:
  - **Level 01 — The Awakening**: Tutorial experience with static stone obstacles and single-portal waves.
  - **Level 02 — The Crystal Siege**: Unlocks upon completing Level 01; features dual simultaneous portals, faster enemies, and orbiting void hazards that intercept projectiles.
- **Complete Game Flow**: Main Menu, Level Selection, Gameplay HUD (Health, Mana, Score, Timer, Spell Cooldowns), Pause/Resume, Restart, Level Complete, Game Over, and procedural Web Audio sound effects with mute toggle.

## Controls

- **Left Click**: Cast the currently selected spell toward the mouse cursor.
- **`1` / `2` / `3`** (or click spell slots): Select Energy Bolt, Magic Barrier, or Arcane Blast.
- **`Esc` / `P`** (or Pause button): Pause / Resume the game.

## Technologies Used

- **HTML5** & **HTML5 Canvas** (2D Context, `devicePixelRatio` high-DPI scaling)
- **CSS3** (Glassmorphic fantasy UI, responsive layout)
- **Vanilla JavaScript (ES6 Modules)** (`requestAnimationFrame`, delta-time loop, Web Audio API)

## Project Structure

```text
crystal-defender/
├── index.html
├── README.md
├── css/
│   ├── style.css
│   ├── menu.css
│   └── hud.css
├── js/
│   ├── main.js
│   ├── Game.js
│   ├── GameState.js
│   ├── Renderer.js
│   ├── InputManager.js
│   ├── ParticleSystem.js
│   ├── LevelManager.js
│   ├── SpellSystem.js
│   ├── EnemySystem.js
│   ├── SoundManager.js
│   └── HUD.js
└── assets/
    ├── images/
    ├── sprites/
    ├── audio/
    └── fonts/
```

## How to Run Locally

Because the project uses ES6 modules, serve it over a local HTTP server:

```bash
python -m http.server 8043
```

Then open `http://localhost:8043` in your web browser.
