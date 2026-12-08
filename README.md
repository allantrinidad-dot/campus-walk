# Campus Walk

A 3D interactive tour of a **fictional university**, built with Vite, Three.js, and Polyfork's free [University kit](https://polyfork.dev/kit/university-959b66) (`university-959b66`). Milestones M1–M7 are implemented. Public repository: https://github.com/allantrinidad-dot/campus-walk . Live site: https://allantrinidad-dot.github.io/campus-walk/ .

## Run locally

1. Run `npm ci`.
2. Run `npm run dev` and open `/campus-walk/` at the shown local address. The public CC BY mesh scene loads without an account or key.
3. Run `npm run build`, then `npm run preview` to check the deployable build.

For local development with Polyfork’s full 1,490-placement `buildKit()` and `stage()` runtime, sign in to a free Polyfork account, download the official University kit zip as `university-kit.zip`, and extract it with `unzip university-kit.zip -d public/kit`. The site automatically uses that local kit in development. The zip and its ES modules stay Git-ignored.

The deployable build uses official CC BY 4.0 Polyfork GLBs in `public/assets/`; it excludes Polyfork source modules and credentials. A missing scene or mesh produces a clear asset-loading notice and a simpler campus outline.

## Tour

Six stops: Main Gate, Clock Tower Quad, Library, Science Hall, Student Union, and Athletic Field. **Start Exploring** opens free-roam third-person mode by default. WASD moves relative to the camera, Shift runs, and dragging rotates the camera. On narrow touch screens, use the virtual joystick, hold RUN, and drag the scene to look around. The minimap dot follows the character. The mobile details panel can be collapsed with **Hide details**.

Choose **Guided Tour** on the welcome screen or use the Guided tour button / G key later. In guided mode, Next and Back follow the connected walking route. The sidebar, six-stop progress indicator, minimap pins, and number keys jump directly to a stop in either mode; Restart returns to Main Gate. Arrow Right / N and Arrow Left / B change stops, R restarts, and 1–6 jump to a stop. V cycles third-person, first-person, and elevated cinematic views. Tab and Enter work with the controls.

The stop data lives in [`waypoints.json`](waypoints.json). `position` is the ground anchor, `lookAt` is the landmark, and `kitPart` is an official asset ID. The original low-poly student wears a hoodie, sneakers, and backpack. Walk and run cycles track distance travelled, and heading eases through turns. Manual movement uses 2D ground-level collision with spatial indexing and sliding along obstacles; the camera shortens its follow distance when a solid object blocks it. In the public site, collision shapes are derived at load time from the CC BY scene and mesh geometry. In local development, the official `buildKit()` placement outlines supply the corresponding shapes. Reduced-motion preference makes stop changes immediate and disables avatar motion animation.

Connected paths, trees, benches, lamps, planting, and the field extend the official scene. Science Hall, Student Union, and the athletic field are custom low-poly geometry; the gate, clock tower, and detailed quad come from the Polyfork kit. Free kit parts representing the library, science, union, and field are placed near their corresponding custom landmarks.

## Kit inventory

Polyfork MCP `list_kits` and `get_kit` confirmed the kit is finished with **61 free low-poly parts** and a full-scene recipe of **1,490 placements of 59 parts**. The published composition spans about 33 × 32.5 metres. `buildKit()` merges static parts for fewer draw calls. `get_terrain` confirmed this kit has **no terrain program**; its floor tiles sit on flat ground.

| Group | Available parts |
| --- | --- |
| Campus grounds and routes | Campus Banner Pole, Campus Bench, Campus Bike Rack, Campus Coffee Kiosk, Campus Lamp Post, Campus Map Board, Campus Planter Box, Campus Plaza Fountain, Campus Railing Run, Campus Shuttle Bus, Campus Wall Run, Car Park Tile, Clipped Hedge Run, Colonnade Run, Founder's Statue, Main Gate (Arch with Lodges), Tree in Pit Grate, Wayfinding Totem (Decal), Welcome Week Tent Stall |
| Buildings and structure | Ceiling Bay, Clock Tower, Door Set, Exterior Wall, Flat Roof Parapet, Floor Tile, Grand Stair Flight (Between Levels), Internal Partition Wall, Stair Core Flight |
| Library, learning, and offices | Book Trolley, Computer Bench Run (Lit Monitors), Faculty Office Book Wall, Faculty Office Desk, Issue Desk (with Gate), Lecture Theatre Riser Run, Lecture Theatre Seating Run, Lecturer's Podium, Library Book Stack (Double-Sided), Noticeboard Wall Run, Projection Screen, Reading Table (Lit Lamps), Seminar Chair (Stacking), Seminar Table, Study Carrel, Writing Wall (Whiteboard) |
| Student life and athletics | Bleacher Stand Run, Cafe Counter, Cafe Table Set, Dorm Desk Chair, Dorm Kitchenette Run, Dorm Loft Bed, Dorm Wardrobe, Lounge Sofa, Pool Table, Union Stage (with Backdrop), Water Fountain (Bottle Filler) |
| People | Tour Guide, Graduate in Gown, Groundskeeper, Student in a Hoodie, Student with Backpack, Professor |

The [Polyfork preview scene](https://polyfork.dev/scene?ids=main-gate-arch-with-738ddb,clock-tower-752081,campus-plaza-fountain-a0cab1,campus-bench-0d6036,campus-lamp-post-579291,tree-in-pit-grate-ea8010,bleacher-stand-run-1627c2,library-book-stack-double-ce8d7f,union-stage-with-backdrop-75320b) was used to inspect nine matching free assets. The local `LAYOUT.json` and `get_kit` response were used to inspect the full recipe.

## Browser checks (2026-12-01)

Tested in Google Chrome 158 on macOS through browser automation. `npm run build` passed. The official kit loaded in both viewports; no asset requests failed and the final console had **0 errors, 0 warnings**. All six route buttons updated the active stop and information card. Temporarily hiding `LAYOUT.json` showed a clear error notice; the file was restored.

| Viewport | Median frame time | p95 frame time | Approx. FPS | Draw calls | Rendered triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1440 × 900 desktop | 33.3 ms | 35.1 ms | 30 | 71 | 1,113,151 |
| 390 × 844 mobile viewport | 33.3 ms | 34.9 ms | 30 | 59 | 1,111,962 |

These are measurements in the browser automation environment, not guarantees for other laptops or phones. At M2, rendering used merged static geometry, reduced pixel ratio and shadow resolution on narrow screens, no optional kit people, and no tone mapping. The original student avatar was added in M6. A real mobile device has not been tested.

Screenshots of the actual running campus: [desktop](screenshots/campus-desktop.png), [mobile viewport](screenshots/campus-mobile.png), [Main Gate stop](screenshots/campus-main-gate.png).

## M3–M4 checks (2026-12-01)

At 1440 × 900 and 390 × 844 in Chrome 158, all six stops displayed the expected title, active progress step, loaded local photo, and clear camera position. Neither viewport had horizontal overflow. A normal-motion Clock Tower–Library transition followed its connected route coordinates; sampled camera height stayed above the kit. Direct jumps, Restart, Next, Back, keyboard shortcuts, and minimap pins were exercised. With reduced motion emulated, each stop change completed without a travel animation. The final local page had **0 console errors and 0 warnings**. A real mobile device and independent accessibility audit remain untested.

M4 screenshots of the actual app: [desktop welcome](screenshots/m4-welcome-desktop.png), [desktop tour](screenshots/m4-tour-desktop.png), [mobile welcome](screenshots/m4-welcome-mobile.png), [mobile tour](screenshots/m4-tour-mobile.png). The six `public/photos/` images are scene-only captures used by the stop cards.

## Credits and licensing

University kit and its free models by [Polyfork](https://polyfork.dev/kit/university-959b66). The downloaded `LICENSE.txt` permits using the ES modules in websites and other projects under the Polyfork license, with no attribution requirement, but prohibits reselling or redistributing the raw files as assets. The low-poly mesh files also offer a CC BY 4.0 option with attribution; the local development experience uses those ES modules. The public repository and Pages artifact use only the official CC BY 4.0 GLB scene and selected meshes with attribution in [`ASSET_CREDITS.md`](ASSET_CREDITS.md) and `public/assets/ATTRIBUTION.txt`. The public scene is repositioned and combined with original paths, landscaping, buildings, and UI; the assets are not presented as original Polyfork files. The original zip contains `CREDITS.txt` with model-specific credit lines. [Three.js](https://threejs.org/) is MIT licensed; its local runtime license is at `public/vendor/THREE_LICENSE.txt`.

No API keys are included in source, runtime assets, or the browser bundle. The signed-in account page displayed **Free** (user confirmed), and the kit zip was downloaded. Account-specific `who_am_i` remains unverified because only the anonymous public MCP endpoint was callable from this session; see `PLAN.md`.

## M5 release checks (2026-12-01)

A local production preview loaded the CC BY GLB scene, all six stop photos, and the walking view with no asset error. All six direct stop controls were checked in walking and cinematic views at 1440 × 900; the walking camera stayed at 1.78 m. Mobile viewport checks at 390 × 844 found no horizontal overflow, and keyboard V, 1, Arrow Right, and 6 worked. Emulated reduced motion made a stop jump immediate. Final local console: 0 errors, 0 warnings. The official development kit collision checker reported **0 blocked samples across 236 one-metre route samples** after route adjustments. `npm run build` verifies that the deployable artifact contains licensed GLBs and excludes the local kit ES modules and credential file types.

At Student Union, 90 animation frames in the automation browser measured 16.7 ms median and 16.8 ms p95 at both desktop and mobile viewport sizes. The mobile walking view rendered 17 draw calls and 7,988 triangles; mobile cinematic view rendered 218 draw calls and 119,956 triangles; desktop cinematic view rendered 717 draw calls and 479,870 triangles. These short measurements reflect the automation browser, not a physical device or a guaranteed frame rate.

Actual walking-view screenshot: [Library at desktop size](screenshots/m5-walking-library.png). The earlier [M4 desktop tour](screenshots/m4-tour-desktop.png) and [M4 mobile tour](screenshots/m4-tour-mobile.png) show the cinematic composition.

Known limits: The path collision audit uses Polyfork’s conservative 2D collision data at one-metre intervals, not full 3D swept collision against every triangle. The public GLB build relies on the same fixed route. A physical phone and an independent accessibility audit have not been tested. The signed-in account page showed Free, while account-specific Polyfork MCP `who_am_i` remained unavailable through the public endpoint.

The public [GitHub Pages site](https://allantrinidad-dot.github.io/campus-walk/) was opened after deployment at 1440 × 900 and 390 × 844. The official scene, Library and Student Union stop photos, and walking interface loaded with no horizontal overflow or browser console errors or warnings. The deployment workflow passed. GitHub warned that the 51 MB source GLB exceeds its recommended 50 MB file size; this may increase clone time and first-load time. The workflow also emitted a Node 20 deprecation advisory for its pinned Actions, although deployment succeeded.

## M6 animated student (2026-12-02)

The avatar in [`src/avatar.js`](src/avatar.js) is original Three.js geometry, so it needs no third-party character license or extra asset download. Its jointed legs and arms use a distance-based stride cycle: a 0.9-second W hold moved it 3.11 m and advanced the leg phase 12.621 radians, consistent with the configured 1.55 m stride. Releasing W returned the avatar to idle. A route-corner check changed heading smoothly from 0.337 to 1.570 radians while walking. Direct stop jumps reset movement so they do not trigger a walk animation. The follow camera uses a route-based trail and smooth position and look tracking; direct jumps snap the camera to avoid a sweep across buildings.

In local Chrome production preview, all six stops showed the avatar, loaded photos, and no horizontal overflow at both 1440 × 900 and 390 × 844. The V key cycled through all three views; the avatar hid in first-person and cinematic views. A guided Main Gate–Clock Tower trip animated the avatar, then returned to idle on arrival. Emulated reduced motion made navigation immediate. The local official kit's conservative collision data found **0 blocked samples across 236 one-metre route samples**. At Student Union, 90 animation frames measured 16.7 ms median and 17.6 ms p95 at both viewport sizes; the third-person scene rendered 44 draw calls and 10,683 triangles on desktop, and 42 calls and 8,084 triangles on the mobile viewport. While the avatar walked from Main Gate, a separate 90-frame desktop sample measured 16.7 ms median, 17.7 ms p95, 83 draw calls, and 44,080 triangles. These are automation-browser measurements, not physical-device guarantees.

Actual screenshots: [third-person desktop](screenshots/m6-third-person-desktop.png) and [mobile viewport](screenshots/m6-third-person-mobile.png). The mobile details card covers the avatar's lower body while keeping its head and backpack visible. A physical phone and full 3D collision sweep remain untested.

The M6 commit `cc06599` deployed through [GitHub Actions run 46908973197](https://github.com/allantrinidad-dot/campus-walk/actions/runs/46908973197). The [live site](https://allantrinidad-dot.github.io/campus-walk/) loaded the third-person avatar and CC BY scene at 1440 × 900 and 390 × 844. The Library photo on desktop and Student Union photo on the mobile viewport loaded; neither viewport overflowed horizontally, and the final public browser console had 0 errors or warnings.

## M7 free roam (2026-12-02)

The third-person character can now leave the guided path and explore the accessible flat campus. Camera-relative WASD, Shift to run, pointer-drag camera rotation, a mobile virtual joystick and RUN button, and a real-time minimap dot were tested in the production preview. The guided six-stop route remains available through the welcome screen, Guided tour button, and G key. The mobile information panel expands and collapses.

Collision uses a 0.36 m character radius, substepped movement, sliding along walls, and campus limits of x −55 to 60 and z −45 to 40. Buildings, walls, benches, trees, lamps, and other solid kit meshes register ground-level shapes; the camera checks its line of sight against the same shapes. The public site computes mesh boxes from the CC BY GLBs at load time; no Polyfork kit source, private collision data, or credentials are distributed. The local development kit uses its provided placement boxes. One low gate at the library issue desk has an additional hand-set blocker. Both the local kit and public GLB production preview had **0 hits in 937 quarter-metre samples** along the optional guided route.

In Chrome browser automation, W from the Library moved the character from (20, 2) to (23.03, −1.03), and the minimap dot moved with it. Holding the mobile joystick moved the character from (23.03, −1.03) to (24.97, −2.97) with a walking state. Moving right from Main Gate hit a Polyfork mesh at x −30.37 and then slid along it. A six-second Shift+W run reached x 59.64 and remained within the x 60 boundary while sliding along it; the reported hit was `campus boundary`. Mouse drag changed camera yaw and a nearby obstacle activated camera shortening. An earlier 0.9-second run covered 5.17 m versus 2.74 m walking from the gate; the run weight rose toward 1 and then decayed at idle. All six stops and photos loaded on the 390 × 844 viewport with reduced motion emulated, with immediate jumps and no horizontal overflow. Guided Next began a connected route transition; G returned to free roam. The final local production-preview console reported **0 errors and 0 warnings**, and all requested mesh and photo requests returned 200.

At Athletic Field, 90 animation frames in the automation browser measured 16.7 ms median / 16.8 ms p95 at 390 × 844, with 503 draw calls and 257,320 triangles; 16.7 ms median / 16.7 ms p95 at 1440 × 900, with 1,402 draw calls and 783,082 triangles. These measurements come from a browser automation environment and are not a physical phone benchmark. Rendering load is higher at the field than at the Student Union, and the 51 MB scene can take time to download. Collision uses conservative ground-level boxes and circles rather than continuous 3D mesh intersection; tight gaps and overhead geometry may be more restricted than their visible shape. A physical phone and independent accessibility audit have not been tested.

Actual production-preview screenshots: [free-roam desktop](screenshots/m7-free-roam-desktop.png) and [free-roam mobile viewport](screenshots/m7-free-roam-mobile.png).

The M7 commit `8d5e1e7` deployed through [GitHub Actions run 46921695217](https://github.com/allantrinidad-dot/campus-walk/actions/runs/46921695217). The [public site](https://allantrinidad-dot.github.io/campus-walk/) loaded its CC BY scene and collision world in default free mode at 1440 × 900 and 390 × 844. Library and Student Union photos loaded, the mobile joystick moved the student from (29, 15) to (29, 17.63), and neither viewport had horizontal overflow. The final public browser console had 0 errors and 0 warnings. The Actions workflow gave a Node runtime deprecation advisory for pinned Actions, though deployment passed.

## M8 location discovery (2026-12-04)

In free roam, approaching within 5 m of any of the six existing landmarks discovers it. A photo card shows the name, description, and purpose, fades in and out, and closes after eight seconds or once the player moves beyond 6.5 m. Discovery triggers once per approach. The card does not capture movement input. The Discovered button shows progress from 0/6 to 6/6 and lets players reopen any found location; Reset Discoveries clears saved progress. Found minimap pins are gold. Progress is stored locally in the browser with `localStorage` and may be cleared by browser storage settings. No new assets or paid services were added. The existing six landmarks are the meaningful mapped campus locations; nearby smaller fixtures are not counted as extra stops.

Production-preview browser checks covered first discovery, repeat selection, saved progress after reload, all six landmarks, reopening, reset, and a 390 × 844 layout with the card clear of the minimap and joystick and no horizontal overflow. The build verifier passed. A physical phone has not been tested.

The [Pages deployment run](https://github.com/allantrinidad-dot/campus-walk/actions/runs/47377594802) passed after updating the artifact upload action to v4. The [live site](https://allantrinidad-dot.github.io/campus-walk/) loaded its scene and collision world, showed Main Gate at 1/6, and had no horizontal overflow at desktop or 390 × 844 mobile viewport.

## M9 camera controls (2026-12-04)

Drag on the campus view to look up, down, and all the way around in free-roam first-person or third-person mode. Mouse and touch gestures use the same controls. The Camera button opens a sensitivity slider (0.4×–2×); the mouse wheel zooms the third-person view between 2.5 and 12 m. The camera eases toward input, limits vertical rotation before it can flip, stays above the ground, and shortens its third-person distance when the existing collision world detects buildings. WASD remains camera-relative on the ground.

The production build and public asset verifier passed. In local browser checks, upward and downward drags changed the actual view direction in both modes, left/right drags changed yaw, and wheel zoom changed follow distance. At 390 × 844, touch events changed yaw and pitch, the sensitivity slider worked, WASD moved with collision active, and the page had no horizontal overflow. A physical touch device has not been tested.

The [Pages run for the camera update](https://github.com/allantrinidad-dot/campus-walk/actions/runs/47380181273) passed. On the [live site](https://allantrinidad-dot.github.io/campus-walk/), the scene and collision world loaded, an upward desktop drag produced a positive camera pitch and upward view direction, and the 390 × 844 viewport showed the camera control and discovery counter without horizontal overflow.

## M10 quality release (2026-12-07)

Space or the touch JUMP button triggers a grounded jump. The Settings menu includes invert-Y, hoodie color, Low/Medium/High/Auto render scale, optional synthesized tonal ambience with volume and mute, and fullscreen. Audio begins only after a user interacts with its control. The welcome screen has an expanded controls tutorial. Finding all six landmarks announces completion to screen readers; the six-stop tour is preserved.

A production preview loaded the CC BY scene and 1,040 collision shapes. The route audit found 0 blocked samples in 937 quarter-metre samples. All six tour cards and photos loaded. A Space jump reached 0.44 m after 100 ms. At 390 × 844, horizontal overflow was 0 after a top bar correction. One Athletic Field mobile-viewport frame reported 668 draw calls, 402,392 triangles, and about 57 FPS; this is an instantaneous automation-browser sample, not a sustained performance result or device claim. [Actual mobile viewport screenshot](screenshots/premium-mobile-viewport.png).

The subsequent M10 work is recorded below.

Additional preview check: switching to Low graphics updated the live renderer setting, the ambience control changed to Mute after enabling volume, and the mobile viewport still had 0 horizontal overflow. The browser session ended with 0 console warnings and 0 errors. This was the available Chromium-based automation browser; Safari and Firefox were not run.


### M10 completion and checks

The public scene is served as a losslessly gzip-compressed GLB. Its transfer file is 4,336,846 bytes versus 53,005,316 bytes for the original source (91.8% smaller); the uncompressed file was removed from the current public artifact. Modern browsers decode the compressed file before GLTF parsing. The historical Git repository still contains the old GLB in earlier commits. The compressed scene retains the same CC BY 4.0 attribution in [ASSET_CREDITS.md](ASSET_CREDITS.md). Five original procedural student NPCs walk the collision-audited route and turn at its ends. Original cloud meshes drift and selected tree crowns sway. New flower beds add color along paths. Optional Web Audio wind, birds, and distance-synchronized footsteps start only after a sound control is used. Settings for graphics quality, invert-Y, sensitivity, and hoodie color persist locally; ambience remains off on reload.

Static scene meshes are spatially batched by compatible material and geometry. This lowers draw calls at the cost of some extra triangles when a batch crosses the view edge. Broad Polyfork mesh collision boxes are replaced with sampled ground-height footprints. A Main Gate opening probe at z=9 and x=-30 through -27 was clear after the change; the 937-sample route audit still found 0 blocked points. Direct stop camera placement chooses a clear follow direction; all six stops displayed the avatar without camera blockage in the desktop browser check. The responsive layout switches to compact navigation at 900 px, which kept the avatar visible in the 820 × 1180 tablet viewport.

Local production-preview checks in the Chromium automation browser covered the six photos and stop cards, all five guided legs (arrival times 3.2, 16.5, 5.5, 4.9, and 26.0 seconds), free walking and running, Space and touch jump (0.44 m height after 100 ms), camera yaw/pitch/zoom and view modes, six discoveries from 1/6 through the completion announcement, persistence after reload, settings, mobile joystick, audio state and generated footsteps, reduced motion, and layouts at 1440 × 900, 820 × 1180, and 390 × 844. The audio engine reported one bird call and three footstep triggers during the sampled session; this verifies scheduling, not perceived sound quality. A mobile sample showed five NPC positions changing, tree sway from 0.0046 to -0.0078 radians, and cloud x position moving 0.50 m over about 0.9 seconds. Chrome and Safari apps both loaded the production preview and displayed the tour; Safari also switched landmarks and exposed the settings. Firefox was not installed. No physical device was tested.

At 390 × 844, the Athletic Field preview used 51 draw calls and 63,683 triangles in the tested view. Low, Medium, Auto, and High rendered at 0.75, 1, 1.25, and 1.8 pixel ratio respectively, producing 184,836, 329,160, 513,785, and 1,066,338 canvas pixels; Low disabled shadows. Across 80 animation frames per mode, median frame intervals were 16.6–16.9 ms and p95 18.0–18.4 ms in the automation browser. These measurements show distinct rendering work but do not prove a physical-device frame rate. Fullscreen was denied by the automation browser, and the UI reported that it was unavailable. The local session included a synthetic pointer-capture error before a guard was added; the final console check is recorded in the release section below.

Actual screenshots from the production preview: [desktop](screenshots/m10-desktop.png), [tablet viewport](screenshots/m10-tablet-viewport.png), [mobile viewport](screenshots/m10-mobile.png), and [Athletic Field mobile viewport](screenshots/m10-field-mobile.png).

Remaining limits: the campus uses stylized low-poly source art; batching may render extra offscreen triangles; collision remains a 2D approximation rather than a full 3D sweep; audio quality was checked by engine state and event counts rather than a listening panel; native touch and physical-device performance were not tested. Browser fullscreen depends on host permission and user gesture. Modern `DecompressionStream` support is required when the static server does not decode gzip itself.

### M10 deployment

Commit `8f4d6c4` was pushed to `main`. [GitHub Pages run 47988681042](https://github.com/allantrinidad-dot/campus-walk/actions/runs/47988681042) completed successfully, including the build, artifact upload, and deployment steps. The [public site](https://allantrinidad-dot.github.io/campus-walk/) loaded the compressed CC BY scene and five NPCs with no asset error; its route audit reported 0 blocked points. All six public photo files decoded at 1440 × 900 resolution. Public 390 × 844 and 1440 × 900 layouts had 0 horizontal overflow, the Library card and avatar appeared on desktop, and the final public automation-browser console showed 0 errors and 0 warnings. Public verification used browser viewports, not physical devices.

A final character pass shortened the distance-based gait cycle and added a restrained torso response during turns and a small idle arm motion. The public sun shadow frustum was tightened from ±90 m to ±80 m for somewhat denser shadow texels. In local production preview after this pass, Library movement entered `walking`, returned to `idle` after release, advanced the gait phase, kept the route audit at 0 blocked samples, and produced 0 console errors or warnings. Visual foot planting on every terrain edge has not been independently measured.

## M11 — collapsible tour panel (2026-12-07)

Use **Hide tour** on the left navigation panel to slide it out of view. The **Tour stops** button reopens it; **H** toggles it from the keyboard. On narrow and touch viewports, the navigation panel slides down and the reopen button sits above the stop card. The six-stop tour, minimap, discovery card, movement, and camera controls remain available while the navigation panel is hidden. Reduced-motion preference removes the slide animation.

Local production-preview checks at 1171 × 942, 820 × 1180, 390 × 844, and 1440 × 900 found 0 horizontal overflow. Button clicks and H both toggled the panel. At the mobile viewport, the reopen button had a 12 px gap above the collapsed stop card. While hidden, walking changed the Library position and a camera drag changed yaw. All six stop cards remained selectable after reopening; the guided Restart and Next controls worked while the panel was hidden. The route audit still found 0 blocked points in 937 samples, and the final local console had 0 errors and 0 warnings. [Mobile open](screenshots/m11-sidebar-mobile-open.png), [mobile closed](screenshots/m11-sidebar-mobile-closed.png), and [desktop closed](screenshots/m11-sidebar-desktop-closed.png) are actual preview screenshots. Browser viewport checks are not physical-device tests.

M11 commit `1573a45` deployed through [GitHub Pages run 47990584646](https://github.com/allantrinidad-dot/campus-walk/actions/runs/47990584646). On the [public site](https://allantrinidad-dot.github.io/campus-walk/), the close button hid the panel, H reopened it, the licensed scene loaded, the route audit remained clear, and desktop/mobile viewports had 0 horizontal overflow. At 390 × 844, the reopen button retained a 12 px gap above the compact stop card. The public browser console had 0 errors and 0 warnings.
