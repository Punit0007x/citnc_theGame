# CITNC Campus — Unreal Engine 5.4 C++ Project Scaffold

This folder contains a ready-to-compile **Unreal Engine 5.4 C++** project matching the Cambridge Institute of Technology — North Campus 3D layout.

## What Is Included
- **`CITNCCampus.uproject`** — UE5.4 project with `GLTFImporter` and `ModelingToolsEditorMode` enabled.
- **`ACITNCCharacter`** — Third-person walkable student starting outside **Gate 1**:
  - `WASD` move, `Space` jump, `E` toggle nearby Gate 1 / Gate 2
  - `M` toggle **Top-Down Map View**
  - `B` toggle **Runtime Campus Builder** (`Tab` cycles Road / Tree / Grass Field / Shed / 4-Floor Hostel / Sloped Canteen / Gate, `R` rotates 45°, `Left Click` places, `Right Click` deletes)
- **`ACITNCGate`** — Two animated campus gates with overlap proximity triggers + manual `E` toggle.
- **`ACITNCCampusSpawner`** — Automatically populates any level with:
  - `ACITNCMainBuilding` (L-shaped CITNC Main Block: 3 floors + semi-underground B1 plinth + teal banner)
  - Two `ACITNCGate` actors (Gate 1 Entry & Gate 2 Bus/Exit)
  - `ACITNCHostelBuilding` (4 floors with balconies & staircase core)
  - `ACITNCCanteenBuilding` (pitched sloped roof)
  - `ACITNCShedBuilding` (corrugated steel workshop/bus shed)
  - `ACITNCGrassField`, `ACITNCRoadSegment`, `ACITNCTree`

## How to Open in Unreal Engine 5 (macOS)
1. Install **Epic Games Launcher** and **Unreal Engine 5.4** (or 5.x).
2. Double-click `CITNCCampus.uproject` (or right-click -> *Generate Xcode project files* and build with Xcode).
3. Create a basic level with a flat ground plane (`Floor` at `Z = 0`), a `DirectionalLight`, and `SkyAtmosphere`, and make sure World Settings -> GameMode Override is `CITNCGameMode`.
4. Press **Play** — the entire campus spawns automatically and you start outside **Gate 1**!

## Importing the Detailed 3D Model from the Browser App
In the live Three.js web app (`npm run dev`), open **🛠️ Campus Builder** and click **📦 Export .GLB (UE5)** to download `citnc-campus.glb`, then drag `citnc-campus.glb` directly into the UE5 Content Browser (supported via the enabled `GLTFImporter` plugin).
