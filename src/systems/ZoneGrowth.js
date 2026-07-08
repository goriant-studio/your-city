import {
  CELL_TYPES, MAX_ZONE_LEVEL, GROWTH_CHANCE, DECLINE_CHANCE,
  POPULATION_PER_LEVEL
} from '../config/constants.js';
import { CityGrid } from './CityGrid.js';

/**
 * ZoneGrowth — Handles zone development (levels 0→3) based on conditions:
 * power, water, road access, and demand.
 */
export class ZoneGrowth {
  constructor(grid) {
    this.grid = grid;

    // RCI Demand (-100 to 100)
    this.demandResidential = 50;
    this.demandCommercial = 50;
    this.demandIndustrial = 50;
  }

  /** Run one growth tick across all zones */
  tick(taxRate) {
    this._updateDemand(taxRate);

    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        const cell = this.grid.cells[row][col];
        if (!CityGrid.isZone(cell.type)) continue;

        const conditions = this._checkGrowthConditions(cell);

        if (conditions.canGrow && cell.level < MAX_ZONE_LEVEL) {
          // Growth chance
          const demand = this._getDemandForType(cell.type);
          const growChance = GROWTH_CHANCE * (demand / 100) * conditions.multiplier;
          if (Math.random() < growChance) {
            cell.level = Math.min(cell.level + 1, MAX_ZONE_LEVEL);
          }
        } else if (!conditions.canGrow && cell.level > 0) {
          // Decline
          if (Math.random() < DECLINE_CHANCE) {
            cell.level = Math.max(cell.level - 1, 0);
          }
        }

        // Update population
        this._updateCellPopulation(cell);
      }
    }
  }

  _checkGrowthConditions(cell) {
    let multiplier = 1.0;
    let canGrow = true;

    // Must have power
    if (!cell.powered) {
      canGrow = false;
    }

    // Must have water (reduces growth if missing but doesn't prevent)
    if (!cell.watered) {
      multiplier *= 0.3;
    }

    // Must have road access
    if (!cell.roadAccess) {
      canGrow = false;
    }

    // Police coverage boosts growth
    if (cell.hasPolice) {
      multiplier *= 1.2;
    }

    // High pollution reduces growth (especially residential)
    if (cell.type === CELL_TYPES.ZONE_RESIDENTIAL && cell.pollution > 30) {
      multiplier *= 0.5;
    }

    return { canGrow, multiplier };
  }

  _getDemandForType(type) {
    switch (type) {
      case CELL_TYPES.ZONE_RESIDENTIAL: return this.demandResidential;
      case CELL_TYPES.ZONE_COMMERCIAL: return this.demandCommercial;
      case CELL_TYPES.ZONE_INDUSTRIAL: return this.demandIndustrial;
      default: return 0;
    }
  }

  _updateDemand(taxRate) {
    // Count zones at each type
    let rCount = 0, cCount = 0, iCount = 0;
    let rPop = 0, cPop = 0, iPop = 0;

    for (let row = 0; row < this.grid.rows; row++) {
      for (let col = 0; col < this.grid.cols; col++) {
        const cell = this.grid.cells[row][col];
        switch (cell.type) {
          case CELL_TYPES.ZONE_RESIDENTIAL:
            rCount++;
            rPop += POPULATION_PER_LEVEL.residential[cell.level] || 0;
            break;
          case CELL_TYPES.ZONE_COMMERCIAL:
            cCount++;
            cPop += POPULATION_PER_LEVEL.commercial[cell.level] || 0;
            break;
          case CELL_TYPES.ZONE_INDUSTRIAL:
            iCount++;
            iPop += POPULATION_PER_LEVEL.industrial[cell.level] || 0;
            break;
        }
      }
    }

    const total = rCount + cCount + iCount;
    if (total === 0) {
      // Starting demand — everything wanted
      this.demandResidential = 80;
      this.demandCommercial = 60;
      this.demandIndustrial = 70;
      return;
    }

    // Demand is based on ratios and tax rate
    const taxPenalty = Math.max(0, (taxRate - 10) * 5); // Penalty above 10%

    // Residential demand: people want to live → driven by jobs (C + I)
    this.demandResidential = Math.round(
      50 + (cPop + iPop - rPop * 0.8) * 0.1 - taxPenalty
    );

    // Commercial demand: shops need customers (R) and workers (R)
    this.demandCommercial = Math.round(
      40 + (rPop * 0.5 - cPop * 1.2) * 0.1 - taxPenalty
    );

    // Industrial demand: factories need workers (R)
    this.demandIndustrial = Math.round(
      45 + (rPop * 0.6 - iPop * 1.5) * 0.1 - taxPenalty * 0.5
    );

    // Clamp
    this.demandResidential = Math.max(-100, Math.min(100, this.demandResidential));
    this.demandCommercial = Math.max(-100, Math.min(100, this.demandCommercial));
    this.demandIndustrial = Math.max(-100, Math.min(100, this.demandIndustrial));
  }

  _updateCellPopulation(cell) {
    switch (cell.type) {
      case CELL_TYPES.ZONE_RESIDENTIAL:
        cell.population = POPULATION_PER_LEVEL.residential[cell.level] || 0;
        break;
      case CELL_TYPES.ZONE_COMMERCIAL:
        cell.population = POPULATION_PER_LEVEL.commercial[cell.level] || 0;
        break;
      case CELL_TYPES.ZONE_INDUSTRIAL:
        cell.population = POPULATION_PER_LEVEL.industrial[cell.level] || 0;
        break;
      default:
        cell.population = 0;
    }
  }
}
