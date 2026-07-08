import { CELL_TYPES } from '../config/constants.js';

/**
 * WaterSystem — BFS flood-fill water distribution from water pumps
 * through water pipes and adjacent buildings.
 */
export class WaterSystem {
  constructor(grid) {
    this.grid = grid;
    this.totalCapacity = 0;
    this.totalDemand = 0;
  }

  /** Recalculate water for entire grid using BFS */
  update() {
    // Reset all watered states
    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        this.grid.cells[row][col].watered = false;
      }
    }

    // Find all water pumps
    const sources = [];
    this.totalCapacity = 0;

    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        const cell = this.grid.cells[row][col];
        if (cell.type === CELL_TYPES.WATER_PUMP) {
          sources.push(cell);
          this.totalCapacity += 100; // Each pump supplies 100 units
        }
      }
    }

    // BFS from each water pump
    const visited = new Set();
    const queue = [];

    for (const source of sources) {
      const key = `${source.col},${source.row}`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push(source);
        source.watered = true;
      }
    }

    while (queue.length > 0) {
      const current = queue.shift();
      const neighbors = this.grid.getNeighbors(current.col, current.row);

      for (const neighbor of neighbors) {
        const key = `${neighbor.col},${neighbor.row}`;
        if (visited.has(key)) continue;

        // Water flows through pipes and buildings (not empty, not water terrain, not power lines)
        if (this._conductsWater(neighbor.type)) {
          visited.add(key);
          neighbor.watered = true;
          queue.push(neighbor);
        }
      }
    }

    // Calculate demand
    this.totalDemand = 0;
    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        const cell = this.grid.cells[row][col];
        if (this._needsWater(cell.type)) {
          this.totalDemand += 1;
        }
      }
    }
  }

  _conductsWater(type) {
    return type === CELL_TYPES.WATER_PIPE
      || type === CELL_TYPES.ZONE_RESIDENTIAL
      || type === CELL_TYPES.ZONE_COMMERCIAL
      || type === CELL_TYPES.ZONE_INDUSTRIAL
      || type === CELL_TYPES.ROAD
      || type === CELL_TYPES.POLICE_STATION
      || type === CELL_TYPES.FIRE_STATION
      || type === CELL_TYPES.PARK
      || type === CELL_TYPES.COAL_PLANT
      || type === CELL_TYPES.SOLAR_PLANT;
  }

  _needsWater(type) {
    return type === CELL_TYPES.ZONE_RESIDENTIAL
      || type === CELL_TYPES.ZONE_COMMERCIAL
      || type === CELL_TYPES.ZONE_INDUSTRIAL
      || type === CELL_TYPES.POLICE_STATION
      || type === CELL_TYPES.FIRE_STATION;
  }
}
