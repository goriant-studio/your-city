import {
  CELL_TYPES, POLICE_RADIUS, FIRE_RADIUS, PARK_RADIUS,
  POPULATION_PER_LEVEL
} from '../config/constants.js';

/**
 * PopulationSystem — Tracks population, satisfaction, pollution,
 * crime, and service coverage.
 */
export class PopulationSystem {
  constructor(grid) {
    this.grid = grid;
    this.totalPopulation = 0;
    this.satisfaction = 50; // 0-100
  }

  /** Run population update tick */
  update() {
    this._updateServiceCoverage();
    this._updatePollution();
    this._calculatePopulation();
    this._calculateSatisfaction();
  }

  _updateServiceCoverage() {
    // Reset
    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        this.grid.cells[row][col].hasPolice = false;
        this.grid.cells[row][col].hasFire = false;
      }
    }

    // Police stations
    const policeStations = this.grid.getCellsOfType(CELL_TYPES.POLICE_STATION);
    for (const station of policeStations) {
      this._applyRadius(station.col, station.row, POLICE_RADIUS, 'hasPolice');
    }

    // Fire stations
    const fireStations = this.grid.getCellsOfType(CELL_TYPES.FIRE_STATION);
    for (const station of fireStations) {
      this._applyRadius(station.col, station.row, FIRE_RADIUS, 'hasFire');
    }

    // Parks increase land value
    const parks = this.grid.getCellsOfType(CELL_TYPES.PARK);
    for (const park of parks) {
      for (let dr = -PARK_RADIUS; dr <= PARK_RADIUS; dr++) {
        for (let dc = -PARK_RADIUS; dc <= PARK_RADIUS; dc++) {
          if (Math.abs(dr) + Math.abs(dc) > PARK_RADIUS) continue;
          const cell = this.grid.getCell(park.col + dc, park.row + dr);
          if (cell) {
            cell.landValue = Math.min(100, cell.landValue + 5);
          }
        }
      }
    }
  }

  _applyRadius(centerCol, centerRow, radius, property) {
    for (let dr = -radius; dr <= radius; dr++) {
      for (let dc = -radius; dc <= radius; dc++) {
        if (Math.abs(dr) + Math.abs(dc) > radius) continue;
        const cell = this.grid.getCell(centerCol + dc, centerRow + dr);
        if (cell) {
          cell[property] = true;
        }
      }
    }
  }

  _updatePollution() {
    // Industrial zones create pollution
    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        const cell = this.grid.cells[row][col];
        if (cell.type === CELL_TYPES.ZONE_INDUSTRIAL && cell.level > 0) {
          // Spread pollution to neighbors
          const neighbors = this.grid.getNeighbors8(col, row);
          for (const n of neighbors) {
            n.pollution = Math.min(100, n.pollution + cell.level * 3);
          }
          cell.pollution = Math.min(100, cell.pollution + cell.level * 5);
        }
        if (cell.type === CELL_TYPES.COAL_PLANT) {
          const neighbors = this.grid.getNeighbors8(col, row);
          for (const n of neighbors) {
            n.pollution = Math.min(100, n.pollution + 10);
          }
          cell.pollution = Math.min(100, cell.pollution + 20);
        }

        // Natural decay
        if (cell.type !== CELL_TYPES.ZONE_INDUSTRIAL && cell.type !== CELL_TYPES.COAL_PLANT) {
          cell.pollution = Math.max(0, cell.pollution - 2);
        }
      }
    }
  }

  _calculatePopulation() {
    let total = 0;
    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        const cell = this.grid.cells[row][col];
        if (cell.type === CELL_TYPES.ZONE_RESIDENTIAL) {
          total += POPULATION_PER_LEVEL.residential[cell.level] || 0;
        }
      }
    }
    this.totalPopulation = total;
  }

  _calculateSatisfaction() {
    if (this.totalPopulation === 0) {
      this.satisfaction = 50;
      return;
    }

    let totalSat = 0;
    let count = 0;

    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        const cell = this.grid.cells[row][col];
        if (cell.type !== CELL_TYPES.ZONE_RESIDENTIAL || cell.level === 0) continue;

        let sat = 50;
        if (cell.powered) sat += 15;
        if (cell.watered) sat += 10;
        if (cell.hasPolice) sat += 10;
        if (cell.hasFire) sat += 5;
        sat -= cell.pollution * 0.3;
        sat += (cell.landValue - 50) * 0.2;

        totalSat += Math.max(0, Math.min(100, sat));
        count++;
      }
    }

    this.satisfaction = count > 0 ? Math.round(totalSat / count) : 50;
  }
}
