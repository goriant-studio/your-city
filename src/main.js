import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { GameScene } from './scenes/GameScene.js';
import { UIScene } from './scenes/UIScene.js';

/**
 * Your City — SimCity 2000-inspired web game
 * Built with Phaser 3.90.0
 */

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#0d1117',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BootScene, GameScene, UIScene],
  render: {
    pixelArt: false,
    antialias: true,
    antialiasGL: true,
  },
  input: {
    mouse: {
      preventDefaultWheel: true,
    },
  },
  // Disable physics — we use custom systems
  physics: false,
};

// Launch game
const game = new Phaser.Game(config);

// Handle window resize
window.addEventListener('resize', () => {
  game.scale.resize(window.innerWidth, window.innerHeight);
});

// Prevent context menu on right-click (used for camera pan)
document.addEventListener('contextmenu', (e) => {
  e.preventDefault();
});
