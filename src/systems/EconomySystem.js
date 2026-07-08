import {
  STARTING_FUNDS, DEFAULT_TAX_RATE, COSTS,
  POPULATION_PER_LEVEL, TAX_PER_CAPITA, CELL_TYPES
} from '../config/constants.js';
import { CityGrid } from './CityGrid.js';

/**
 * EconomySystem — Manages budget, taxes, income, and expenses.
 */
export class EconomySystem {
  constructor(grid) {
    this.grid = grid;
    this.funds = STARTING_FUNDS;
    this.taxRate = DEFAULT_TAX_RATE;
    this.monthlyIncome = 0;
    this.monthlyExpenses = 0;
    this.monthlyProfit = 0;
    this.totalPopulation = 0;

    // History for graphs
    this.history = [];
  }

  /** Attempt to spend money. Returns true if successful. */
  spend(amount) {
    if (this.funds >= amount) {
      this.funds -= amount;
      return true;
    }
    return false;
  }

  /** Add funds */
  addFunds(amount) {
    this.funds += amount;
  }

  /** Calculate and apply monthly budget tick */
  monthlyTick() {
    this.monthlyIncome = this._calculateIncome();
    this.monthlyExpenses = this._calculateExpenses();
    this.monthlyProfit = this.monthlyIncome - this.monthlyExpenses;
    this.funds += this.monthlyProfit;

    // Track history
    this.history.push({
      funds: this.funds,
      income: this.monthlyIncome,
      expenses: this.monthlyExpenses,
      population: this.totalPopulation,
    });
    if (this.history.length > 120) this.history.shift(); // Keep last 120 months
  }

  _calculateIncome() {
    let income = 0;
    const taxMultiplier = this.taxRate / 100;

    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        const cell = this.grid.cells[row][col];

        if (cell.type === CELL_TYPES.ZONE_RESIDENTIAL && cell.level > 0) {
          const pop = POPULATION_PER_LEVEL.residential[cell.level] || 0;
          income += pop * TAX_PER_CAPITA.residential * taxMultiplier;
        }
        if (cell.type === CELL_TYPES.ZONE_COMMERCIAL && cell.level > 0) {
          const pop = POPULATION_PER_LEVEL.commercial[cell.level] || 0;
          income += pop * TAX_PER_CAPITA.commercial * taxMultiplier;
        }
        if (cell.type === CELL_TYPES.ZONE_INDUSTRIAL && cell.level > 0) {
          const pop = POPULATION_PER_LEVEL.industrial[cell.level] || 0;
          income += pop * TAX_PER_CAPITA.industrial * taxMultiplier;
        }
      }
    }

    return Math.floor(income);
  }

  _calculateExpenses() {
    let expenses = 0;

    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        const cell = this.grid.cells[row][col];

        switch (cell.type) {
          case CELL_TYPES.ROAD:
            expenses += COSTS.MAINTENANCE.ROAD;
            break;
          case CELL_TYPES.COAL_PLANT:
            expenses += COSTS.MAINTENANCE.COAL_PLANT;
            break;
          case CELL_TYPES.SOLAR_PLANT:
            expenses += COSTS.MAINTENANCE.SOLAR_PLANT;
            break;
          case CELL_TYPES.WATER_PUMP:
            expenses += COSTS.MAINTENANCE.WATER_PUMP;
            break;
          case CELL_TYPES.POLICE_STATION:
            expenses += COSTS.MAINTENANCE.POLICE_STATION;
            break;
          case CELL_TYPES.FIRE_STATION:
            expenses += COSTS.MAINTENANCE.FIRE_STATION;
            break;
        }
      }
    }

    return expenses;
  }

  /** Calculate total population across all zones */
  calculatePopulation() {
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
    return total;
  }

  /** Get formatted fund string */
  getFormattedFunds() {
    return `$${this.funds.toLocaleString()}`;
  }
}
