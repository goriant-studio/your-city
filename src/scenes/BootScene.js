import Phaser from 'phaser';
import { AssetGenerator } from '../assets/AssetGenerator.js';

/**
 * BootScene — Generates all textures programmatically, then starts GameScene.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    this.loadingText = this.add.text(cx, cy - 40, 'YOUR CITY', {
      fontFamily: '"Outfit", sans-serif',
      fontSize: '48px',
      fontStyle: 'bold',
      color: '#e94560',
    }).setOrigin(0.5);

    this.subText = this.add.text(cx, cy + 20, 'Generating city assets...', {
      fontFamily: '"Outfit", sans-serif',
      fontSize: '16px',
      color: '#a0a0c0',
    }).setOrigin(0.5);
  }

  create() {
    // Generate all assets
    try {
      const generator = new AssetGenerator(this);
      generator.generateAll();
      // Assets generated successfully
    } catch (e) {
      console.error('[BootScene] Error generating assets:', e);
      this.subText.setText('ERROR: ' + e.message);
      return;
    }

    // Start game after short delay
    this.time.delayedCall(500, () => {

      this.scene.start('GameScene');
      this.scene.launch('UIScene');
    });
  }
}
