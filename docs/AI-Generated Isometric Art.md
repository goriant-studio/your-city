# Revise Game Assets — AI-Generated Isometric Art

## Background

**Your City** is a SimCity 2000-inspired isometric city builder using Phaser 3. Currently, all visual assets are generated programmatically via `AssetGenerator.js` using the Phaser Graphics API (drawing diamonds, boxes, rectangles for buildings). The result is functional but visually basic.

**Goal**: Replace all programmatic assets with beautiful AI-generated isometric pixel art sprites, creating a visually stunning and cohesive game.

## Proposed Changes

### Asset Generation Strategy

I'll generate **individual isometric sprite images** for every game tile/building, all in a consistent art style:
- **Style**: Cute isometric pixel art, vibrant colors, clean outlines, transparent backgrounds
- **Base tile size**: 64×32 pixels (isometric diamond), taller sprites for buildings
- **Consistency**: All assets will share the same isometric angle, color palette, and art direction

### Assets to Generate (22 images total)

#### Terrain Tiles (3 images)
| Asset | Key | Size | Description |
|-------|-----|------|-------------|
| Grass tile | `tile_grass` | 64×32 | Lush green isometric grass tile with subtle texture |
| Water tile | `tile_water` | 64×32 | Blue water tile with shimmer/ripple effect |
| Dirt tile | `tile_dirt` | 64×32 | Brown dirt/earth tile |

#### Zone Tiles — Level 0 (3 images)
| Asset | Key | Size | Description |
|-------|-----|------|-------------|
| Residential zone | `zone_residential_0` | 64×32 | Green-tinted grass with residential marker |
| Commercial zone | `zone_commercial_0` | 64×32 | Blue-tinted grass with commercial marker |
| Industrial zone | `zone_industrial_0` | 64×32 | Orange-tinted grass with industrial marker |

#### Residential Buildings (3 images)
| Asset | Key | Size | Description |
|-------|-----|------|-------------|
| Small house | `zone_residential_1` | 64×44 | Cute small house with red roof |
| Apartment | `zone_residential_2` | 64×56 | Medium apartment building |
| Tall building | `zone_residential_3` | 64×76 | Tall residential tower |

#### Commercial Buildings (3 images)
| Asset | Key | Size | Description |
|-------|-----|------|-------------|
| Small shop | `zone_commercial_1` | 64×42 | Small retail shop with sign |
| Office | `zone_commercial_2` | 64×60 | Glass office building |
| Skyscraper | `zone_commercial_3` | 64×84 | Tall glass skyscraper |

#### Industrial Buildings (3 images)
| Asset | Key | Size | Description |
|-------|-----|------|-------------|
| Workshop | `zone_industrial_1` | 64×42 | Small industrial workshop |
| Factory | `zone_industrial_2` | 64×54 | Factory with chimney |
| Complex | `zone_industrial_3` | 64×66 | Large industrial complex |

#### Infrastructure (3 images)
| Asset | Key | Size | Description |
|-------|-----|------|-------------|
| Road | `road` | 64×32 | Asphalt road tile |
| Power line | `power_line` | 64×48 | Power pole with wires |
| Water pipe | `water_pipe` | 64×32 | Underground water pipe overlay |

#### Special Buildings (6 images)
| Asset | Key | Size | Description |
|-------|-----|------|-------------|
| Coal plant | `coal_plant` | 64×60 | Coal power plant with chimneys and smoke |
| Solar plant | `solar_plant` | 64×42 | Solar panel array |
| Water pump | `water_pump` | 64×46 | Water pump station |
| Police station | `police_station` | 64×50 | Police station with badge |
| Fire station | `fire_station` | 64×50 | Fire station with red accents |
| Park | `park` | 64×52 | Green park with trees and bench |

---

### Code Changes

#### [MODIFY] [AssetGenerator.js](file:///d:/Development/goriant/your-city/src/assets/AssetGenerator.js)

Complete rewrite to load pre-generated PNG images from the `public/assets/` directory instead of drawing with Graphics API. The `generateAll()` method will be replaced with Phaser's image loading system.

#### [MODIFY] [BootScene.js](file:///d:/Development/goriant/your-city/src/scenes/BootScene.js)

Update to use `preload()` phase to load all PNG assets, with a visual loading progress bar. Move asset loading from `create()` to `preload()`.

#### [NEW] `public/assets/` directory

All 22 AI-generated PNG sprite images will be placed here.

> [!IMPORTANT]
> The indicator sprites (`indicator_no_power`, `indicator_no_water`) and UI overlay sprites (`tile_highlight`, `tile_valid`, `tile_invalid`, `ui_minimap_bg`) will remain programmatically generated since they need to be pixel-perfect geometric shapes for game mechanics.

## Open Questions

> [!NOTE]
> **Art Style**: I'm planning **cute isometric pixel art** with vibrant colors (similar to Pocket City / Mini Metro aesthetic). Do you prefer:
> - Cute pixel art (colorful, playful)
> - Realistic miniature (detailed, photorealistic tiny buildings)
> - Flat vector isometric (clean, modern, minimal)

## Verification Plan

### Manual Verification
- Run `npm run dev` and visually confirm all new sprites render correctly
- Check isometric alignment — buildings should sit properly on tiles
- Verify all building levels (1-3) display correctly when zones grow
- Test placement of all building types
- Confirm transparent backgrounds blend with terrain
