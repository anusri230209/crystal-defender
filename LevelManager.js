/**
 * Manages level metadata, portals, obstacles, hazards, and unlock progression.
 */
export class LevelManager {
  constructor() {
    this.levels = [
      {
        id: 'the-awakening',
        number: '01',
        name: 'The Awakening',
        description: 'Tutorial experience • Static obstacles',
        tutorialHint: 'Click to cast Energy Bolt • Press 2 for Magic Barrier • Press 3 for Arcane Blast',
        unlocked: true,
        durationSeconds: 60,
        spawnInterval: 2.3,
        simultaneousPortals: 1,
        guardianChance: 0.2,
        enemySpeedMultiplier: 1.0,
        skyTop: '#050816',
        skyMid: '#130b2e',
        skyBottom: '#1c1147',
        crystalColor: '#00e5ff',
        portals: [
          { x: 110, y: 210 },
          { x: 1170, y: 210 }
        ],
        obstacles: [
          { x: 430, y: 310, radius: 28 },
          { x: 850, y: 310, radius: 28 },
          { x: 480, y: 520, radius: 24 },
          { x: 800, y: 520, radius: 24 }
        ],
        hazards: []
      },
      {
        id: 'the-crystal-siege',
        number: '02',
        name: 'The Crystal Siege',
        description: 'Dual enemy targets • Dynamic environmental hazards',
        tutorialHint: 'Defend against dual portals & avoid casting Energy Bolts into Void Hazards!',
        unlocked: false,
        durationSeconds: 75,
        spawnInterval: 1.9,
        simultaneousPortals: 2,
        guardianChance: 0.35,
        enemySpeedMultiplier: 1.25,
        skyTop: '#040612',
        skyMid: '#160a2c',
        skyBottom: '#241046',
        crystalColor: '#38bdf8',
        portals: [
          { x: 95, y: 180 },
          { x: 1185, y: 180 },
          { x: 110, y: 570 },
          { x: 1170, y: 570 }
        ],
        obstacles: [
          { x: 410, y: 280, radius: 26 },
          { x: 870, y: 280, radius: 26 }
        ],
        hazards: [
          { cx: 640, cy: 388, orbitRadius: 210, angle: 0, speed: 1.1, radius: 18 },
          { cx: 640, cy: 388, orbitRadius: 210, angle: Math.PI, speed: 1.1, radius: 18 }
        ]
      }
    ];
    this.currentIndex = 0;
  }

  getAllLevels() {
    return this.levels;
  }

  getCurrentLevel() {
    return this.levels[this.currentIndex];
  }

  isLevelUnlocked(index) {
    return Boolean(this.levels[index] && this.levels[index].unlocked);
  }

  selectLevel(index) {
    if (!this.isLevelUnlocked(index)) {
      return false;
    }
    this.currentIndex = index;
    return true;
  }

  unlockLevel(index) {
    if (this.levels[index]) {
      this.levels[index].unlocked = true;
    }
  }

  completeCurrentLevel() {
    const nextIndex = this.currentIndex + 1;
    if (nextIndex < this.levels.length) {
      this.unlockLevel(nextIndex);
    }
  }

  nextLevel() {
    const nextIndex = this.currentIndex + 1;
    if (nextIndex < this.levels.length && this.isLevelUnlocked(nextIndex)) {
      this.currentIndex = nextIndex;
    }
    return this.getCurrentLevel();
  }
}
