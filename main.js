import { Game } from './Game.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    console.error('Crystal Defender: #game-canvas element not found.');
    return;
  }

  try {
    const game = new Game(canvas);
    game.start();

    window.addEventListener('beforeunload', () => {
      game.destroy();
    });
  } catch (error) {
    console.error('Crystal Defender failed to initialize:', error);
  }
});
