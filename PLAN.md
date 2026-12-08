# Campus Walk plan

## M1 — repository and kit discovery

**Status:** Setup complete; account-specific MCP identity check remains unavailable in this session.

- Git repository and project guidance created before website work.
- Polyfork account MCP endpoint registered and OAuth login succeeded.
- The signed-in account page displayed **Free** (user confirmed), and the official University kit zip downloaded through that account.
- The public `who_am_i` call reports anonymous because it was sent to the public `/mcp` endpoint without an account bearer. A direct `/mcp/account` call returns 401 without that bearer. This session's exposed MCP tools did not include the authenticated Polyfork connection, so account-specific `who_am_i` could not be completed. No credential was copied into the project.
- Public `list_kits` and `get_kit` confirmed 61 free parts, a finished kit, and a 1,490-placement recipe. See `README.md`.

## M2 — 3D campus

**Status:** Implemented and browser tested. No deployment.

- Vite and Three.js 0.180.0 installed.
- Official University `buildKit({ folder: '/kit/' })` builds the 1,490-placement scene. Official `stage()` supplies golden-hour lighting and shadows with tone mapping off.
- `get_terrain({ id: 'university-959b66' })` reported that the kit has **no terrain program**. The campus uses the kit's floor tiles on flat ground plus a custom turf plane, connected paths, and athletic field.
- `preview_scene` was used to review nine matching free assets; the complete layout was inspected through `get_kit` and the downloaded `LAYOUT.json`.
- All six stops, landscape pieces, tour controls, loading screen, and clear missing-kit notice are in place.
- Chrome desktop and mobile viewport checks passed with kit loaded, no missing assets, and no console errors or warnings. See `README.md` for measured performance and screenshots.

## M3 — six waypoints

**Status:** Implemented and browser tested.

- `waypoints.json` contains the six requested stops in order, each with `id`, `order`, `title`, `description`, `position`, `lookAt`, `kitPart`, `photo`, and `durationSec`.
- Every `kitPart` value was checked against the official kit's `CREDITS.txt`. The library, science, union, and field IDs refer to representative free kit parts near custom landmark geometry.
- Guided Next and Back transitions follow connected horizontal route segments. The camera tracks the route from a clearance height above the tallest kit structure to avoid buildings and ground; direct jumps and Restart relocate immediately. Rotation eases toward the path ahead and then the stop's `lookAt` target.

## M4 — tour interface

**Status:** Implemented and browser tested.

- Welcome and Start Tour, current stop details, six-stop progress controls, Next, Back, Restart, minimap, direct jumps, keyboard shortcuts, responsive layout, and reduced-motion behavior are in place.
- All campus references are labelled fictional. Six scene-only photos were captured from the running tour.
- Chrome checks covered all six stops at 1440 × 900 and 390 × 844, the guided route, direct jumps, keyboard, reduced motion, photos, and console. See `README.md`.

## M5 — walking view and release (2026-12-01)

**Status:** Complete; public repository and GitHub Pages verified on 2026-12-01.

- Added a 1.78 m walking camera constrained to the connected promenade; cinematic orbit remains available by button or V.
- Moved the Library and Science Hall anchors away from walls, placed Athletic Field beside the track, and shifted the north promenade around the kit's conservative collision hull. Polyfork `blocked()` returned zero hits at 236 one-metre route samples in the local `buildKit()` scene.
- Published asset design: official CC BY 4.0 `scene.glb` and seven matching free GLBs in `public/assets/`, with individual credits in `ASSET_CREDITS.md` and a distributable attribution file. The downloaded `.mjs` kit and zip remain ignored and are removed from build output.
- Vite base path is `/campus-walk/`. A Pages workflow builds, checks, and deploys `dist/` from `main` using free GitHub Actions and Pages.
- The production build and local Chrome preview loaded the public GLBs. A desktop walking screenshot is at `screenshots/m5-walking-library.png`. The mobile viewport six-stop check reported 1.78 m camera height at every stop.
- Public repository: https://github.com/allantrinidad-dot/campus-walk . GitHub Pages: https://allantrinidad-dot.github.io/campus-walk/ . The `Deploy Campus Walk` Actions run 46770541686 passed. The public page loaded the scene and photos at 1440 × 900 and 390 × 844 with no console errors or warnings.

### Asset and licensing risk

- The public scene GLB is about 51 MB, so first load can be slow on a limited connection. Its source modules cannot be redistributed, and the build verifier removes them.
- GitHub warns that the scene GLB is just above its recommended 50 MB file size. The push succeeded. The Pages workflow completed with an advisory that some pinned Actions target Node 20, which GitHub currently runs on Node 24.
- The path audit samples the kit's 2D conservative collision map at one-metre spacing; it is not a continuous 3D collision proof. A physical mobile device has not been tested.

### Changelog

- 2026-12-01: M1 kit discovery and project setup.
- 2026-12-01: M2 Polyfork scene and custom campus; M3 six waypoints; M4 tour interface.
- 2026-12-01: M5 walking rail, license-safe mesh build, Pages configuration, and release checks.

## M6 — animated third-person student (2026-12-02)

**Status:** Complete, committed, and deployed on 2026-12-02.

- Added an original low-poly student made of Three.js meshes with casual clothes, sneakers, hair, and backpack. Hinged limbs, torso bob, and idle sway are animated in code. The walk cycle advances in proportion to world distance, with a 1.55 m stride.
- Made third-person the default. The camera follows a point behind the avatar on the existing route, with damping for position and aim. Direct jumps snap safely; cinematic-to-character changes project back onto the route. The V key and button cycle among third-person, first-person, and cinematic views.
- Preserved all six stops, photos, minimap, navigation, reduced-motion behavior, golden-hour lighting, and the same public CC BY Polyfork meshes. No new purchased or third-party character assets were added.
- Checked all six third-person stops at 1440 × 900 and 390 × 844 with loaded photos and no horizontal overflow. A 0.9-second W hold travelled 3.11 m; leg phase advanced 12.621 radians and returned to idle after release. Heading eased through a path corner. Guided travel animated and returned to idle. First-person and cinematic modes remained selectable; reduced motion made navigation immediate.
- The local Polyfork `blocked()` check still found 0 hits in 236 one-metre route samples at 0.45 m clearance. Desktop and mobile production-preview frame samples and screenshots are in `README.md`.
- Commit `cc06599` pushed to the existing public repository. GitHub Pages workflow run 46908973197 passed. The live URL loaded the third-person scene and photos at 1440 × 900 and 390 × 844 with no horizontal overflow or browser console errors or warnings.
- Risks: the fixed-route collision check is sampled 2D data, not a continuous 3D collision proof. The mobile tour card covers the avatar's lower body. A physical phone has not been tested.

### Changelog continuation

- 2026-12-02: M6 original student model, route-synced animation, third-person follow camera, and three-view switcher.

## M7 — open-world free roam (2026-12-02)

**Status:** Complete, committed, deployed, and publicly verified on 2026-12-02.

- Default third-person mode now moves freely across the accessible campus with camera-relative WASD, Shift run, acceleration and damping, smooth heading, and distance-synced walk/run cycles. First-person and elevated cinematic views remain selectable.
- Added ground-level collision for custom buildings, walls, trees, benches, lamps, signs, and official kit meshes, with spatial indexing, small movement steps, wall sliding, and finite campus bounds. In production, the shapes are built at load time from CC BY GLB geometry; local development uses the official `buildKit()` placement boxes. A blocker closes the narrow library issue-desk gate. The follow camera shortens its distance when an obstacle enters its line of sight.
- Added pointer-drag camera rotation, mobile joystick and RUN button, live minimap tracking, guided/free mode switch, and a collapsible mobile information panel. The original six stops, photos, keyboard controls, golden-hour lighting, and reduced-motion behavior remain.
- Local kit and production GLB route audits each found 0 blocked points in 937 quarter-metre samples. Production-preview browser tests covered six mobile stops and photos, guided travel, free movement, Shift run, campus boundary collision, camera drag and obstruction, joystick movement, panel collapse, reduced motion, desktop/mobile overflow, asset requests, and console. Actual performance measurements and screenshots are in `README.md`.
- Asset list remains the official CC BY University scene and seven individual free GLBs, six original scene photos, original Three.js avatar and campus geometry, and Three.js runtime. No new third-party assets or paid services were added.
- Remaining risks: conservative 2D collision may close visible narrow gaps; the field is render-heavy; the public scene is 51 MB; a physical phone and independent accessibility audit have not been tested.
- Commit `8d5e1e7` pushed to the existing public repository. [GitHub Pages run 46921695217](https://github.com/allantrinidad-dot/campus-walk/actions/runs/46921695217) passed. The public URL loaded the CC BY scene, free mode, collision, Library and Student Union photos, and mobile joystick; neither 1440 × 900 nor 390 × 844 overflowed, and the browser console had 0 errors or warnings. The workflow emitted a Node 20 deprecation advisory for pinned Actions but deployed successfully.

### Changelog continuation

- 2026-12-02: M7 unrestricted manual exploration, collision world, follow-camera obstruction checks, mobile touch controls, and guided/free mode switch.

## M8 — automatic location discovery (2026-12-04)

**Status:** Complete, committed, deployed, and publicly verified on 2026-12-04.

- All six existing landmark anchors trigger discovery in free roam within 5 m, with a 6.5 m exit threshold to prevent repeated triggers while standing nearby.
- Responsive photo cards include location name, description, and purpose. They fade, dismiss after eight seconds or on exit, and leave movement controls usable. Discovered locations can be reopened from the counter menu.
- Counter, discovered minimap pins, localStorage persistence, and Reset Discoveries are implemented. Reset suppresses immediate rediscovery until the player leaves the current landmark area.
- Production build passed. Browser checks found 1/6 through 6/6, restored saved progress after reload, reopened a location, checked reset, and found no horizontal overflow or overlap with mobile map and joystick at 390 × 844.
- No new external assets or services; existing six major landmarks are the counted locations. Physical device testing remains open.
- Initial push `1702d9c` passed the Pages build but deployment failed because the old upload action produced no usable artifact. Commit `9b94580` upgraded `upload-pages-artifact` from v3 to v4; [Pages run 47377594802](https://github.com/allantrinidad-dot/campus-walk/actions/runs/47377594802) passed. The live site loaded the scene and collision world, discovered Main Gate at 1/6, and had no horizontal overflow at desktop or 390 × 844 mobile viewport.

## M9 — improved camera controls (2026-12-04)

**Status:** Complete, committed, deployed, and publicly verified on 2026-12-04.

- Mouse and touch drags now rotate yaw freely and pitch through a safe range of ±1.32 radians in first- and third-person views. Camera direction and third-person radius ease toward the player's input; the Camera slider adjusts drag sensitivity from 0.4× to 2×. Third-person mouse wheel zoom spans 2.5–12 m.
- Ground height remains clamped and the existing collision ray shortens third-person camera distance near buildings. Yaw alone drives camera-relative movement; pitch does not move the player vertically.
- Build and public verifier passed. Desktop browser checks covered up, down, left, right, first-person, and wheel zoom. Mobile viewport checks covered touch gestures in both views, sensitivity, collision-enabled WASD, guided mode, retained discovery progress, and no horizontal overflow. Browser console showed zero warnings and errors. A physical phone remains untested.
- Commit `67de5dd` pushed and [Pages run 47380181273](https://github.com/allantrinidad-dot/campus-walk/actions/runs/47380181273) passed. The live site loaded the scene and collision world; an upward drag produced positive camera pitch and view direction. Its mobile viewport showed the camera control and discovery counter without horizontal overflow.

## Constraints

- Use free services only. Never expose or commit credentials. Do not modify previous projects. Deploy only when instructed by the user (authorized for M5).

## M10 — quality upgrade (2026-12-07)

**Status:** Release candidate built and tested; deployment verification is recorded below.

- Added Space and touch jump, original hoodie color control, invert-Y, four graphics presets, fullscreen, a controls tutorial, an all-six discovery announcement, and optional synthesized ambience with volume and mute.
- The original route, six stops, discovery storage, collision world, reduced-motion support, photos, and license-safe build remain in place.
- Production build and public asset verifier passed. Preview loaded the scene and 1,040 collision shapes, route audit found 0 blocked samples in 937 checks, six stop photos completed, Space jump reached 0.44 m after 100 ms, and mobile viewport overflow was 0 at 390 × 844. Browser metrics at Athletic Field showed 668 draw calls and 402,392 triangles on a mobile viewport; one instantaneous frame sample was about 57 FPS, which is not a sustained benchmark.
- Open: visual asset pass, animated NPCs/landscaping, original footsteps/birds/wind, GLB compression, full settings persistence, comprehensive movement and camera regression checks, Safari/Firefox and tablet checks, credentials scan, commit/push/Pages verification. No physical device was tested.
- A settings interaction check confirmed Low graphics, volume/mute UI, and 0 mobile overflow; the available Chromium-based browser reported 0 console warnings and errors. Safari and Firefox were not run.


### M10 continuation (2026-12-07)

- Added five original walking NPC students, swaying tree crowns, drifting clouds, flower beds, procedural wind/bird/footstep audio, saved visual preferences, mobile settings focus behavior, and clearer stop camera framing.
- Replaced the 53,005,316-byte raw public GLB with a 4,336,846-byte losslessly gzip-compressed delivery file. The loader handles servers that do and do not set `Content-Encoding: gzip`. Updated build verification and asset credits.
- Batches static meshes in 4 m spatial cells. Improved conservative collision for broad Polyfork meshes by sampling geometry at ground height; a gate opening is now clear. The fixed route remains clear at all 937 samples.
- Tested all five guided legs, six landmark photos and discovery progress, free walking/running, jump, camera modes and drag/zoom, touch controls, settings persistence, audio scheduling, reduced motion, and desktop/tablet/mobile viewports in the local production preview. Installed Chrome and Safari apps loaded the scene; Firefox was unavailable. See README for actual measurements and screenshots.
- Release caveats: no physical-device test, no objective listening assessment, no full 3D collision sweep, and fullscreen could not be granted in browser automation. Final deployment status below.
- Commit `8f4d6c4` pushed. [Pages run 47988681042](https://github.com/allantrinidad-dot/campus-walk/actions/runs/47988681042) succeeded. The public site loaded the compressed scene, five NPCs, all six photo files, and the Library card at desktop size. Its route audit had 0 blocked points; mobile and desktop viewports had 0 horizontal overflow and the public browser console had 0 errors and warnings.
- Final polish: shorter distance-based strides, eased torso turning and idle arm motion, and a tighter public shadow frustum. Local Library walk-to-idle transition, route audit, build, and console passed after this change.

## M11 — collapsible tour panel (2026-12-07)

**Status:** Implemented and locally tested; deployment verification below.

- Added a visible Hide tour button, a separate Tour stops reopen button, H keyboard shortcut, and a smooth desktop side slide/mobile downward slide. The hidden navigation is inert and `aria-hidden`; focus moves to the reopen control when needed. Reduced-motion preference disables the animation.
- Kept stop details, minimap, movement, and camera independent of sidebar visibility. Adjusted the compact layout so its close button and reopen control do not overlap the stop card.
- Production build passed. Local browser checks covered button and H toggles, movement and camera while hidden, all six cards, guided Restart/Next, reduced motion, desktop/tablet/mobile overflow, and console. The 937-sample route audit remained clear. See README for screenshots and measured positions.
- Commit `1573a45` pushed and [Pages run 47990584646](https://github.com/allantrinidad-dot/campus-walk/actions/runs/47990584646) succeeded. Public browser checks verified close and H reopen, scene load, clear route audit, 0 overflow at desktop/mobile sizes, and 0 console errors or warnings.
