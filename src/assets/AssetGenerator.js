import { TILE_WIDTH, TILE_HEIGHT, TILE_DEPTH, COLORS } from '../config/constants.js';

/**
 * AssetGenerator — Draws all game assets programmatically using Phaser Graphics API.
 * Each tile is drawn in isometric perspective (diamond shape, 64×32 base).
 */
export class AssetGenerator {
  constructor(scene) {
    this.scene = scene;
    this.tw = TILE_WIDTH;
    this.th = TILE_HEIGHT;
    this.td = TILE_DEPTH;
  }

  generateAll() {
    this._generateTerrain();
    this._generateZones();
    this._generateInfrastructure();
    this._generateSpecialBuildings();
    this._generateIndicators();
    this._generateUI();
  }

  // ── Helper: draw an isometric diamond (top face) ──
  _drawDiamond(g, x, y, w, h, fillColor, strokeColor = null) {
    g.fillStyle(fillColor, 1);
    g.beginPath();
    g.moveTo(x + w / 2, y);
    g.lineTo(x + w, y + h / 2);
    g.lineTo(x + w / 2, y + h);
    g.lineTo(x, y + h / 2);
    g.closePath();
    g.fillPath();
    if (strokeColor !== null) {
      g.lineStyle(1, strokeColor, 0.3);
      g.beginPath();
      g.moveTo(x + w / 2, y);
      g.lineTo(x + w, y + h / 2);
      g.lineTo(x + w / 2, y + h);
      g.lineTo(x, y + h / 2);
      g.closePath();
      g.strokePath();
    }
  }

  // ── Helper: draw isometric box (top + left + right faces) ──
  _drawIsoBox(g, x, y, w, h, depth, topColor, leftColor, rightColor) {
    // Right face
    g.fillStyle(rightColor, 1);
    g.beginPath();
    g.moveTo(x + w / 2, y + h);
    g.lineTo(x + w, y + h / 2);
    g.lineTo(x + w, y + h / 2 + depth);
    g.lineTo(x + w / 2, y + h + depth);
    g.closePath();
    g.fillPath();

    // Left face
    g.fillStyle(leftColor, 1);
    g.beginPath();
    g.moveTo(x, y + h / 2);
    g.lineTo(x + w / 2, y + h);
    g.lineTo(x + w / 2, y + h + depth);
    g.lineTo(x, y + h / 2 + depth);
    g.closePath();
    g.fillPath();

    // Top face
    this._drawDiamond(g, x, y, w, h, topColor);
  }

  // ── Terrain ──
  _generateTerrain() {
    const { tw, th } = this;

    // Grass tile
    let g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    this._drawDiamond(g, 0, 0, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    // Add subtle grass detail
    g.fillStyle(COLORS.GRASS_LIGHT, 0.4);
    g.fillCircle(tw * 0.3, th * 0.45, 2);
    g.fillCircle(tw * 0.6, th * 0.35, 1.5);
    g.fillCircle(tw * 0.45, th * 0.6, 1);
    g.generateTexture('tile_grass', tw, th);
    g.destroy();

    // Water tile
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    this._drawDiamond(g, 0, 0, tw, th, COLORS.WATER);
    // Water shimmer
    g.fillStyle(COLORS.WATER_LIGHT, 0.5);
    g.fillCircle(tw * 0.35, th * 0.4, 3);
    g.fillCircle(tw * 0.55, th * 0.55, 2);
    g.generateTexture('tile_water', tw, th);
    g.destroy();

    // Dirt tile
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    this._drawDiamond(g, 0, 0, tw, th, 0x8d6e63);
    g.generateTexture('tile_dirt', tw, th);
    g.destroy();
  }

  // ── Zone Base Tiles ──
  _generateZones() {
    const { tw, th } = this;
    const zones = [
      { key: 'zone_residential', color: COLORS.ZONE_R, border: COLORS.ZONE_R_LIGHT },
      { key: 'zone_commercial', color: COLORS.ZONE_C, border: COLORS.ZONE_C_LIGHT },
      { key: 'zone_industrial', color: COLORS.ZONE_I, border: COLORS.ZONE_I_LIGHT },
    ];

    for (const z of zones) {
      // Level 0 (empty zone — just colored diamond with dashed border)
      let g = this.scene.make.graphics({ x: 0, y: 0, add: false });
      this._drawDiamond(g, 0, 0, tw, th, COLORS.GRASS);
      // Zone overlay
      g.fillStyle(z.color, 0.25);
      g.beginPath();
      g.moveTo(tw / 2, 0);
      g.lineTo(tw, th / 2);
      g.lineTo(tw / 2, th);
      g.lineTo(0, th / 2);
      g.closePath();
      g.fillPath();
      // Dashed border
      g.lineStyle(1.5, z.border, 0.8);
      g.beginPath();
      g.moveTo(tw / 2, 1);
      g.lineTo(tw - 1, th / 2);
      g.lineTo(tw / 2, th - 1);
      g.lineTo(1, th / 2);
      g.closePath();
      g.strokePath();
      g.generateTexture(`${z.key}_0`, tw, th);
      g.destroy();
    }

    // Residential buildings level 1-3
    this._generateResidentialBuildings();
    this._generateCommercialBuildings();
    this._generateIndustrialBuildings();
  }

  _generateResidentialBuildings() {
    const { tw, th } = this;

    // Level 1 — Small house
    let g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const h1 = 12;
    this._drawDiamond(g, 0, h1, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    // Small house box
    this._drawIsoBox(g, 14, 4, 36, 18, 10, COLORS.BUILDING_R1, 0x6da33e, 0x5c8c35);
    // Roof peak
    g.fillStyle(0xd32f2f, 1);
    g.beginPath();
    g.moveTo(32, -2);
    g.lineTo(50, 9);
    g.lineTo(32, 16);
    g.lineTo(14, 9);
    g.closePath();
    g.fillPath();
    // Door
    g.fillStyle(0x5d4037, 1);
    g.fillRect(29, 18, 5, 6);
    // Window
    g.fillStyle(0xbbdefb, 0.8);
    g.fillRect(38, 12, 4, 4);
    g.generateTexture('zone_residential_1', tw, th + h1);
    g.destroy();

    // Level 2 — Apartment
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const h2 = 24;
    this._drawDiamond(g, 0, h2, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    this._drawIsoBox(g, 10, 4, 44, 22, 22, COLORS.BUILDING_R2, 0x558b2f, 0x4a7a28);
    // Windows (grid)
    g.fillStyle(0xbbdefb, 0.8);
    for (let wy = 0; wy < 3; wy++) {
      g.fillRect(40, 10 + wy * 6, 4, 3);
      g.fillRect(47, 10 + wy * 6, 4, 3);
    }
    // Left windows
    for (let wy = 0; wy < 3; wy++) {
      g.fillRect(13, 14 + wy * 6, 4, 3);
      g.fillRect(20, 14 + wy * 6, 4, 3);
    }
    // Roof
    g.fillStyle(0x455a64, 1);
    this._drawDiamond(g, 10, 2, 44, 22, 0x546e7a);
    g.generateTexture('zone_residential_2', tw, th + h2);
    g.destroy();

    // Level 3 — Tall building
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const h3 = 44;
    this._drawDiamond(g, 0, h3, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    this._drawIsoBox(g, 12, 4, 40, 20, 42, COLORS.BUILDING_R3, 0x43762a, 0x3a6623);
    // Many windows
    g.fillStyle(0xbbdefb, 0.7);
    for (let wy = 0; wy < 7; wy++) {
      g.fillRect(38, 10 + wy * 5, 3, 3);
      g.fillRect(44, 10 + wy * 5, 3, 3);
      g.fillRect(50, 10 + wy * 5, 3, 3);
    }
    for (let wy = 0; wy < 7; wy++) {
      g.fillRect(14, 14 + wy * 5, 3, 3);
      g.fillRect(20, 14 + wy * 5, 3, 3);
    }
    // Roof
    g.fillStyle(0x37474f, 1);
    this._drawDiamond(g, 12, 2, 40, 20, 0x455a64);
    g.generateTexture('zone_residential_3', tw, th + h3);
    g.destroy();
  }

  _generateCommercialBuildings() {
    const { tw, th } = this;

    // Level 1 — Small shop
    let g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const h1 = 10;
    this._drawDiamond(g, 0, h1, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    this._drawIsoBox(g, 12, 3, 40, 20, 10, COLORS.BUILDING_C1, 0x1976d2, 0x1565c0);
    // Shop sign
    g.fillStyle(0xffd54f, 1);
    g.fillRect(32, 5, 16, 4);
    // Door
    g.fillStyle(0x90caf9, 0.9);
    g.fillRect(28, 10, 6, 6);
    g.generateTexture('zone_commercial_1', tw, th + h1);
    g.destroy();

    // Level 2 — Office
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const h2 = 28;
    this._drawDiamond(g, 0, h2, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    this._drawIsoBox(g, 8, 2, 48, 24, 28, COLORS.BUILDING_C2, 0x1565c0, 0x0d47a1);
    // Glass windows
    g.fillStyle(0x90caf9, 0.7);
    for (let wy = 0; wy < 5; wy++) {
      g.fillRect(38, 8 + wy * 5, 5, 3);
      g.fillRect(46, 8 + wy * 5, 5, 3);
    }
    for (let wy = 0; wy < 5; wy++) {
      g.fillRect(11, 14 + wy * 5, 5, 3);
      g.fillRect(19, 14 + wy * 5, 5, 3);
    }
    g.fillStyle(0x0d47a1, 1);
    this._drawDiamond(g, 8, 0, 48, 24, 0x1565c0);
    g.generateTexture('zone_commercial_2', tw, th + h2);
    g.destroy();

    // Level 3 — Skyscraper
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const h3 = 52;
    this._drawDiamond(g, 0, h3, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    this._drawIsoBox(g, 10, 2, 44, 22, 52, COLORS.BUILDING_C3, 0x0d47a1, 0x0a3570);
    // Glass curtain wall
    g.fillStyle(0x64b5f6, 0.6);
    for (let wy = 0; wy < 9; wy++) {
      g.fillRect(36, 8 + wy * 5, 4, 3);
      g.fillRect(43, 8 + wy * 5, 4, 3);
      g.fillRect(50, 8 + wy * 5, 4, 3);
    }
    for (let wy = 0; wy < 9; wy++) {
      g.fillRect(12, 14 + wy * 5, 4, 3);
      g.fillRect(19, 14 + wy * 5, 4, 3);
    }
    // Antenna
    g.lineStyle(2, 0x9e9e9e, 1);
    g.beginPath();
    g.moveTo(32, 2);
    g.lineTo(32, -8);
    g.strokePath();
    g.fillStyle(0xf44336, 1);
    g.fillCircle(32, -8, 2);
    g.fillStyle(0x0d47a1, 1);
    this._drawDiamond(g, 10, 0, 44, 22, 0x1565c0);
    g.generateTexture('zone_commercial_3', tw, th + h3);
    g.destroy();
  }

  _generateIndustrialBuildings() {
    const { tw, th } = this;

    // Level 1 — Small workshop
    let g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const h1 = 10;
    this._drawDiamond(g, 0, h1, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    this._drawIsoBox(g, 10, 3, 44, 22, 10, COLORS.BUILDING_I1, 0xe65100, 0xd84315);
    // Large door
    g.fillStyle(0x5d4037, 1);
    g.fillRect(28, 10, 10, 6);
    g.generateTexture('zone_industrial_1', tw, th + h1);
    g.destroy();

    // Level 2 — Factory
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const h2 = 22;
    this._drawDiamond(g, 0, h2, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    this._drawIsoBox(g, 6, 4, 52, 26, 20, COLORS.BUILDING_I2, 0xd84315, 0xbf360c);
    // Chimney
    g.fillStyle(0x795548, 1);
    g.fillRect(44, -4, 6, 12);
    // Smoke puffs
    g.fillStyle(0xbdbdbd, 0.5);
    g.fillCircle(47, -6, 4);
    g.fillCircle(49, -10, 3);
    g.fillCircle(46, -13, 2);
    // Door
    g.fillStyle(0x5d4037, 1);
    g.fillRect(26, 16, 12, 10);
    g.fillStyle(0xe65100, 1);
    this._drawDiamond(g, 6, 2, 52, 26, 0xfb8c00);
    g.generateTexture('zone_industrial_2', tw, th + h2);
    g.destroy();

    // Level 3 — Large industrial complex
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const h3 = 34;
    this._drawDiamond(g, 0, h3, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    this._drawIsoBox(g, 4, 6, 56, 28, 30, COLORS.BUILDING_I3, 0xbf360c, 0x9e2b07);
    // Two chimneys
    g.fillStyle(0x795548, 1);
    g.fillRect(40, -6, 5, 16);
    g.fillRect(50, -2, 5, 12);
    // Smoke
    g.fillStyle(0xbdbdbd, 0.5);
    g.fillCircle(42, -8, 4);
    g.fillCircle(44, -13, 3);
    g.fillCircle(52, -4, 3);
    g.fillCircle(54, -8, 2);
    g.fillStyle(0xbf360c, 1);
    this._drawDiamond(g, 4, 4, 56, 28, 0xef6c00);
    g.generateTexture('zone_industrial_3', tw, th + h3);
    g.destroy();
  }

  // ── Infrastructure ──
  _generateInfrastructure() {
    const { tw, th } = this;

    // Road
    let g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    this._drawDiamond(g, 0, 0, tw, th, COLORS.ROAD);
    // Center line
    g.lineStyle(1, COLORS.ROAD_MARKING, 0.4);
    g.beginPath();
    g.moveTo(tw * 0.35, th * 0.35);
    g.lineTo(tw * 0.65, th * 0.65);
    g.strokePath();
    g.generateTexture('road', tw, th);
    g.destroy();

    // Power line
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const plH = 16;
    this._drawDiamond(g, 0, plH, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    // Pole
    g.fillStyle(COLORS.POWER_POLE, 1);
    g.fillRect(30, 2, 4, plH + 4);
    // Cross arm
    g.fillRect(24, 4, 16, 2);
    // Wires
    g.lineStyle(1, COLORS.POWER_LINE, 0.8);
    g.beginPath();
    g.moveTo(24, 5);
    g.lineTo(8, plH);
    g.strokePath();
    g.beginPath();
    g.moveTo(40, 5);
    g.lineTo(56, plH);
    g.strokePath();
    g.generateTexture('power_line', tw, th + plH);
    g.destroy();

    // Water pipe (semi-transparent overlay)
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    this._drawDiamond(g, 0, 0, tw, th, COLORS.WATER_PIPE);
    // Pipe lines
    g.lineStyle(3, 0x00acc1, 0.8);
    g.beginPath();
    g.moveTo(tw / 2, 2);
    g.lineTo(tw / 2, th - 2);
    g.strokePath();
    g.beginPath();
    g.moveTo(4, th / 2);
    g.lineTo(tw - 4, th / 2);
    g.strokePath();
    g.generateTexture('water_pipe', tw, th);
    g.destroy();
  }

  // ── Special Buildings ──
  _generateSpecialBuildings() {
    const { tw, th } = this;

    // Coal Power Plant (2x2 visual but 1 tile in grid)
    let g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const cH = 28;
    this._drawDiamond(g, 0, cH, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    // Main building
    this._drawIsoBox(g, 6, 6, 52, 26, 24, COLORS.COAL_PLANT, 0x424242, 0x373737);
    // Chimney stack
    g.fillStyle(0x795548, 1);
    g.fillRect(42, -8, 8, 18);
    g.fillRect(34, -4, 6, 14);
    // Smoke
    g.fillStyle(0x9e9e9e, 0.6);
    g.fillCircle(46, -12, 5);
    g.fillCircle(48, -18, 4);
    g.fillCircle(45, -24, 3);
    g.fillCircle(37, -8, 4);
    g.fillCircle(39, -14, 3);
    // Roof
    g.fillStyle(0x424242, 1);
    this._drawDiamond(g, 6, 4, 52, 26, 0x616161);
    g.generateTexture('coal_plant', tw, th + cH);
    g.destroy();

    // Solar Power Plant
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const sH = 10;
    this._drawDiamond(g, 0, sH, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    // Solar panels (tilted diamonds)
    g.fillStyle(0x1a237e, 1);
    // Panel 1
    g.beginPath();
    g.moveTo(12, 4);
    g.lineTo(30, 2);
    g.lineTo(30, 10);
    g.lineTo(12, 12);
    g.closePath();
    g.fillPath();
    // Panel 2
    g.beginPath();
    g.moveTo(34, 2);
    g.lineTo(52, 4);
    g.lineTo(52, 12);
    g.lineTo(34, 10);
    g.closePath();
    g.fillPath();
    // Panel grid lines
    g.lineStyle(0.5, 0x42a5f5, 0.6);
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(12 + i * 6, 4 + i * 0.3);
      g.lineTo(12 + i * 6, 12 - i * 0.3);
      g.strokePath();
    }
    // Panel shine
    g.fillStyle(0x42a5f5, 0.3);
    g.fillRect(14, 5, 8, 3);
    g.fillRect(36, 5, 8, 3);
    g.generateTexture('solar_plant', tw, th + sH);
    g.destroy();

    // Water Pump
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const wpH = 14;
    this._drawDiamond(g, 0, wpH, tw, th, COLORS.WATER);
    // Pump building
    this._drawIsoBox(g, 16, 4, 32, 16, 12, COLORS.WATER_PUMP, 0x0277bd, 0x01579b);
    // Pipe coming out
    g.fillStyle(0x00838f, 1);
    g.fillRect(30, 10, 4, 10);
    // Water droplet
    g.fillStyle(0x4fc3f7, 0.8);
    g.fillCircle(32, 2, 3);
    g.generateTexture('water_pump', tw, th + wpH);
    g.destroy();

    // Police Station
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const psH = 18;
    this._drawDiamond(g, 0, psH, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    this._drawIsoBox(g, 8, 4, 48, 24, 16, COLORS.POLICE, 0x1a237e, 0x0d1642);
    // Badge/Star
    g.fillStyle(0xffd54f, 1);
    g.fillCircle(32, 10, 4);
    // Door
    g.fillStyle(0x90caf9, 0.7);
    g.fillRect(28, 16, 7, 7);
    // Roof
    g.fillStyle(0x1a237e, 1);
    this._drawDiamond(g, 8, 2, 48, 24, 0x283593);
    g.generateTexture('police_station', tw, th + psH);
    g.destroy();

    // Fire Station
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const fsH = 18;
    this._drawDiamond(g, 0, fsH, tw, th, COLORS.GRASS, COLORS.GRASS_DARK);
    this._drawIsoBox(g, 8, 4, 48, 24, 16, COLORS.FIRE, 0xb71c1c, 0x8e1515);
    // Garage door
    g.fillStyle(0x212121, 1);
    g.fillRect(24, 14, 14, 10);
    // Red light
    g.fillStyle(0xff5252, 1);
    g.fillCircle(32, 8, 3);
    // Roof
    g.fillStyle(0xb71c1c, 1);
    this._drawDiamond(g, 8, 2, 48, 24, 0xc62828);
    g.generateTexture('fire_station', tw, th + fsH);
    g.destroy();

    // Park
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const pkH = 20;
    this._drawDiamond(g, 0, pkH, tw, th, COLORS.PARK);
    // Trees
    // Tree 1
    g.fillStyle(0x795548, 1);
    g.fillRect(18, 8, 3, 14);
    g.fillStyle(COLORS.PARK_TREE, 1);
    g.fillCircle(19, 6, 7);
    g.fillStyle(0x2e7d32, 0.7);
    g.fillCircle(21, 4, 5);
    // Tree 2
    g.fillStyle(0x795548, 1);
    g.fillRect(42, 10, 3, 12);
    g.fillStyle(COLORS.PARK_TREE, 1);
    g.fillCircle(43, 8, 6);
    g.fillStyle(0x2e7d32, 0.7);
    g.fillCircle(45, 6, 4);
    // Bench
    g.fillStyle(0x795548, 1);
    g.fillRect(28, 18, 10, 2);
    g.fillRect(28, 20, 2, 3);
    g.fillRect(36, 20, 2, 3);
    // Flowers
    g.fillStyle(0xf44336, 1);
    g.fillCircle(32, 14, 2);
    g.fillStyle(0xffeb3b, 1);
    g.fillCircle(36, 16, 1.5);
    g.fillStyle(0xe91e63, 1);
    g.fillCircle(28, 15, 1.5);
    g.generateTexture('park', tw, th + pkH);
    g.destroy();
  }

  // ── Indicators ──
  _generateIndicators() {
    const { tw, th } = this;

    // Unpowered indicator (lightning bolt)
    let g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(COLORS.UNPOWERED, 0.9);
    g.beginPath();
    g.moveTo(8, 0);
    g.lineTo(3, 7);
    g.lineTo(7, 7);
    g.lineTo(4, 14);
    g.lineTo(11, 5);
    g.lineTo(7, 5);
    g.lineTo(10, 0);
    g.closePath();
    g.fillPath();
    g.generateTexture('indicator_no_power', 14, 14);
    g.destroy();

    // No water indicator (droplet with X)
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(COLORS.NO_WATER, 0.9);
    g.fillCircle(7, 9, 5);
    g.beginPath();
    g.moveTo(7, 1);
    g.lineTo(3, 8);
    g.lineTo(11, 8);
    g.closePath();
    g.fillPath();
    // X
    g.lineStyle(2, 0xffffff, 1);
    g.beginPath();
    g.moveTo(4, 6);
    g.lineTo(10, 12);
    g.strokePath();
    g.beginPath();
    g.moveTo(10, 6);
    g.lineTo(4, 12);
    g.strokePath();
    g.generateTexture('indicator_no_water', 14, 14);
    g.destroy();

    // Selection highlight
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    g.lineStyle(2, 0xffffff, 0.8);
    g.beginPath();
    g.moveTo(tw / 2, 1);
    g.lineTo(tw - 1, th / 2);
    g.lineTo(tw / 2, th - 1);
    g.lineTo(1, th / 2);
    g.closePath();
    g.strokePath();
    g.generateTexture('tile_highlight', tw, th);
    g.destroy();

    // Valid placement highlight
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x4caf50, 0.3);
    g.beginPath();
    g.moveTo(tw / 2, 0);
    g.lineTo(tw, th / 2);
    g.lineTo(tw / 2, th);
    g.lineTo(0, th / 2);
    g.closePath();
    g.fillPath();
    g.lineStyle(2, 0x4caf50, 0.7);
    g.beginPath();
    g.moveTo(tw / 2, 1);
    g.lineTo(tw - 1, th / 2);
    g.lineTo(tw / 2, th - 1);
    g.lineTo(1, th / 2);
    g.closePath();
    g.strokePath();
    g.generateTexture('tile_valid', tw, th);
    g.destroy();

    // Invalid placement highlight
    g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xf44336, 0.3);
    g.beginPath();
    g.moveTo(tw / 2, 0);
    g.lineTo(tw, th / 2);
    g.lineTo(tw / 2, th);
    g.lineTo(0, th / 2);
    g.closePath();
    g.fillPath();
    g.lineStyle(2, 0xf44336, 0.7);
    g.beginPath();
    g.moveTo(tw / 2, 1);
    g.lineTo(tw - 1, th / 2);
    g.lineTo(tw / 2, th - 1);
    g.lineTo(1, th / 2);
    g.closePath();
    g.strokePath();
    g.generateTexture('tile_invalid', tw, th);
    g.destroy();
  }

  // ── UI elements ──
  _generateUI() {
    // Minimap background
    let g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(COLORS.UI_PANEL, 0.9);
    g.fillRoundedRect(0, 0, 160, 160, 8);
    g.lineStyle(2, COLORS.UI_ACCENT, 1);
    g.strokeRoundedRect(0, 0, 160, 160, 8);
    g.generateTexture('ui_minimap_bg', 160, 160);
    g.destroy();
  }
}
