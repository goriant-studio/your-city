import Phaser from 'phaser';
import {
  TOOLS, SPEED, COLORS, MAP_COLS, MAP_ROWS
} from '../config/constants.js';

/**
 * UIScene — HUD overlay scene running in parallel with GameScene.
 * Uses its own camera (fixed, no scroll) so UI stays in place.
 */
export class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene' });
  }

  create() {
    this.gameScene = this.scene.get('GameScene');

    // State cache
    this.state = {};

    // Font style presets
    this.fontMain = { fontFamily: '"Outfit", sans-serif', fontSize: '13px', color: '#f0f0f0' };
    this.fontSmall = { fontFamily: '"Outfit", sans-serif', fontSize: '11px', color: '#a0a0c0' };
    this.fontBold = { fontFamily: '"Outfit", sans-serif', fontSize: '14px', fontStyle: 'bold', color: '#ffffff' };
    this.fontTitle = { fontFamily: '"Outfit", sans-serif', fontSize: '11px', fontStyle: 'bold', color: '#e94560' };

    const w = this.cameras.main.width;
    const h = this.cameras.main.height;

    this._createTopBar(w);
    this._createToolbar(w, h);
    this._createRCIBars(w, h);
    this._createMinimap(w, h);
    this._createInfoPanel(w, h);
    this._createSpeedControls(w, h);
    this._createTooltip();

    // Event listeners
    this.events.on('stateUpdate', (data) => this._onStateUpdate(data));
    this.events.on('hoverCell', (cell) => this._onHoverCell(cell));
    this.events.on('cellSelected', (cell) => this._onCellSelected(cell));

    // Minimap refresh timer
    this.time.addEvent({
      delay: 2000,
      callback: this._updateMinimap,
      callbackScope: this,
      loop: true,
    });
  }

  // ═══════════════════════════════════════
  // TOP BAR
  // ═══════════════════════════════════════

  _createTopBar(w) {
    const bg = this.add.graphics();
    bg.fillStyle(0x0d1117, 0.92);
    bg.fillRect(0, 0, w, 40);
    bg.lineStyle(1, 0x1f2937, 1);
    bg.lineBetween(0, 40, w, 40);

    this.add.text(12, 8, '🏙️ YOUR CITY', {
      fontFamily: '"Outfit", sans-serif', fontSize: '16px', fontStyle: 'bold', color: '#e94560',
    });

    this.dateText = this.add.text(180, 12, 'Jan 2000', this.fontMain);
    this.add.text(310, 12, '👤', { fontSize: '13px' });
    this.popText = this.add.text(330, 12, '0', this.fontMain);
    this.add.text(430, 12, '💰', { fontSize: '13px' });
    this.fundsText = this.add.text(450, 12, '$20,000', { ...this.fontMain, color: '#4ade80' });
    this.incomeText = this.add.text(580, 7, '+$0/mo', { ...this.fontSmall, color: '#4ade80' });
    this.expenseText = this.add.text(580, 22, '-$0/mo', { ...this.fontSmall, color: '#f87171' });
    this.add.text(680, 12, '😊', { fontSize: '13px' });
    this.satText = this.add.text(700, 12, '50%', this.fontMain);
    this.powerText = this.add.text(780, 7, '⚡ 0/0 MW', this.fontSmall);
    this.waterText = this.add.text(780, 22, '💧 0/0', this.fontSmall);
  }

  // ═══════════════════════════════════════
  // TOOLBAR (Bottom)
  // ═══════════════════════════════════════

  _createToolbar(w, h) {
    const toolbarH = 72;
    const toolbarY = h - toolbarH;

    const bg = this.add.graphics();
    bg.fillStyle(0x0d1117, 0.95);
    bg.fillRect(0, toolbarY, w, toolbarH);
    bg.lineStyle(1, 0x1f2937, 1);
    bg.lineBetween(0, toolbarY, w, toolbarY);

    const tools = [
      { key: TOOLS.SELECT, label: '🔍', name: 'Select', cost: '' },
      { key: TOOLS.BULLDOZE, label: '🚧', name: 'Bulldoze', cost: '$1' },
      { key: 'sep1', sep: true },
      { key: TOOLS.ZONE_RESIDENTIAL, label: '🏠', name: 'Residential', cost: '$100' },
      { key: TOOLS.ZONE_COMMERCIAL, label: '🏢', name: 'Commercial', cost: '$100' },
      { key: TOOLS.ZONE_INDUSTRIAL, label: '🏭', name: 'Industrial', cost: '$100' },
      { key: 'sep2', sep: true },
      { key: TOOLS.ROAD, label: '🛣️', name: 'Road', cost: '$10' },
      { key: TOOLS.POWER_LINE, label: '⚡', name: 'Power Line', cost: '$5' },
      { key: TOOLS.WATER_PIPE, label: '💧', name: 'Water Pipe', cost: '$5' },
      { key: 'sep3', sep: true },
      { key: TOOLS.COAL_PLANT, label: '🏗️', name: 'Coal Plant', cost: '$4K' },
      { key: TOOLS.SOLAR_PLANT, label: '☀️', name: 'Solar Plant', cost: '$6K' },
      { key: TOOLS.WATER_PUMP, label: '🌊', name: 'Water Pump', cost: '$1.5K' },
      { key: 'sep4', sep: true },
      { key: TOOLS.POLICE_STATION, label: '🚔', name: 'Police', cost: '$3K' },
      { key: TOOLS.FIRE_STATION, label: '🚒', name: 'Fire Stn', cost: '$3K' },
      { key: TOOLS.PARK, label: '🌳', name: 'Park', cost: '$500' },
    ];

    this.toolButtons = [];
    let x = 12;
    const btnSize = 48;
    const gap = 4;

    for (const tool of tools) {
      if (tool.sep) {
        const sep = this.add.graphics();
        sep.lineStyle(1, 0x374151, 0.5);
        sep.lineBetween(x + 4, toolbarY + 8, x + 4, toolbarY + toolbarH - 8);
        x += 12;
        continue;
      }

      const btnX = x;
      const btnY = toolbarY + 6;

      const btn = this.add.graphics();
      btn.fillStyle(0x1f2937, 1);
      btn.fillRoundedRect(btnX, btnY, btnSize, btnSize, 6);

      this.add.text(btnX + btnSize / 2, btnY + 16, tool.label, {
        fontSize: '20px',
      }).setOrigin(0.5, 0.5);

      this.add.text(btnX + btnSize / 2, btnY + 38, tool.cost, {
        fontFamily: '"Outfit", sans-serif', fontSize: '9px', color: '#9ca3af',
      }).setOrigin(0.5, 0.5);

      const hitZone = this.add.zone(btnX + btnSize / 2, btnY + btnSize / 2, btnSize, btnSize)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerover', () => {
        btn.clear();
        btn.fillStyle(0x374151, 1);
        btn.fillRoundedRect(btnX, btnY, btnSize, btnSize, 6);
        this._showTooltip(btnX + btnSize / 2, toolbarY - 10, tool.name);
      });

      hitZone.on('pointerout', () => {
        const isActive = this.state.currentTool === tool.key;
        btn.clear();
        btn.fillStyle(isActive ? 0x3b1d31 : 0x1f2937, 1);
        btn.fillRoundedRect(btnX, btnY, btnSize, btnSize, 6);
        if (isActive) {
          btn.lineStyle(2, 0xe94560, 1);
          btn.strokeRoundedRect(btnX, btnY, btnSize, btnSize, 6);
        }
        this._hideTooltip();
      });

      hitZone.on('pointerdown', () => {
        this.gameScene.setTool(tool.key);
      });

      this.toolButtons.push({ key: tool.key, btn, btnX, btnY, btnSize });
      x += btnSize + gap;
    }
  }

  _updateToolbarHighlight() {
    for (const tb of this.toolButtons) {
      const isActive = this.state.currentTool === tb.key;
      tb.btn.clear();
      tb.btn.fillStyle(isActive ? 0x3b1d31 : 0x1f2937, 1);
      tb.btn.fillRoundedRect(tb.btnX, tb.btnY, tb.btnSize, tb.btnSize, 6);
      if (isActive) {
        tb.btn.lineStyle(2, 0xe94560, 1);
        tb.btn.strokeRoundedRect(tb.btnX, tb.btnY, tb.btnSize, tb.btnSize, 6);
      }
    }
  }

  // ═══════════════════════════════════════
  // RCI DEMAND BARS
  // ═══════════════════════════════════════

  _createRCIBars(w, h) {
    const barX = w - 180;
    const barY = 52;

    const panel = this.add.graphics();
    panel.fillStyle(0x0d1117, 0.9);
    panel.fillRoundedRect(barX - 8, barY - 4, 170, 80, 6);
    panel.lineStyle(1, 0x1f2937, 1);
    panel.strokeRoundedRect(barX - 8, barY - 4, 170, 80, 6);

    this.add.text(barX, barY, 'DEMAND', this.fontTitle);

    this.add.text(barX, barY + 18, 'R', { ...this.fontBold, color: '#2ecc71' });
    this.rBarBg = this.add.graphics();
    this.rBar = this.add.graphics();
    this.rBarText = this.add.text(barX + 150, barY + 18, '0', this.fontSmall);

    this.add.text(barX, barY + 36, 'C', { ...this.fontBold, color: '#3498db' });
    this.cBarBg = this.add.graphics();
    this.cBar = this.add.graphics();
    this.cBarText = this.add.text(barX + 150, barY + 36, '0', this.fontSmall);

    this.add.text(barX, barY + 54, 'I', { ...this.fontBold, color: '#f39c12' });
    this.iBarBg = this.add.graphics();
    this.iBar = this.add.graphics();
    this.iBarText = this.add.text(barX + 150, barY + 54, '0', this.fontSmall);

    this._rciBarX = barX;
    this._rciBarY = barY;
  }

  _updateRCIBars() {
    const barX = this._rciBarX + 16;
    const barW = 120;
    const barH = 12;

    const drawBar = (bg, bar, y, value, color) => {
      bg.clear();
      bg.fillStyle(0x1f2937, 1);
      bg.fillRoundedRect(barX, y, barW, barH, 3);

      bar.clear();
      const width = Math.abs(value) / 100 * (barW / 2);
      const startX = value >= 0 ? barX + barW / 2 : barX + barW / 2 - width;
      bar.fillStyle(color, 0.8);
      bar.fillRoundedRect(startX, y, Math.max(width, 1), barH, 3);

      bg.lineStyle(1, 0x4b5563, 1);
      bg.lineBetween(barX + barW / 2, y, barX + barW / 2, y + barH);
    };

    drawBar(this.rBarBg, this.rBar, this._rciBarY + 18, this.state.demandR || 0, 0x2ecc71);
    this.rBarText.setText(this.state.demandR || 0);
    drawBar(this.cBarBg, this.cBar, this._rciBarY + 36, this.state.demandC || 0, 0x3498db);
    this.cBarText.setText(this.state.demandC || 0);
    drawBar(this.iBarBg, this.iBar, this._rciBarY + 54, this.state.demandI || 0, 0xf39c12);
    this.iBarText.setText(this.state.demandI || 0);
  }

  // ═══════════════════════════════════════
  // MINIMAP
  // ═══════════════════════════════════════

  _createMinimap(w, h) {
    const mmSize = 140;
    const mmX = w - mmSize - 16;
    const mmY = h - 72 - mmSize - 16;

    const panel = this.add.graphics();
    panel.fillStyle(0x0d1117, 0.9);
    panel.fillRoundedRect(mmX - 8, mmY - 20, mmSize + 16, mmSize + 32, 6);
    panel.lineStyle(1, 0x1f2937, 1);
    panel.strokeRoundedRect(mmX - 8, mmY - 20, mmSize + 16, mmSize + 32, 6);

    this.add.text(mmX, mmY - 14, 'MAP', this.fontTitle);

    this.mmGraphics = this.add.graphics();
    this.mmX = mmX;
    this.mmY = mmY;
    this.mmSize = mmSize;

    const mmZone = this.add.zone(mmX + mmSize / 2, mmY + mmSize / 2, mmSize, mmSize)
      .setInteractive({ useHandCursor: true });

    mmZone.on('pointerdown', (pointer) => {
      const relX = pointer.x - mmX;
      const relY = pointer.y - mmY;
      const col = Math.floor((relX / mmSize) * MAP_COLS);
      const row = Math.floor((relY / mmSize) * MAP_ROWS);
      if (col >= 0 && col < MAP_COLS && row >= 0 && row < MAP_ROWS) {
        this.gameScene.centerCameraOn(col, row);
      }
    });

    this._updateMinimap();
  }

  _updateMinimap() {
    if (!this.gameScene || !this.gameScene.cityGrid) return;

    const data = this.gameScene.getMinimapData();
    const cellSize = this.mmSize / MAP_COLS;

    this.mmGraphics.clear();

    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        const color = Phaser.Display.Color.HexStringToColor(data[row][col]).color;
        this.mmGraphics.fillStyle(color, 1);
        this.mmGraphics.fillRect(
          this.mmX + col * cellSize,
          this.mmY + row * cellSize,
          cellSize + 0.5,
          cellSize + 0.5
        );
      }
    }
  }

  // ═══════════════════════════════════════
  // INFO PANEL
  // ═══════════════════════════════════════

  _createInfoPanel(w, h) {
    const panelX = 12;
    const panelY = h - 72 - 80;

    const panel = this.add.graphics();
    panel.fillStyle(0x0d1117, 0.9);
    panel.fillRoundedRect(panelX, panelY, 200, 70, 6);
    panel.lineStyle(1, 0x1f2937, 1);
    panel.strokeRoundedRect(panelX, panelY, 200, 70, 6);

    this.add.text(panelX + 8, panelY + 6, 'TILE INFO', this.fontTitle);
    this.infoLine1 = this.add.text(panelX + 8, panelY + 22, 'Hover over a tile...', this.fontSmall);
    this.infoLine2 = this.add.text(panelX + 8, panelY + 36, '', this.fontSmall);
    this.infoLine3 = this.add.text(panelX + 8, panelY + 50, '', this.fontSmall);
  }

  // ═══════════════════════════════════════
  // SPEED CONTROLS
  // ═══════════════════════════════════════

  _createSpeedControls(w, h) {
    const scX = 12;
    const scY = 48;

    const panel = this.add.graphics();
    panel.fillStyle(0x0d1117, 0.9);
    panel.fillRoundedRect(scX, scY, 160, 34, 6);
    panel.lineStyle(1, 0x1f2937, 1);
    panel.strokeRoundedRect(scX, scY, 160, 34, 6);

    this.add.text(scX + 6, scY + 4, 'SPEED', this.fontTitle);

    const speeds = [
      { label: '⏸', speed: SPEED.PAUSED },
      { label: '▶', speed: SPEED.NORMAL },
      { label: '▶▶', speed: SPEED.FAST },
      { label: '▶▶▶', speed: SPEED.ULTRA },
    ];

    this.speedBtns = [];
    let bx = scX + 56;

    for (const sp of speeds) {
      const btnBg = this.add.graphics();
      btnBg.fillStyle(0x1f2937, 1);
      btnBg.fillRoundedRect(bx, scY + 6, 22, 22, 4);

      this.add.text(bx + 11, scY + 17, sp.label, {
        fontSize: '10px', color: '#d1d5db',
      }).setOrigin(0.5, 0.5);

      const zone = this.add.zone(bx + 11, scY + 17, 22, 22)
        .setInteractive({ useHandCursor: true });

      zone.on('pointerdown', () => {
        this.gameScene.setSpeed(sp.speed);
      });

      this.speedBtns.push({ bg: btnBg, speed: sp.speed, x: bx, y: scY + 6 });
      bx += 26;
    }
  }

  _updateSpeedButtons() {
    for (const sb of this.speedBtns) {
      const isActive = this.state.gameSpeed === sb.speed
        || (this.state.isPaused && sb.speed === SPEED.PAUSED);
      sb.bg.clear();
      sb.bg.fillStyle(isActive ? 0xe94560 : 0x1f2937, 1);
      sb.bg.fillRoundedRect(sb.x, sb.y, 22, 22, 4);
    }
  }

  // ═══════════════════════════════════════
  // TOOLTIP
  // ═══════════════════════════════════════

  _createTooltip() {
    this.tooltipBg = this.add.graphics().setAlpha(0);
    this.tooltipText = this.add.text(0, 0, '', {
      fontFamily: '"Outfit", sans-serif', fontSize: '12px', color: '#f0f0f0',
      padding: { x: 6, y: 4 },
    }).setAlpha(0);
  }

  _showTooltip(x, y, text) {
    this.tooltipText.setText(text);
    const tw = this.tooltipText.width;
    const th = this.tooltipText.height;
    this.tooltipBg.clear();
    this.tooltipBg.fillStyle(0x0d1117, 0.95);
    this.tooltipBg.fillRoundedRect(x - tw / 2 - 6, y - th - 4, tw + 12, th + 4, 4);
    this.tooltipBg.setAlpha(1);
    this.tooltipText.setPosition(x - tw / 2, y - th - 2);
    this.tooltipText.setAlpha(1);
  }

  _hideTooltip() {
    this.tooltipBg.setAlpha(0);
    this.tooltipText.setAlpha(0);
  }

  // ═══════════════════════════════════════
  // EVENT HANDLERS
  // ═══════════════════════════════════════

  _onStateUpdate(data) {
    this.state = data;

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    this.dateText.setText(`📅 ${months[(data.month - 1) % 12]} ${data.year}`);
    this.popText.setText(data.population.toLocaleString());
    this.fundsText.setText(`$${data.funds.toLocaleString()}`);
    this.fundsText.setColor(data.funds >= 0 ? '#4ade80' : '#f87171');
    this.incomeText.setText(`+$${data.monthlyIncome.toLocaleString()}/mo`);
    this.expenseText.setText(`-$${data.monthlyExpenses.toLocaleString()}/mo`);
    this.satText.setText(`${data.satisfaction}%`);
    this.powerText.setText(`⚡ ${data.powerDemand}/${data.powerCapacity} MW`);
    this.powerText.setColor(data.powerDemand <= data.powerCapacity ? '#a0a0c0' : '#f87171');
    this.waterText.setText(`💧 ${data.waterDemand}/${data.waterCapacity}`);
    this.waterText.setColor(data.waterDemand <= data.waterCapacity ? '#a0a0c0' : '#f87171');

    this._updateRCIBars();
    this._updateToolbarHighlight();
    this._updateSpeedButtons();
  }

  _onHoverCell(cell) {
    const typeNames = {
      empty: 'Empty Land', water_terrain: 'Water',
      zone_residential: 'Residential Zone', zone_commercial: 'Commercial Zone',
      zone_industrial: 'Industrial Zone', road: 'Road',
      power_line: 'Power Line', water_pipe: 'Water Pipe',
      coal_plant: 'Coal Power Plant', solar_plant: 'Solar Power Plant',
      water_pump: 'Water Pump', police_station: 'Police Station',
      fire_station: 'Fire Station', park: 'Park',
    };

    this.infoLine1.setText(`${typeNames[cell.type] || cell.type} (${cell.col}, ${cell.row})`);

    if (cell.type.startsWith('zone_')) {
      this.infoLine2.setText(`Level: ${cell.level}  Pop: ${cell.population}`);
      const status = [];
      status.push(cell.powered ? '⚡OK' : '⚡NO');
      status.push(cell.watered ? '💧OK' : '💧NO');
      status.push(cell.roadAccess ? '🛣️OK' : '🛣️NO');
      this.infoLine3.setText(status.join('  '));
    } else {
      this.infoLine2.setText(`Land Value: ${cell.landValue}`);
      this.infoLine3.setText(cell.pollution > 0 ? `Pollution: ${cell.pollution}` : '');
    }
  }

  _onCellSelected(cell) {
    this._onHoverCell(cell);
  }
}
