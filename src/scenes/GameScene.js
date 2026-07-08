import Phaser from 'phaser';
import {
  TILE_WIDTH, TILE_HEIGHT, MAP_COLS, MAP_ROWS,
  CAMERA_ZOOM_MIN, CAMERA_ZOOM_MAX, CAMERA_ZOOM_STEP, CAMERA_PAN_SPEED,
  CELL_TYPES, TOOLS, SPEED, COSTS, COLORS
} from '../config/constants.js';
import { CityGrid } from '../systems/CityGrid.js';
import { EconomySystem } from '../systems/EconomySystem.js';
import { PowerSystem } from '../systems/PowerSystem.js';
import { WaterSystem } from '../systems/WaterSystem.js';
import { ZoneGrowth } from '../systems/ZoneGrowth.js';
import { PopulationSystem } from '../systems/PopulationSystem.js';

/**
 * GameScene — Main isometric game scene.
 * Handles rendering, input, camera, and simulation loop.
 */
export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    // ── Systems ──
    this.cityGrid = new CityGrid();
    this.economy = new EconomySystem(this.cityGrid);
    this.powerSystem = new PowerSystem(this.cityGrid);
    this.waterSystem = new WaterSystem(this.cityGrid);
    this.zoneGrowth = new ZoneGrowth(this.cityGrid);
    this.populationSystem = new PopulationSystem(this.cityGrid);

    // ── State ──
    this.currentTool = TOOLS.SELECT;
    this.gameSpeed = SPEED.NORMAL;
    this.tickTimer = 0;
    this.monthCounter = 0;
    this.year = 2000;
    this.month = 1;
    this.isPaused = false;
    this.isDraggingCamera = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.lastPointerCol = -1;
    this.lastPointerRow = -1;
    this.isDrawing = false;
    this.showWaterPipes = false;

    // ── Tile sprite pools (flat arrays, no containers) ──
    this.terrainSprites = [];
    this.buildingSprites = [];

    // ── Calculate map bounds in screen space ──
    // Top of map: grid(0,0) → screen(0,0)
    // Right of map: grid(49,0) → screen(49*32, 49*16)
    // Bottom of map: grid(49,49) → screen(0, 49*32)
    // Left of map: grid(0,49) → screen(-49*32, 49*16)
    const halfW = TILE_WIDTH / 2;
    const halfH = TILE_HEIGHT / 2;
    const maxDim = MAP_COLS - 1;

    // Calculate the extents of the isometric map
    const topY = 0;
    const bottomY = (maxDim + maxDim) * halfH;    // ~1568
    const leftX = -maxDim * halfW;                 // ~-1568
    const rightX = maxDim * halfW;                 // ~1568

    const padding = 400;
    this.cameras.main.setBounds(
      leftX - padding,
      topY - padding,
      (rightX - leftX) + padding * 2,
      (bottomY - topY) + padding * 2
    );

    // ── Init terrain ──
    this._renderTerrain();

    // ── Center camera on map center ──
    const centerScreen = this.cityGrid.gridToScreen(
      Math.floor(MAP_COLS / 2),
      Math.floor(MAP_ROWS / 2)
    );
    this.cameras.main.centerOn(centerScreen.x, centerScreen.y);
    this.cameras.main.setZoom(0.8);

    // ── Hover highlight ──
    this.hoverHighlight = this.add.image(0, 0, 'tile_highlight')
      .setOrigin(0.5, 0.5)
      .setDepth(9998)
      .setAlpha(0);

    // ── Input ──
    this._setupInput();

    // ── Initial system update ──
    this._updateSystems();
    this._renderBuildings();

    // ── Emit initial state to UI ──
    this.time.delayedCall(200, () => {
      this._emitStateToUI();
    });
  }

  update(time, delta) {
    // Camera pan with keyboard
    this._handleKeyboardPan();

    // Simulation tick
    if (!this.isPaused && this.gameSpeed > 0) {
      this.tickTimer += delta;
      if (this.tickTimer >= this.gameSpeed) {
        this.tickTimer = 0;
        this._simulationTick();
      }
    }
  }

  // ═══════════════════════════════════════
  // RENDERING
  // ═══════════════════════════════════════

  _renderTerrain() {
    // Destroy existing terrain sprites
    for (const sprite of this.terrainSprites) {
      if (sprite) sprite.destroy();
    }
    this.terrainSprites = [];

    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        const cell = this.cityGrid.getCell(col, row);
        const screen = this.cityGrid.gridToScreen(col, row);
        const textureKey = cell.type === CELL_TYPES.WATER_TERRAIN ? 'tile_water' : 'tile_grass';

        const sprite = this.add.image(screen.x, screen.y, textureKey)
          .setOrigin(0.5, 0.5)
          .setDepth(col + row);

        this.terrainSprites.push(sprite);
      }
    }
  }

  _renderBuildings() {
    // Destroy existing building sprites
    for (const sprite of this.buildingSprites) {
      if (sprite) sprite.destroy();
    }
    this.buildingSprites = [];

    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        const cell = this.cityGrid.getCell(col, row);

        if (cell.type === CELL_TYPES.EMPTY || cell.type === CELL_TYPES.WATER_TERRAIN) continue;

        const screen = this.cityGrid.gridToScreen(col, row);
        const textureKey = this._getTextureKey(cell);

        if (textureKey && this.textures.exists(textureKey)) {
          const tex = this.textures.get(textureKey);
          const frame = tex.get();
          const texH = frame.height;

          // For flat tiles (road, zone_0), use center origin
          // For tall buildings, anchor bottom-center to tile center
          const isTall = texH > TILE_HEIGHT + 4;

          let sprite;
          if (isTall) {
            // Place sprite so that the bottom-center of the texture
            // aligns with the center of the isometric tile
            sprite = this.add.image(screen.x, screen.y + TILE_HEIGHT / 2, textureKey)
              .setOrigin(0.5, 1.0)
              .setDepth((col + row) * 10 + 5);
          } else {
            sprite = this.add.image(screen.x, screen.y, textureKey)
              .setOrigin(0.5, 0.5)
              .setDepth((col + row) * 10 + 5);
          }

          this.buildingSprites.push(sprite);
        }

        // ── Indicators ──
        if (CityGrid.isZone(cell.type) || cell.type === CELL_TYPES.POLICE_STATION || cell.type === CELL_TYPES.FIRE_STATION) {
          if (!cell.powered && this.textures.exists('indicator_no_power')) {
            const ind = this.add.image(screen.x - 8, screen.y - 14, 'indicator_no_power')
              .setOrigin(0.5, 0.5)
              .setDepth((col + row) * 10 + 8)
              .setScale(1.0);
            this.buildingSprites.push(ind);
          }
          if (!cell.watered && this.textures.exists('indicator_no_water')) {
            const ind = this.add.image(screen.x + 8, screen.y - 14, 'indicator_no_water')
              .setOrigin(0.5, 0.5)
              .setDepth((col + row) * 10 + 8)
              .setScale(1.0);
            this.buildingSprites.push(ind);
          }
        }
      }
    }
  }

  _getTextureKey(cell) {
    switch (cell.type) {
      case CELL_TYPES.ROAD: return 'road';
      case CELL_TYPES.POWER_LINE: return 'power_line';
      case CELL_TYPES.WATER_PIPE: return this.showWaterPipes ? 'water_pipe' : null;
      case CELL_TYPES.COAL_PLANT: return 'coal_plant';
      case CELL_TYPES.SOLAR_PLANT: return 'solar_plant';
      case CELL_TYPES.WATER_PUMP: return 'water_pump';
      case CELL_TYPES.POLICE_STATION: return 'police_station';
      case CELL_TYPES.FIRE_STATION: return 'fire_station';
      case CELL_TYPES.PARK: return 'park';
      case CELL_TYPES.ZONE_RESIDENTIAL:
        return `zone_residential_${cell.level}`;
      case CELL_TYPES.ZONE_COMMERCIAL:
        return `zone_commercial_${cell.level}`;
      case CELL_TYPES.ZONE_INDUSTRIAL:
        return `zone_industrial_${cell.level}`;
      default: return null;
    }
  }

  // ═══════════════════════════════════════
  // INPUT
  // ═══════════════════════════════════════

  _setupInput() {
    // Pointer down
    this.input.on('pointerdown', (pointer) => {
      if (pointer.rightButtonDown() || pointer.middleButtonDown()) {
        this.isDraggingCamera = true;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        return;
      }

      if (pointer.leftButtonDown()) {
        const gridPos = this._pointerToGrid(pointer);
        if (gridPos && this.cityGrid.inBounds(gridPos.col, gridPos.row)) {
          this._handleToolAction(gridPos.col, gridPos.row);
          this.isDrawing = true;
          this.lastPointerCol = gridPos.col;
          this.lastPointerRow = gridPos.row;
        }
      }
    });

    // Pointer move
    this.input.on('pointermove', (pointer) => {
      if (this.isDraggingCamera) {
        const dx = this.dragStartX - pointer.x;
        const dy = this.dragStartY - pointer.y;
        this.cameras.main.scrollX += dx / this.cameras.main.zoom;
        this.cameras.main.scrollY += dy / this.cameras.main.zoom;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        return;
      }

      const gridPos = this._pointerToGrid(pointer);
      if (gridPos && this.cityGrid.inBounds(gridPos.col, gridPos.row)) {
        // Update hover highlight
        const screen = this.cityGrid.gridToScreen(gridPos.col, gridPos.row);
        this.hoverHighlight.setPosition(screen.x, screen.y);
        this.hoverHighlight.setAlpha(0.6);

        // Drag drawing (roads, zones, etc.)
        if (this.isDrawing && pointer.leftButtonDown()) {
          if (gridPos.col !== this.lastPointerCol || gridPos.row !== this.lastPointerRow) {
            this._handleToolAction(gridPos.col, gridPos.row);
            this.lastPointerCol = gridPos.col;
            this.lastPointerRow = gridPos.row;
          }
        }

        // Emit hover info to UI
        this._emitHoverInfo(gridPos.col, gridPos.row);
      } else {
        this.hoverHighlight.setAlpha(0);
      }
    });

    // Pointer up
    this.input.on('pointerup', (pointer) => {
      if (pointer.rightButtonReleased() || pointer.middleButtonReleased()) {
        this.isDraggingCamera = false;
      }
      if (pointer.leftButtonReleased()) {
        this.isDrawing = false;
      }
    });

    // Scroll to zoom
    this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
      const newZoom = this.cameras.main.zoom - (deltaY > 0 ? CAMERA_ZOOM_STEP : -CAMERA_ZOOM_STEP);
      this.cameras.main.setZoom(
        Phaser.Math.Clamp(newZoom, CAMERA_ZOOM_MIN, CAMERA_ZOOM_MAX)
      );
    });

    // Keyboard shortcuts
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      w: Phaser.Input.Keyboard.KeyCodes.W,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      d: Phaser.Input.Keyboard.KeyCodes.D,
    });

    // Tool shortcuts
    this.input.keyboard.on('keydown-ONE', () => this.setTool(TOOLS.SELECT));
    this.input.keyboard.on('keydown-TWO', () => this.setTool(TOOLS.ZONE_RESIDENTIAL));
    this.input.keyboard.on('keydown-THREE', () => this.setTool(TOOLS.ZONE_COMMERCIAL));
    this.input.keyboard.on('keydown-FOUR', () => this.setTool(TOOLS.ZONE_INDUSTRIAL));
    this.input.keyboard.on('keydown-FIVE', () => this.setTool(TOOLS.ROAD));
    this.input.keyboard.on('keydown-ESC', () => this.setTool(TOOLS.SELECT));
    this.input.keyboard.on('keydown-P', () => this.togglePause());
  }

  _pointerToGrid(pointer) {
    const worldX = pointer.worldX;
    const worldY = pointer.worldY;
    return this.cityGrid.screenToGrid(worldX, worldY);
  }

  _handleKeyboardPan() {
    const cam = this.cameras.main;
    const speed = CAMERA_PAN_SPEED / cam.zoom;

    if (this.cursors.left.isDown || this.wasd.a.isDown) cam.scrollX -= speed;
    if (this.cursors.right.isDown || this.wasd.d.isDown) cam.scrollX += speed;
    if (this.cursors.up.isDown || this.wasd.w.isDown) cam.scrollY -= speed;
    if (this.cursors.down.isDown || this.wasd.s.isDown) cam.scrollY += speed;
  }

  // ═══════════════════════════════════════
  // TOOL ACTIONS
  // ═══════════════════════════════════════

  _handleToolAction(col, row) {
    const tool = this.currentTool;

    if (tool === TOOLS.SELECT) {
      this._selectCell(col, row);
      return;
    }

    if (tool === TOOLS.BULLDOZE) {
      if (this.economy.spend(COSTS.BULLDOZE)) {
        if (this.cityGrid.bulldoze(col, row)) {
          this._onGridChanged();
        } else {
          this.economy.addFunds(COSTS.BULLDOZE);
        }
      }
      return;
    }

    const toolToCellType = {
      [TOOLS.ZONE_RESIDENTIAL]: CELL_TYPES.ZONE_RESIDENTIAL,
      [TOOLS.ZONE_COMMERCIAL]: CELL_TYPES.ZONE_COMMERCIAL,
      [TOOLS.ZONE_INDUSTRIAL]: CELL_TYPES.ZONE_INDUSTRIAL,
      [TOOLS.ROAD]: CELL_TYPES.ROAD,
      [TOOLS.POWER_LINE]: CELL_TYPES.POWER_LINE,
      [TOOLS.WATER_PIPE]: CELL_TYPES.WATER_PIPE,
      [TOOLS.COAL_PLANT]: CELL_TYPES.COAL_PLANT,
      [TOOLS.SOLAR_PLANT]: CELL_TYPES.SOLAR_PLANT,
      [TOOLS.WATER_PUMP]: CELL_TYPES.WATER_PUMP,
      [TOOLS.POLICE_STATION]: CELL_TYPES.POLICE_STATION,
      [TOOLS.FIRE_STATION]: CELL_TYPES.FIRE_STATION,
      [TOOLS.PARK]: CELL_TYPES.PARK,
    };

    const cellType = toolToCellType[tool];
    if (!cellType) return;

    const cost = CityGrid.getCost(cellType);

    if (this.economy.spend(cost)) {
      if (this.cityGrid.placeBuilding(col, row, cellType)) {
        this._onGridChanged();
        this._placementEffect(col, row);
      } else {
        this.economy.addFunds(cost);
      }
    }
  }

  _selectCell(col, row) {
    const cell = this.cityGrid.getCell(col, row);
    if (!cell) return;
    this.events.emit('cellSelected', cell);
    const uiScene = this.scene.get('UIScene');
    if (uiScene && uiScene.scene.isActive()) {
      uiScene.events.emit('cellSelected', cell);
    }
  }

  _placementEffect(col, row) {
    const screen = this.cityGrid.gridToScreen(col, row);
    const flash = this.add.image(screen.x, screen.y, 'tile_valid')
      .setOrigin(0.5, 0.5)
      .setDepth(9999)
      .setAlpha(0.8);

    this.tweens.add({
      targets: flash,
      alpha: 0,
      scaleX: 1.5,
      scaleY: 1.5,
      duration: 400,
      ease: 'Power2',
      onComplete: () => flash.destroy()
    });
  }

  // ═══════════════════════════════════════
  // SIMULATION
  // ═══════════════════════════════════════

  _simulationTick() {
    this.monthCounter++;

    this.cityGrid.updateAllRoadAccess();
    this.powerSystem.update();
    this.waterSystem.update();
    this.zoneGrowth.tick(this.economy.taxRate);
    this.populationSystem.update();
    this.economy.calculatePopulation();

    if (this.monthCounter % 4 === 0) {
      this.economy.monthlyTick();
      this.month++;
      if (this.month > 12) {
        this.month = 1;
        this.year++;
      }
    }

    this._renderBuildings();
    this._emitStateToUI();
  }

  _onGridChanged() {
    this._updateSystems();
    this._renderBuildings();
    this._emitStateToUI();
  }

  _updateSystems() {
    this.cityGrid.updateAllRoadAccess();
    this.powerSystem.update();
    this.waterSystem.update();
    this.populationSystem.update();
    this.economy.calculatePopulation();
  }

  _emitStateToUI() {
    const uiScene = this.scene.get('UIScene');
    if (!uiScene || !uiScene.scene.isActive()) return;

    uiScene.events.emit('stateUpdate', {
      funds: this.economy.funds,
      population: this.economy.totalPopulation,
      month: this.month,
      year: this.year,
      taxRate: this.economy.taxRate,
      monthlyIncome: this.economy.monthlyIncome,
      monthlyExpenses: this.economy.monthlyExpenses,
      monthlyProfit: this.economy.monthlyProfit,
      satisfaction: this.populationSystem.satisfaction,
      powerCapacity: this.powerSystem.totalCapacity,
      powerDemand: this.powerSystem.totalDemand,
      waterCapacity: this.waterSystem.totalCapacity,
      waterDemand: this.waterSystem.totalDemand,
      demandR: this.zoneGrowth.demandResidential,
      demandC: this.zoneGrowth.demandCommercial,
      demandI: this.zoneGrowth.demandIndustrial,
      currentTool: this.currentTool,
      isPaused: this.isPaused,
      gameSpeed: this.gameSpeed,
    });
  }

  _emitHoverInfo(col, row) {
    const cell = this.cityGrid.getCell(col, row);
    if (!cell) return;
    const uiScene = this.scene.get('UIScene');
    if (uiScene && uiScene.scene.isActive()) {
      uiScene.events.emit('hoverCell', cell);
    }
  }

  // ═══════════════════════════════════════
  // PUBLIC API (called from UIScene)
  // ═══════════════════════════════════════

  setTool(tool) {
    this.currentTool = tool;
    if (tool === TOOLS.WATER_PIPE) {
      this.showWaterPipes = true;
      this._renderBuildings();
    } else if (this.showWaterPipes) {
      this.showWaterPipes = false;
      this._renderBuildings();
    }
    this._emitStateToUI();
  }

  setSpeed(speed) {
    this.gameSpeed = speed;
    this.isPaused = speed === SPEED.PAUSED;
    this._emitStateToUI();
  }

  togglePause() {
    if (this.isPaused) {
      this.setSpeed(SPEED.NORMAL);
    } else {
      this.setSpeed(SPEED.PAUSED);
    }
  }

  setTaxRate(rate) {
    this.economy.taxRate = Math.max(1, Math.min(20, rate));
    this._emitStateToUI();
  }

  getMinimapData() {
    const data = [];
    for (let row = 0; row < MAP_ROWS; row++) {
      data[row] = [];
      for (let col = 0; col < MAP_COLS; col++) {
        const cell = this.cityGrid.cells[row][col];
        data[row][col] = this._getCellMinimapColor(cell);
      }
    }
    return data;
  }

  _getCellMinimapColor(cell) {
    switch (cell.type) {
      case CELL_TYPES.WATER_TERRAIN: return '#2980b9';
      case CELL_TYPES.ZONE_RESIDENTIAL: return cell.level > 0 ? '#2ecc71' : '#27ae60';
      case CELL_TYPES.ZONE_COMMERCIAL: return cell.level > 0 ? '#3498db' : '#2980b9';
      case CELL_TYPES.ZONE_INDUSTRIAL: return cell.level > 0 ? '#e67e22' : '#f39c12';
      case CELL_TYPES.ROAD: return '#555555';
      case CELL_TYPES.POWER_LINE: return '#9e9e9e';
      case CELL_TYPES.COAL_PLANT: return '#616161';
      case CELL_TYPES.SOLAR_PLANT: return '#1565c0';
      case CELL_TYPES.WATER_PUMP: return '#0288d1';
      case CELL_TYPES.POLICE_STATION: return '#283593';
      case CELL_TYPES.FIRE_STATION: return '#c62828';
      case CELL_TYPES.PARK: return '#1b5e20';
      default: return '#4a8c3f';
    }
  }

  centerCameraOn(col, row) {
    const screen = this.cityGrid.gridToScreen(col, row);
    this.cameras.main.centerOn(screen.x, screen.y);
  }
}
