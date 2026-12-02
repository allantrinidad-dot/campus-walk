# Campus Walk

A 3D interactive tour of a **fictional university**, built with Vite, Three.js, and Polyfork's free [University kit](https://polyfork.dev/kit/university-959b66) (`university-959b66`). Milestones M1–M6 are implemented. Public repository: https://github.com/allantrinidad-dot/campus-walk . Live site: https://allantrinidad-dot.github.io/campus-walk/ .

## Run locally

1. Run `npm ci`.
2. Run `npm run dev` and open `/campus-walk/` at the shown local address. The public CC BY mesh scene loads without an account or key.
3. Run `npm run build`, then `npm run preview` to check the deployable build.

For local development with Polyfork’s full 1,490-placement `buildKit()` and `stage()` runtime, sign in to a free Polyfork account, download the official University kit zip as `university-kit.zip`, and extract it with `unzip university-kit.zip -d public/kit`. The site automatically uses that local kit in development. The zip and its ES modules stay Git-ignored.

The deployable build uses official CC BY 4.0 Polyfork GLBs in `public/assets/`; it excludes Polyfork source modules and credentials. A missing scene or mesh produces a clear asset-loading notice and a simpler campus outline.

## Tour

Six stops: Main Gate, Clock Tower Quad, Library, Science Hall, Student Union, and Athletic Field. Choose **Start Tour** on the welcome screen. Next and Back follow a connected route; the sidebar, six-stop progress indicator, minimap pins, and number keys jump straight to a stop. Restart returns to Main Gate. W/S move along the path, A/D and dragging look around, and mobile has on-screen movement buttons. Cinematic view supports free camera movement and scroll zoom. Arrow Right / N goes forward, Arrow Left / B goes back, R restarts, and 1–6 jump to a stop. Tab and Enter work with the controls.

The stop data lives in [`waypoints.json`](waypoints.json). `position` is the ground anchor, `lookAt` is the landmark, and `kitPart` is an official asset ID. **Third-person view is the default:** an original low-poly student with a hoodie, sneakers, and backpack walks the fixed paved route while the camera follows behind. W/S or on-screen arrows move along the route; A/D and dragging look around. Press V or the view button to cycle through third-person, first-person walking at 1.78 m, and the elevated cinematic view. Next and Back animate along connected paths; direct stop jumps relocate instantly. Arrow Right/N and Arrow Left/B change stops, R restarts, and 1–6 jump to a stop. Reduced-motion preference makes stop changes immediate and disables avatar motion animation.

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
