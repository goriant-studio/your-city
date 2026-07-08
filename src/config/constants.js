// ── Isometric Tile Dimensions ──
export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;
export const TILE_DEPTH = 16; // Visual height for 3D effect

// ── Map Size ──
export const MAP_COLS = 50;
export const MAP_ROWS = 50;

// ── Camera ──
export const CAMERA_ZOOM_MIN = 0.3;
export const CAMERA_ZOOM_MAX = 2.0;
export const CAMERA_ZOOM_STEP = 0.1;
export const CAMERA_PAN_SPEED = 10;

// ── Game Speed (ms per tick) ──
export const SPEED = {
  PAUSED: 0,
  NORMAL: 2000,
  FAST: 1000,
  ULTRA: 400,
};

// ── Starting Values ──
export const STARTING_FUNDS = 20000;
export const DEFAULT_TAX_RATE = 7; // percent

// ── Zone Growth ──
export const ROAD_RANGE = 3;         // Zones must be within 3 tiles of road
export const MAX_ZONE_LEVEL = 3;
export const GROWTH_CHANCE = 0.15;   // Per-tick chance of growth if conditions met
export const DECLINE_CHANCE = 0.08;  // Per-tick chance of decline if conditions not met

// ── Power ──
export const POWER_PER_TILE = 1;     // MW consumed per developed tile
export const COAL_POWER_OUTPUT = 200; // MW
export const SOLAR_POWER_OUTPUT = 50; // MW

// ── Service Radius ──
export const POLICE_RADIUS = 10;
export const FIRE_RADIUS = 10;
export const PARK_RADIUS = 5;

// ── Costs ──
export const COSTS = {
  // Zones (per tile)
  ZONE_RESIDENTIAL: 100,
  ZONE_COMMERCIAL: 100,
  ZONE_INDUSTRIAL: 100,

  // Infrastructure
  ROAD: 10,
  POWER_LINE: 5,
  WATER_PIPE: 5,

  // Buildings
  COAL_PLANT: 4000,
  SOLAR_PLANT: 6000,
  WATER_PUMP: 1500,
  POLICE_STATION: 3000,
  FIRE_STATION: 3000,
  PARK: 500,

  // Demolish
  BULLDOZE: 1,

  // Monthly maintenance
  MAINTENANCE: {
    ROAD: 1,
    COAL_PLANT: 50,
    SOLAR_PLANT: 20,
    WATER_PUMP: 20,
    POLICE_STATION: 30,
    FIRE_STATION: 30,
  }
};

// ── Population per zone level ──
export const POPULATION_PER_LEVEL = {
  residential: [0, 10, 40, 100],
  commercial: [0, 5, 20, 50],
  industrial: [0, 8, 25, 60],
};

// ── Tax revenue per population ──
export const TAX_PER_CAPITA = {
  residential: 0.5,
  commercial: 0.8,
  industrial: 0.6,
};

// ── Cell Types ──
export const CELL_TYPES = {
  EMPTY: 'empty',
  WATER_TERRAIN: 'water_terrain',
  ZONE_RESIDENTIAL: 'zone_residential',
  ZONE_COMMERCIAL: 'zone_commercial',
  ZONE_INDUSTRIAL: 'zone_industrial',
  ROAD: 'road',
  POWER_LINE: 'power_line',
  WATER_PIPE: 'water_pipe',
  COAL_PLANT: 'coal_plant',
  SOLAR_PLANT: 'solar_plant',
  WATER_PUMP: 'water_pump',
  POLICE_STATION: 'police_station',
  FIRE_STATION: 'fire_station',
  PARK: 'park',
};

// ── Tool modes ──
export const TOOLS = {
  SELECT: 'select',
  BULLDOZE: 'bulldoze',
  ZONE_RESIDENTIAL: 'zone_residential',
  ZONE_COMMERCIAL: 'zone_commercial',
  ZONE_INDUSTRIAL: 'zone_industrial',
  ROAD: 'road',
  POWER_LINE: 'power_line',
  WATER_PIPE: 'water_pipe',
  COAL_PLANT: 'coal_plant',
  SOLAR_PLANT: 'solar_plant',
  WATER_PUMP: 'water_pump',
  POLICE_STATION: 'police_station',
  FIRE_STATION: 'fire_station',
  PARK: 'park',
};

// ── Colors (hex) ──
export const COLORS = {
  GRASS: 0x4a8c3f,
  GRASS_LIGHT: 0x5da84e,
  GRASS_DARK: 0x3b7232,
  WATER: 0x2980b9,
  WATER_LIGHT: 0x3498db,
  ROAD: 0x555555,
  ROAD_MARKING: 0xcccccc,

  ZONE_R: 0x27ae60,
  ZONE_R_LIGHT: 0x2ecc71,
  ZONE_C: 0x2980b9,
  ZONE_C_LIGHT: 0x3498db,
  ZONE_I: 0xf39c12,
  ZONE_I_LIGHT: 0xe67e22,

  BUILDING_R1: 0x8bc34a,
  BUILDING_R2: 0x689f38,
  BUILDING_R3: 0x558b2f,
  BUILDING_C1: 0x42a5f5,
  BUILDING_C2: 0x1e88e5,
  BUILDING_C3: 0x1565c0,
  BUILDING_I1: 0xffa726,
  BUILDING_I2: 0xfb8c00,
  BUILDING_I3: 0xef6c00,

  COAL_PLANT: 0x616161,
  SOLAR_PLANT: 0x1565c0,
  WATER_PUMP: 0x0288d1,
  POLICE: 0x283593,
  FIRE: 0xc62828,
  PARK: 0x33691e,
  PARK_TREE: 0x1b5e20,

  POWER_LINE: 0x9e9e9e,
  POWER_POLE: 0x795548,
  WATER_PIPE: 0x0097a7,

  UNPOWERED: 0xff5252,
  NO_WATER: 0xffab40,

  UI_BG: 0x1a1a2e,
  UI_PANEL: 0x16213e,
  UI_ACCENT: 0x0f3460,
  UI_HIGHLIGHT: 0xe94560,
  UI_TEXT: 0xf0f0f0,
};
