import {
  MAP_COLS, MAP_ROWS, TILE_WIDTH, TILE_HEIGHT,
  CELL_TYPES, ROAD_RANGE, COSTS
} from '../config/constants.js';

/**
 * CityGrid — Core 50×50 grid data structure.
 * Manages cell state, coordinate conversion, and neighbor queries.
 */
export class CityGrid {
  constructor() {
    this.cols = MAP_COLS;
    this.rows = MAP_ROWS;
    this.cells = [];
    this._init();
  }

  _init() {
    for (let row = 0; row < this.rows; row++) {
      this.cells[row] = [];
      for (let col = 0; col < this.cols; col++) {
        this.cells[row][col] = this._createEmptyCell(col, row);
      }
    }
    // Generate some water features
    this._generateWater();
  }

  _createEmptyCell(col, row) {
    return {
      col,
      row,
      type: CELL_TYPES.EMPTY,
      level: 0,         // Zone development level (0-3)
      powered: false,
      watered: false,
      roadAccess: false, // Has road within ROAD_RANGE
      population: 0,
      pollution: 0,
      landValue: 50,
      crimeRate: 0,
      fireRisk: 0,
      hasPolice: false,
      hasFire: false,
    };
  }

  _generateWater() {
    // Create a river going across the map
    const riverStart = Math.floor(this.cols * 0.3);
    let currentCol = riverStart;

    for (let row = 0; row < this.rows; row++) {
      // Meander
      currentCol += Math.floor(Math.random() * 3) - 1;
      currentCol = Math.max(2, Math.min(this.cols - 3, currentCol));

      for (let w = -1; w <= 1; w++) {
        const c = currentCol + w;
        if (c >= 0 && c < this.cols) {
          this.cells[row][c].type = CELL_TYPES.WATER_TERRAIN;
        }
      }
    }

    // Small lake
    const lakeRow = Math.floor(this.rows * 0.6);
    const lakeCol = Math.floor(this.cols * 0.7);
    for (let dr = -3; dr <= 3; dr++) {
      for (let dc = -3; dc <= 3; dc++) {
        if (dr * dr + dc * dc <= 10) {
          const r = lakeRow + dr;
          const c = lakeCol + dc;
          if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
            this.cells[r][c].type = CELL_TYPES.WATER_TERRAIN;
          }
        }
      }
    }
  }

  /** Get cell at grid position, or null if out of bounds */
  getCell(col, row) {
    if (col < 0 || col >= this.cols || row < 0 || row >= this.rows) return null;
    return this.cells[row][col];
  }

  /** Get 4-directional neighbors */
  getNeighbors(col, row) {
    const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    return dirs
      .map(([dc, dr]) => this.getCell(col + dc, row + dr))
      .filter(c => c !== null);
  }

  /** Get 8-directional neighbors */
  getNeighbors8(col, row) {
    const dirs = [
      [-1, -1], [0, -1], [1, -1],
      [-1, 0],           [1, 0],
      [-1, 1],  [0, 1],  [1, 1]
    ];
    return dirs
      .map(([dc, dr]) => this.getCell(col + dc, row + dr))
      .filter(c => c !== null);
  }

  /** Check if a cell can be built on */
  canBuild(col, row) {
    const cell = this.getCell(col, row);
    if (!cell) return false;
    return cell.type === CELL_TYPES.EMPTY;
  }

  /** Check if a cell is a water terrain */
  isWater(col, row) {
    const cell = this.getCell(col, row);
    if (!cell) return false;
    return cell.type === CELL_TYPES.WATER_TERRAIN;
  }

  /** Place a building/zone */
  placeBuilding(col, row, type) {
    const cell = this.getCell(col, row);
    if (!cell) return false;

    // Water pump can go on water
    if (type === CELL_TYPES.WATER_PUMP) {
      if (cell.type !== CELL_TYPES.WATER_TERRAIN && cell.type !== CELL_TYPES.EMPTY) return false;
    } else if (type === CELL_TYPES.WATER_PIPE) {
      // Water pipe can go anywhere that has something
      // Actually pipes go on empty or under existing buildings
    } else {
      if (cell.type !== CELL_TYPES.EMPTY) return false;
    }

    cell.type = type;
    cell.level = 0;
    return true;
  }

  /** Remove building (bulldoze) */
  bulldoze(col, row) {
    const cell = this.getCell(col, row);
    if (!cell) return false;
    if (cell.type === CELL_TYPES.WATER_TERRAIN) return false; // Can't bulldoze water

    cell.type = CELL_TYPES.EMPTY;
    cell.level = 0;
    cell.powered = false;
    cell.watered = false;
    cell.roadAccess = false;
    cell.population = 0;
    return true;
  }

  /** Check if a cell has road access (road within ROAD_RANGE tiles) */
  updateRoadAccess(col, row) {
    const cell = this.getCell(col, row);
    if (!cell) return;

    cell.roadAccess = false;
    for (let dr = -ROAD_RANGE; dr <= ROAD_RANGE; dr++) {
      for (let dc = -ROAD_RANGE; dc <= ROAD_RANGE; dc++) {
        if (Math.abs(dr) + Math.abs(dc) > ROAD_RANGE) continue;
        const neighbor = this.getCell(col + dc, row + dr);
        if (neighbor && neighbor.type === CELL_TYPES.ROAD) {
          cell.roadAccess = true;
          return;
        }
      }
    }
  }

  /** Update road access for all cells */
  updateAllRoadAccess() {
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        this.updateRoadAccess(col, row);
      }
    }
  }

  /** Convert grid coords to isometric screen coords */
  gridToScreen(col, row) {
    const x = (col - row) * (TILE_WIDTH / 2);
    const y = (col + row) * (TILE_HEIGHT / 2);
    return { x, y };
  }

  /** Convert screen coords to grid coords */
  screenToGrid(screenX, screenY) {
    const col = Math.floor(
      (screenX / (TILE_WIDTH / 2) + screenY / (TILE_HEIGHT / 2)) / 2
    );
    const row = Math.floor(
      (screenY / (TILE_HEIGHT / 2) - screenX / (TILE_WIDTH / 2)) / 2
    );
    return { col, row };
  }

  /** Check if grid position is in bounds */
  inBounds(col, row) {
    return col >= 0 && col < this.cols && row >= 0 && row < this.rows;
  }

  /** Get all cells of a given type */
  getCellsOfType(type) {
    const results = [];
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        if (this.cells[row][col].type === type) {
          results.push(this.cells[row][col]);
        }
      }
    }
    return results;
  }

  /** Check if type is a zone */
  static isZone(type) {
    return type === CELL_TYPES.ZONE_RESIDENTIAL
      || type === CELL_TYPES.ZONE_COMMERCIAL
      || type === CELL_TYPES.ZONE_INDUSTRIAL;
  }

  /** Check if type conducts power */
  static conductsPower(type) {
    return type !== CELL_TYPES.EMPTY
      && type !== CELL_TYPES.WATER_TERRAIN
      && type !== CELL_TYPES.WATER_PIPE;
  }

  /** Check if type is a power source */
  static isPowerSource(type) {
    return type === CELL_TYPES.COAL_PLANT || type === CELL_TYPES.SOLAR_PLANT;
  }

  /** Get the cost to place a building type */
  static getCost(type) {
    const costMap = {
      [CELL_TYPES.ZONE_RESIDENTIAL]: COSTS.ZONE_RESIDENTIAL,
      [CELL_TYPES.ZONE_COMMERCIAL]: COSTS.ZONE_COMMERCIAL,
      [CELL_TYPES.ZONE_INDUSTRIAL]: COSTS.ZONE_INDUSTRIAL,
      [CELL_TYPES.ROAD]: COSTS.ROAD,
      [CELL_TYPES.POWER_LINE]: COSTS.POWER_LINE,
      [CELL_TYPES.WATER_PIPE]: COSTS.WATER_PIPE,
      [CELL_TYPES.COAL_PLANT]: COSTS.COAL_PLANT,
      [CELL_TYPES.SOLAR_PLANT]: COSTS.SOLAR_PLANT,
      [CELL_TYPES.WATER_PUMP]: COSTS.WATER_PUMP,
      [CELL_TYPES.POLICE_STATION]: COSTS.POLICE_STATION,
      [CELL_TYPES.FIRE_STATION]: COSTS.FIRE_STATION,
      [CELL_TYPES.PARK]: COSTS.PARK,
    };
    return costMap[type] || 0;
  }
}
