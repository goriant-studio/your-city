import { CELL_TYPES, COAL_POWER_OUTPUT, SOLAR_POWER_OUTPUT, POWER_PER_TILE } from '../config/constants.js';
import { CityGrid } from './CityGrid.js';

/**
 * PowerSystem — BFS flood-fill power distribution from power plants
 * through power lines and adjacent buildings.
 */
export class PowerSystem {
  constructor(grid) {
    this.grid = grid;
    this.totalCapacity = 0;
    this.totalDemand = 0;
  }

  /** Recalculate power for entire grid using BFS */
  update() {
    // Reset all powered states
    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        this.grid.cells[row][col].powered = false;
      }
    }

    // Find all power sources
    const sources = [];
    this.totalCapacity = 0;

    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        const cell = this.grid.cells[row][col];
        if (cell.type === CELL_TYPES.COAL_PLANT) {
          sources.push(cell);
          this.totalCapacity += COAL_POWER_OUTPUT;
        } else if (cell.type === CELL_TYPES.SOLAR_PLANT) {
          sources.push(cell);
          this.totalCapacity += SOLAR_POWER_OUTPUT;
        }
      }
    }

    // BFS from each power source
    const visited = new Set();
    const queue = [];

    for (const source of sources) {
      const key = `${source.col},${source.row}`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push(source);
        source.powered = true;
      }
    }

    while (queue.length > 0) {
      const current = queue.shift();
      const neighbors = this.grid.getNeighbors(current.col, current.row);

      for (const neighbor of neighbors) {
        const key = `${neighbor.col},${neighbor.row}`;
        if (visited.has(key)) continue;

        // Power flows through anything that conducts power
        if (CityGrid.conductsPower(neighbor.type)) {
          visited.add(key);
          neighbor.powered = true;
          queue.push(neighbor);
        }
      }
    }

    // Calculate total demand
    this.totalDemand = 0;
    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        const cell = this.grid.cells[row][col];
        if (CityGrid.isZone(cell.type) || cell.type === CELL_TYPES.POLICE_STATION
          || cell.type === CELL_TYPES.FIRE_STATION) {
          this.totalDemand += POWER_PER_TILE;
        }
      }
    }
  }

  /** Check if there's enough power capacity */
  hasEnoughPower() {
    return this.totalCapacity >= this.totalDemand;
  }
}
