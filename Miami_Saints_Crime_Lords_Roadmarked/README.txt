MIAMI SAINTS – 404 FIXED START PACKAGE
=====================================

THE REPORTED 404 CAUSE
----------------------
The compact archive stores 33 original models as .glb.xz to reduce download
size. index.html requests city-miami-saints-roadmarked.glb. VS Code Live Server
is a static server and cannot turn .glb.xz into .glb, so it returns 404.

RECOMMENDED START – ONE DOUBLE CLICK
-----------------------------------
1. Extract this ZIP completely.
2. Open the inner folder: Miami_Saints_Crime_Lords_Roadmarked
3. Double-click START_MIAMI.cmd
4. A browser tab opens automatically at http://127.0.0.1:8000 (or the next
   available port).
5. Keep the black server window open while playing.

IMPORTANT: Do NOT click VS Code “Go Live” for this compact package.
START_MIAMI.cmd launches the included server that transparently serves .glb.xz
files as valid original GLB data. The browser never receives compressed bytes.

ALTERNATIVE – USE VS CODE LIVE SERVER ON PORT 5500
-------------------------------------------------
If you specifically want Go Live, open a terminal in this same inner folder
and run:  py prepare_assets.py
Wait until it reports 33 normal GLB files ready. It expands all models to
normal .glb files and removes the .xz copies after verifying them. Then click
Go Live. Do not skip this preparation step.

EXPECTED CITY FILE
------------------
The page requests: ./city-miami-saints-roadmarked.glb
The compact source asset is: city-miami-saints-roadmarked.glb.xz
The included server maps the first request to the second and sends Content-Type
model/gltf-binary with the original GLB signature (glTF).


MIAMI SAINTS: CRIME LORDS — PLAYABLE GLB TRAFFIC BUILD
DIRECT GLB TRIANGLE COLLISION EDITION

START – FIXED FOR VS CODE LIVE SERVER AND PYTHON
================================================
1. Extract this whole folder.
2. Do not open index.html from inside the ZIP preview; extract it first.

OPTION A – VS CODE LIVE SERVER (5500):
- Open this exact folder (Miami_Saints_Crime_Lords_Roadmarked) in VS Code.
- In the VS Code terminal run: py prepare_assets.py
- Wait for: "33 normal GLB files are ready for Live Server."
- Open index.html and click Go Live.

This step expands the compact .glb.xz assets into normal .glb files. Live Server
cannot decode .xz files itself. The script validates each decoded GLB before
removing its compressed source. The city GLB is created next to index.html.

OPTION B – INCLUDED PYTHON SERVER (8000):
- Open PowerShell in this folder.
- Run: py run_game.py
- Open: http://localhost:8000

run_game.py serves the compact .glb.xz assets as normal GLB bytes on demand.
Do not use `py -m http.server` before running prepare_assets.py, because a
plain static server cannot decode the compact .glb.xz assets.

Do not open index.html directly as a file. The browser needs HTTP access to load the GLB and road data.

CONTROLS
IN THE RED SPORTS CAR
W / S          Accelerate; S brakes then reverses at a stop
A / D          Steer left / right
SPACE          Handbrake
SHIFT          Nitro
F              Exit the car
N              Toggle night mode
Q              Toggle headlights

ON FOOT
W / A / S / D  Walk
SHIFT          Sprint
SPACE          Jump
LEFT MOUSE     Punch (on foot; hits one NPC in front within reach)
F              Enter the red sports car when nearby
P              Call the red sports car to a clear nearby position

INTEGRATION
- index.html loads city-miami-saints-roadmarked.glb directly as the actual game world.
- 356 directional lane definitions from roads/road_network.json drive the NPC traffic.
- 36 cloned traffic cars cycle through the five supplied Miami 1980s car models.
- Traffic and the red player car use the same vehicle-to-vehicle impulse collision solver.
- Static obstacle collision uses the original GLB BufferGeometry triangles directly: invisible double-sided collision meshes share each source mesh's exact geometry and world transform. No separate house colliders, oriented house boxes, or generated building boxes are used.
- The GLB collision system spatially indexes mesh bounds only as a broadphase; every actual contact is confirmed by raycasts against the original triangles. The current source GLB contains 1,097 collision-eligible mesh nodes and 598,093 triangles after excluding ground/deck and water surfaces.
- Player and NPC vehicles use swept perimeter samples at three heights to stop at GLB surfaces and bounce away from walls, props, trees, fences and building geometry.
- The red player car and NPC traffic use nine-point support against real upward-facing GLB triangles. Actual GLB top-surface heights take priority over the exported road Y values; road heights are only fallback data when a small mesh seam has no triangle hit.
- Support searches up to 18 world units above/below the current chassis and accepts real sloped ramp faces down to normal.y = 0.12. The underside of a bridge is not treated as a drive surface.
- Every extracted road centreline and directed NPC lane is densified and re-sampled against the original GLB at about 4-5.5 world-unit intervals. This corrects bridge/ramp elevations and gives NPCs a continuous height profile rather than a single straight endpoint interpolation.
- Two unsupported shortcut ramps (road_0133 and road_0134) are rejected because their JSON elevation jumps do not match any continuous GLB ramp. The actual West Mainland ramps (road_0071/0072) and bridge connectors (road_0076/0077) remain and are aligned to the GLB deck heights.
- NPC routes are split at the exported road graph's real junction nodes. After excluding the two false shortcut roads, 352 directed route segments remain; 295 have direct onward turn choices and the remaining terminal segments have an explicit reverse-lane return option.
- NPC lane changes are allowed only when both a clear GLB collision volume and a supported GLB surface exist under the offset path. NPCs also slow for traffic ahead, wait when the entire route corridor is blocked, and are spawned only at GLB-supported, collision-free positions.
- Player/NPC car-to-car contact now requires vertical hull overlap as well as the 2D footprint, so cars on an overpass do not collide with cars on the road below.
- The player can drive on any upward-facing supported GLB ground, road, sidewalk, plaza, parking, dock, ramp or bridge surface; water/reflection/sky and small non-ground props are excluded from vehicle support. Vertical walls, bridge undersides, houses and other solid mesh faces remain direct GLB triangle collisions.
- S brakes while moving forward; once forward speed is near zero, holding S engages reverse.
- No global camera fade or hide operation is used. A small patch on an actual building surface fades only when that building intersects the camera-to-player visibility rays.
- The existing low-resolution WebGL pixel/posterization shader remains active for the complete 3D scene.
- The original GLB bytes and road/pedestrian navigation data are preserved.

FILES
city-miami-saints-roadmarked.glb  Original 3D Miami map
index.html                       Playable driving scene with direct GLB triangle collision
roads/road_network.json          GLB-derived road, lane and elevation network
roads/pedestrian_zones.*         GLB-derived walkable-area data and API
roads/road_network_preview.png   Top-down road network QA preview
roads/pedestrian_zones_preview.png Walkable-zone QA preview


FULL 3D GLB COLLISION UPDATE (2026-12-09)
- Direct collision against the original GLB triangles using a full oriented 3D vehicle hull.
- Checks roof, underside, front, rear, left/right sides and diagonal/sloped faces.
- Swept movement prevents fast vehicles tunnelling through thin GLB surfaces.
- BVH acceleration is built per unique GLB geometry at startup; no generated building boxes are used.
- External modules: Three.js 0.180.0 and three-mesh-bvh 0.9.18, loaded through jsDelivr.
- Non-solid water/sky/reflection meshes are excluded; ground, road, bridge and building meshes remain in the original triangle collision set.

- Full volume contact tests the vehicle hull against GLB triangles from all six sides (including roof and underside).


TARGETED BUILDING VISIBILITY WINDOW
- Only the small surface patch on a building directly intersected between the camera and player car fades locally.
- Building surfaces outside the hit patch remain fully opaque; no whole building or mesh is set invisible.
- Five short camera-to-car rays target the vehicle roof/body area.
- The fade is limited to house/building/hotel/shop-type GLB meshes. Trees, palms, lamps, streets, ground, fences, signs, water and small props are not changed.
- Original GLB materials are restored after the camera no longer sees the player through that mesh.
- BVH accelerated raycasting reuses the GLB geometry acceleration built by the collision system.


LARGER TARGETED BUILDING FADE UPDATE
- Increased the local building transparency patch radius from 3.2 to 6.0 world units.
- Increased local fade strength to 0.66 while retaining visible building surface.
- Fade remains limited to the camera-to-player hit areas; no whole mesh is hidden.


ALL-SURFACE DRIVING + VERIFIED NPC BRIDGE ROUTING (2026-12-10)
- GLB surface support is now the primary source for vehicle height; road-network elevations are used only as fallback.
- Nine support probes cover the chassis centre, four corners and four axle/side midpoints. A centre deck hit anchors the other probes to that same deck so an overpass cannot pull a car down to the lower road.
- Player and NPC route height profiles are re-sampled from the original GLB before traffic starts. NPC lane-change probes also verify actual surface support at each future offset.
- Static validation against the source GLB found 107,004 upward-facing support triangles across 269 eligible mesh instances.
- The false elevation jumps on road_0133 and road_0134 are filtered. The real road_0071/0072 ramps and road_0076/0077 bridge connectors are preserved.
- NPC route graph after filtering: 352 directed route segments, 295 with direct next-route choices, 57 with reverse-lane fallback, and 160 route segments longer than 58 world units suitable for traffic spawning.
- The sampled NPC routes retain at least 80% direct GLB support coverage; a single isolated triangle seam is interpolated only when bounded by two confirmed GLB samples.
- A simple same-lane following controller reduces speed behind other NPCs. Cars do not use a lateral avoidance offset unless the offset path still has GLB surface support and is collision-free.
- Startup resampling yields periodically so loading the full route network does not block the browser for one long synchronous loop.
- A full interactive WebGL driving test was not available in this build environment; JavaScript syntax, GLB geometry sampling, road graph connectivity and package integrity were checked.


CHARACTER / PEDESTRIAN INTEGRATION (2026-12-10)
================================================
Playable character:
- characters/player/The_Miami_Dealer.glb
- Clean player model from miami-dealer-clean.zip.
- Uses Idle, Walk, Run, Drive modern sports car, Board sports car (driver),
  and Alight from sports car (driver).

Pedestrians:
- 31 unique NPC character models from miami-character-pack.zip.
- Every NPC uses only Idle and Walk. They wander on the GLB-derived pedestrian
  triangles in sidewalks, plazas, parks and waterfront paths.
- The previously excluded Scout and Gate_guard are not included. The Dealer
  duplicate from the NPC pack is also omitted because the cleaned Dealer model
  is the playable character.

Player controls:
- In the red sports car: WASD to drive; F to exit.
- On foot: WASD to walk; hold SHIFT to sprint; F near the red sports car to enter.
- P calls/teleports the red sports car to a clear position near the player.

No weapons, missions, combat, dialogue or extra gameplay systems were added.


BRIGHTER NIGHT LIGHTING UPDATE (2026-12-10)
- Night ambient hemisphere fill raised from 0.16 to 0.52 so the city remains readable.
- Night directional/moon fill raised from 0.025 to 0.11 with a softer blue-white tint.
- Night sky and fog lifted from near-black navy to a brighter blue-grey; fog begins farther away to preserve visibility.
- Active street-lamp light pool increased from 10 to 16 lights, with 43-world-unit range and brighter warm output.
- Street-lamp bulb markers slightly enlarged. Day lighting and the N toggle behaviour are unchanged.

AUTOMATIC DAY/NIGHT CYCLE
-------------------------
The world now runs an automatic 18-minute day/night cycle with blended sunrise
and sunset. The cycle starts in daylight. Street-lamp bulbs and nearby lamp
pools fade with the night blend; player and traffic vehicle lights switch on
when night begins. Press N to manually switch day/night; that manual choice is
held for 3 minutes before automatic cycling resumes at the current phase.

VEHICLE / PEDESTRIAN KNOCKDOWN REACTIONS (2026-12-10)
====================================================
- The player's red sports car and all NPC traffic cars can strike pedestrians.
- NPC traffic cars can also strike the player while the Dealer is on foot.
- Vehicle motion is swept between physics frames, so fast impacts are not
  missed just because the car crosses a pedestrian between rendered frames.
- At normal impact speed, pedestrians play the Dealer rig's
  "Crash and fall down (sports car)" animation. At higher impact speed they
  play "Crash and roll out (sports car)".
- The Dealer and all 31 NPC rigs share the standard humanoid bone set; three
  NPCs have one additional bag bone, which is not needed by the crash clips.
- After the fall/roll animation, the character blends smoothly back to Idle.
  NPCs then return to their normal wandering; the player can move again.
- This is animation-based knockdown/recovery, not per-bone physical ragdoll
  simulation. No health, weapons, missions or combat systems were added.

COMPACT GLB DELIVERY
--------------------
The 33 original GLB models are stored as .glb.xz to keep the complete single ZIP
manageable. Start the game using `py run_game.py`, which transparently serves
normal GLB data to the browser using Python's built-in lzma support.


PLAYER CONTROL / COLLISION / VISIBILITY UPDATE (2026-12-10)
===========================================================
- Vehicle steering uses a progressive, lower maximum front-wheel angle and a
  softer rack response. Left/right input is more predictable and less abrupt.
- On foot, the Dealer is checked against the original GLB collision meshes at
  lower-body, torso and head heights, with parallel probes across the body.
  The probes extend by the character's collision radius, so short per-frame
  movement steps no longer skip the collision test.
- The car exit point is accepted only when its pedestrian capsule has clear
  space around it; unsafe points inside/against buildings are rejected.
- SPACE starts a gravity-driven jump while on foot; while driving, SPACE keeps
  its existing handbrake function. Movement uses supported upward-facing GLB surfaces and direct GLB object collision;
  it is no longer restricted to pedestrian-zone polygons or mapped road widths.
- Building visibility checks now fade only the nearest building hit by each
  camera-to-player ray. The local patch is smaller and vertically compressed,
  which prevents distant houses and their lower floor sections from fading too
  early. The same targeted visibility works while the Dealer is on foot.
- The original city GLB, vehicle models, character models and road/navigation
  data are unchanged. Only index.html and this documentation were updated.


PLAYER / NPC SIZE, FREE ROAM AND PHYSICAL RAGDOLL UPDATE (2026-12-10)
====================================================================
- The player and all 31 NPCs are 25% larger than their previous in-game scale.
- Player walking uses every supported upward-facing surface in the original
  city GLB; authored pedestrian-zone polygons and mapped road widths do not
  restrict player movement. Solid GLB walls, buildings and props remain blockers.
- Player A moves left and D moves right while on foot.
- Player walking speed is 3.4 and sprint speed is 7.0 (previously 2.65 / 5.65).
- NPC walking and vehicle-hit bounds are scaled to the larger character models.
- Vehicle knockdowns begin with the supplied fall/roll clip, then drive 20
  humanoid body nodes using gravity, impact impulse and linked joint constraints.
- NPC ragdoll nodes collide against the original GLB triangles using swept and
  radial probes. The original map and model assets are unchanged.
- JavaScript syntax, Python server syntax, and the 20 required humanoid joint
  names across all 31 NPC rigs were checked. An interactive WebGL/browser test
  could not be completed in the build environment.

MIAMI PIXEL LOADING SCREEN (2026-12-10)
======================================
- A full-screen Miami pixel-art loading screen is visible immediately when the
  game page starts, before the 3D map is shown.
- The progress display follows the startup phases: road data, original city GLB,
  GLB triangle collision, road-surface checks, player model and NPC models.
- The loading screen closes only after the world and character initialization
  have completed.
- If startup fails, the screen stays visible, shows the error and provides a
  RETRY button. RETRY reloads the page so initialization starts cleanly.
- The loading artwork is stored beside index.html as miami-loading-pixel.png.


PUNCH + PEDESTRIAN BEHAVIOUR UPDATE (2026-12-11)
- Left mouse plays the supplied 0.9-second Punch animation while on foot.
- The matching 69-bone animation is loaded from characters/animations/The_Soldier@punch.glb.
- A punch can affect one NPC within 2.18 world units in front of the player, provided no solid GLB geometry blocks the hit.
- Hit pedestrians receive a light 0.72-second articulated ragdoll reaction, recover, flee for five seconds with their Run animation, then return to normal wandering without retaining hostility.
- The population target is 90 NPC instances created from the 31 supplied character models using skeleton-aware clones.
- NPC spawn points and wandering paths use upward-facing surfaces from the original GLB. Water/reflection meshes and collision-blocked positions or paths are rejected.
