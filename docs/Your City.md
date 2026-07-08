# 🏙️ Your City — SimCity 2000-style Web Game

Build an isometric city-building simulation game inspired by SimCity 2000, using **Phaser 3.90.0** with **Canvas-drawn assets** (SVG-style), on a **50×50 isometric grid**.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Engine | Phaser 3.90.0 (CDN) |
| Assets | Canvas `generateTexture()` — isometric tiles drawn programmatically |
| Build Tool | Vite (dev server + HMR) |
| Language | JavaScript (ES modules) |
| Styling | Vanilla CSS (HUD overlay on top of Phaser canvas) |

## User Review Required

> [!IMPORTANT]
> **Phaser 3 vs Phaser 4**: Phaser 4.2.0 đã ra mắt (June 2026) nhưng tài liệu/community cho Phaser 3 vẫn phong phú hơn nhiều. Mình chọn **Phaser 3.90.0** cho ổn định. Bạn muốn dùng Phaser 4 không?

> [!IMPORTANT]
> **Scope MVP**: Dưới đây là scope cho version 1. Một số tính năng nâng cao (disasters, education, healthcare, neighbor deals) sẽ để cho các phase sau.

## Open Questions

1. **Lưu game**: Bạn muốn hỗ trợ save/load game bằng localStorage không?
2. **Sound**: Có cần âm thanh/nhạc nền không? (Phaser hỗ trợ sẵn)
3. **Tên game**: "Your City" hay bạn muốn đặt tên khác?

---

## Game Mechanics (MVP)

### 🏘️ Zone System (RCI)
- **Residential (R)** — Nhà ở, dân cư phát triển
- **Commercial (C)** — Cửa hàng, dịch vụ  
- **Industrial (I)** — Nhà máy, sản xuất
- Zone phải nằm trong **3 tiles** của đường để phát triển
- Zones tự động phát triển (grow) khi đủ điều kiện (điện + nước + đường)
- **RCI Demand bars** hiển thị nhu cầu hiện tại

### 🛣️ Infrastructure
- **Roads** — Kết nối các khu vực, cho phép phát triển
- **Power Lines** — Truyền tải điện từ nhà máy
- **Water Pipes** — Hệ thống cấp nước ngầm (hiển thị khi toggle)

### ⚡ Power System
- **Coal Power Plant** — Rẻ, ô nhiễm cao, 200 MW
- **Solar Power Plant** — Đắt, sạch, 50 MW
- Mỗi tile tiêu thụ ~1 MW, phải kết nối qua power lines/adjacent buildings

### 💧 Water System  
- **Water Pump** — Đặt gần nguồn nước, cung cấp nước
- **Water Pipes** — Đường ống ngầm phân phối nước

### 💰 Budget & Economy
- **Tax Rate** — Điều chỉnh 1-20%, ảnh hưởng tăng trưởng
- **Income** = Taxes từ R/C/I zones
- **Expenses** = Maintenance cho infrastructure + services
- **Starting Fund**: $20,000

### 🏗️ Buildings (Special)
- **Police Station** — Giảm tội phạm trong bán kính
- **Fire Station** — Giảm nguy cơ cháy
- **Park** — Tăng land value

### 📊 Simulation Tick
- Game chạy theo ticks (speed: Pause / Normal / Fast / Ultra)
- Mỗi tick: cập nhật population, budget, zone growth, demand

---

## Proposed Changes

### Project Setup

#### [NEW] [package.json](file:///d:/Development/goriant/your-city/package.json)
- Vite dev server
- Phaser 3.90.0 dependency

#### [NEW] [vite.config.js](file:///d:/Development/goriant/your-city/vite.config.js)
- Basic Vite config

#### [NEW] [index.html](file:///d:/Development/goriant/your-city/index.html)
- Game container, HUD overlay, CSS links

---

### Core Game Engine

#### [NEW] [src/main.js](file:///d:/Development/goriant/your-city/src/main.js)
- Phaser game config (WebGL, 1280×720, responsive)
- Scene registration: BootScene → GameScene → UIScene

#### [NEW] [src/scenes/BootScene.js](file:///d:/Development/goriant/your-city/src/scenes/BootScene.js)
- Generate all textures programmatically bằng `this.make.graphics()`
- Tạo isometric tile sprites: grass, water, zone tiles (R/C/I các level), roads, power lines, buildings
- Mỗi tile: **64×32px** (isometric standard)

#### [NEW] [src/scenes/GameScene.js](file:///d:/Development/goriant/your-city/src/scenes/GameScene.js)
- Main game scene
- Khởi tạo 50×50 grid
- Camera controls (pan với drag, zoom với scroll)
- Input handling (click để place, drag để vẽ đường/zone)
- Render isometric map
- Game loop (simulation ticks)

#### [NEW] [src/scenes/UIScene.js](file:///d:/Development/goriant/your-city/src/scenes/UIScene.js)
- HUD scene chạy song song (Phaser parallel scene)
- Toolbar: chọn công cụ xây dựng
- Info panel: hiển thị stats
- RCI demand bars
- Budget display
- Speed controls
- Mini-map

---

### Game Systems

#### [NEW] [src/systems/CityGrid.js](file:///d:/Development/goriant/your-city/src/systems/CityGrid.js)
- `CityGrid` class: quản lý 50×50 grid
- Mỗi cell: `{ type, level, powered, watered, roadAccess, population, pollution }`
- Methods: `placeBuilding()`, `removeBuilding()`, `getCell()`, `getNeighbors()`
- Coordinate conversion: grid ↔ isometric screen

#### [NEW] [src/systems/EconomySystem.js](file:///d:/Development/goriant/your-city/src/systems/EconomySystem.js)
- Budget tracking: income, expenses, funds
- Tax calculation per zone type
- Monthly tick: collect taxes, pay maintenance

#### [NEW] [src/systems/PowerSystem.js](file:///d:/Development/goriant/your-city/src/systems/PowerSystem.js)
- BFS/flood-fill từ power plants qua power lines và adjacent buildings
- Track powered/unpowered cells
- Recalculate khi grid thay đổi

#### [NEW] [src/systems/WaterSystem.js](file:///d:/Development/goriant/your-city/src/systems/WaterSystem.js)
- Tương tự Power — BFS từ water pumps qua pipes
- Track watered/unwatered cells

#### [NEW] [src/systems/ZoneGrowth.js](file:///d:/Development/goriant/your-city/src/systems/ZoneGrowth.js)
- Zone development logic:
  - Check conditions: powered + watered + road within 3 tiles
  - Calculate demand (RCI bars)
  - Grow zones: level 0 → 1 → 2 → 3 (mỗi level = mật độ cao hơn)
  - Abandoned zones khi điều kiện không còn đáp ứng

#### [NEW] [src/systems/PopulationSystem.js](file:///d:/Development/goriant/your-city/src/systems/PopulationSystem.js)
- Tính dân số dựa trên zone levels
- Track satisfaction, crime rate
- Ảnh hưởng bởi: tax, services, pollution

---

### Asset Generation

#### [NEW] [src/assets/AssetGenerator.js](file:///d:/Development/goriant/your-city/src/assets/AssetGenerator.js)
- Central asset factory — vẽ tất cả game assets bằng Phaser Graphics API
- **Terrain tiles**: grass (xanh lá các sắc), water (xanh dương animated), dirt
- **Zone tiles**: 
  - Residential: nhà nhỏ → chung cư (level 1-3), màu xanh dương
  - Commercial: cửa hàng → tòa nhà văn phòng (level 1-3), màu xanh lá  
  - Industrial: xưởng → nhà máy (level 1-3), màu vàng
- **Infrastructure**: road (xám), power line (poles), water pipe (overlay)
- **Buildings**: police (xanh navy), fire station (đỏ), park (xanh lá đậm với cây)
- **Power plants**: coal (xám khói), solar (panels xanh)
- Tất cả vẽ isometric perspective

---

### UI / HUD (CSS Overlay)

#### [NEW] [src/styles/main.css](file:///d:/Development/goriant/your-city/src/styles/main.css)
- Dark theme, glassmorphism panels
- Toolbar styling (bottom bar)
- Side panels
- Responsive

---

### Rendering Architecture

```
┌─────────────────────────────────┐
│         Phaser Canvas           │
│  ┌───────────────────────────┐  │
│  │   GameScene (50×50 iso)   │  │
│  │   - Terrain layer         │  │
│  │   - Buildings layer       │  │
│  │   - Infrastructure layer  │  │
│  │   - Effects layer         │  │
│  └───────────────────────────┘  │
│  ┌───────────────────────────┐  │
│  │   UIScene (overlay)       │  │
│  │   - Toolbar               │  │
│  │   - Stats HUD             │  │
│  │   - Mini-map              │  │
│  └───────────────────────────┘  │
└─────────────────────────────────┘
```

### Isometric Math
- Tile size: **64×32** (width × height)
- Grid → Screen: `screenX = (gridX - gridY) * tileW/2`, `screenY = (gridX + gridY) * tileH/2`
- Screen → Grid: reverse transform + rounding
- Depth sorting: `depth = gridX + gridY`

### Camera Controls
- **Drag**: Middle mouse hoặc right-click drag để pan
- **Scroll wheel**: Zoom in/out (0.5x → 2x)
- **Keyboard**: Arrow keys / WASD để pan
- **Minimap**: Click để jump tới vị trí

---

## File Structure

```
your-city/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.js
    ├── config/
    │   ├── constants.js          # Game constants, costs, tile sizes
    │   └── buildingTypes.js      # Building definitions
    ├── scenes/
    │   ├── BootScene.js          # Asset generation
    │   ├── GameScene.js          # Main game
    │   └── UIScene.js            # HUD overlay
    ├── systems/
    │   ├── CityGrid.js           # Grid data structure
    │   ├── EconomySystem.js      # Budget & taxes
    │   ├── PowerSystem.js        # Electricity grid
    │   ├── WaterSystem.js        # Water distribution
    │   ├── ZoneGrowth.js         # Zone development
    │   └── PopulationSystem.js   # Population & satisfaction
    ├── assets/
    │   └── AssetGenerator.js     # Programmatic asset creation
    ├── ui/
    │   ├── Toolbar.js            # Build tools UI
    │   ├── InfoPanel.js          # Stats display
    │   ├── MiniMap.js            # Mini-map
    │   └── BudgetPanel.js        # Budget window
    └── styles/
        └── main.css              # HUD styling
```

---

## Verification Plan

### Automated Tests
- Không có unit test framework trong MVP, nhưng sẽ test thủ công

### Manual Verification
1. **Rendering**: Map 50×50 render đúng isometric, không lag
2. **Camera**: Pan, zoom hoạt động mượt
3. **Building**: Đặt zone, road, buildings hoạt động
4. **Simulation**: Zones tự grow khi đủ điều kiện
5. **Economy**: Budget tính đúng, không bị negative funds vô hạn
6. **Power/Water**: BFS spread hoạt động, unpowered tiles hiển thị đúng
7. **Performance**: 60 FPS với 50×50 map + buildings

---

## Phasing

### Phase 1 (This PR) — Core MVP
- ✅ Isometric 50×50 map rendering
- ✅ Camera controls
- ✅ Zone placement (R/C/I)
- ✅ Road building
- ✅ Power system (coal + solar + lines)
- ✅ Water system (pump + pipes)
- ✅ Zone growth simulation
- ✅ Budget & taxes
- ✅ HUD (toolbar, stats, minimap)
- ✅ Canvas-drawn assets

### Phase 2 (Future)
- Save/Load game
- Terrain elevation
- Disasters (fire, earthquake)
- Education/Healthcare buildings
- Achievements
- Sound effects & music
