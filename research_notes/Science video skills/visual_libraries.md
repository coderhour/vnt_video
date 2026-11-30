# Visual libraries for science videos in a Remotion 4 / React 19 pipeline

Context: `/home/brad/code/vnt_video/studio/package.json` pins `remotion` / `@remotion/cli` / `@remotion/player` 4.0.484, `react` / `react-dom` 19.2.7, `katex` 0.16.22, `esbuild` 0.28.1, `typescript` 6.0.3. No 3D, physics, chemistry or plotting packages are installed yet.

The hard rule for everything below comes from Remotion: "All animations in Remotion must be driven by the value returned by the useCurrentFrame() hook". Any other animation method needs "an integration that supports synchronizing the timing with Remotion" — [Remotion third-party docs](https://www.remotion.dev/docs/third-party). In practice that means a library is usable if it is a pure render function of props (SVG/DOM/canvas drawn synchronously from data) and unusable as-is if it drives itself with requestAnimationFrame, internal timers or `Math.random`.

Research note: I made about 18 tool calls. Items marked **[prior knowledge, not re-verified]** come from my training data (cutoff mid-2026) and were not confirmed against a live source this session. The report writer should treat them as lower confidence.

## Physics: matter.js, planck.js, rapier, cannon-es — determinism and precompute patterns

### Takeaway
None of these engines can run "live" inside a Remotion frame. The pattern Remotion endorses is to **bake** the simulation: step it with a fixed timestep before render (in a script or a memoised pure function), store an array of states per frame, and index it with `useCurrentFrame()`. For most school-level physics (projectiles, pendulums, springs, orbits, collisions of 2–3 bodies), closed-form or hand-integrated equations are simpler and fully deterministic. Rapier's `-deterministic` builds are the only engine with a documented cross-platform determinism guarantee.

### Cited Findings
- Remotion has no direct Matter.js integration. Its docs link two examples that "bake" Matter.js into a timeline to sync with Remotion: a [GitHub discussion (#4373)](https://github.com/orgs/remotion-dev/discussions/4373) and a [pool-game example, hylarucoder/remotion-physics](https://github.com/hylarucoder/remotion-physics) — [Remotion third-party docs](https://www.remotion.dev/docs/third-party)
- Remotion's built-in `spring()` gives spring physics deterministically per frame. `@react-spring/web` is incompatible because it uses requestAnimationFrame internally — [Remotion third-party docs](https://www.remotion.dev/docs/third-party); the rAF claim comes from a community skill file ([skills.sh spring-animation](https://skills.sh/notedit/happy-skills/spring-animation)), not official docs.
- matter.js 0.20: per its migration notes, the Runner now defaults to a fixed, deterministic timestep — [matter-js PR #1254](https://www.Github.com/liabru/matter-js/pull/1254). Older reports say matter.js is not frame-rate independent whatever delta you pass — [Phaser issue #3957](https://github.com/photonstorm/phaser/issues/3957). So call `Engine.update(engine, 1000/fps)` with a constant delta, and never use `Runner`.
- Rapier (WASM): the docs say the JS/WASM version is "fully cross-platform deterministic", but initial values must come from deterministic operations, and transcendental functions such as `Math.sin` / `Math.cos` may give different results on different platforms — [rapier.rs determinism guide](https://rapier.rs/docs/user_guides/javascript/determinism)
- Since Rapier.js 0.17.2, the plain `@dimforge/rapier2d` / `rapier3d` packages are built **without** the enhanced-determinism feature. To keep it, use `@dimforge/rapier2d-deterministic` / `rapier3d-deterministic`. These are less optimised than the standard and SIMD builds. Standard builds are deterministic on one machine but not across platforms — [rapier2d README on unpkg](https://unpkg.com/@dimforge/rapier2d@0.17.3/README.md); [socket.dev rapier3d-deterministic 0.19.0](https://socket.dev/npm/package/@dimforge/rapier3d-deterministic/overview/0.19.0)
- `-compat` variants (e.g. `@dimforge/rapier2d-deterministic-compat`) inline the WASM as base64 for bundlers that struggle with separate `.wasm` files. The package is larger — [socket.dev rapier2d-deterministic-compat](https://socket.dev/npm/package/@dimforge/rapier2d-deterministic-compat). This matters here because the vnt export path bundles with esbuild (`studio/export/build.mjs`).
- A general fixed-tick deterministic-physics pattern is described in [@rpgjs/physic README](https://app.unpkg.com/@rpgjs/physic@5.0.0-alpha.21/files/README.md). It is not Remotion-specific.

### Inferences
- Recommended pattern: write `simulate(params) → Frame[]` and run it once, either at module load (memoised by props) or in a Node prebuild script that writes `public/<slug>/sim.json`. The component then reads `sim[frame]`. Precomputing to JSON is the safest choice. Remotion renders frames in parallel across tabs (`--concurrency`), and the in-browser Player seeks randomly, so every tab must get identical data. A JSON file guarantees that even if a WASM engine differed between processes.
- Never step physics inside render based on "previous frame" state: parallel and out-of-order frame rendering breaks it.
- planck.js (a Box2D port) and cannon-es can be baked the same way. **[prior knowledge, not re-verified]**: planck.js is MIT and pure JS; cannon-es is the maintained fork of cannon.js (MIT), which has seen little activity in recent years. Neither has a documented cross-platform determinism guarantee, which is one more reason to bake to JSON.
- For textbook physics videos, analytic solutions such as x(t) = v₀t + ½at² or θ(t) = θ₀cos(ωt) are exactly reproducible, easy to narrate ("the formula drives the animation"), and need no dependency. Use an engine only for genuinely chaotic, many-body scenes (Galton board, gas particles, a pile of blocks). Even then, a hand-written Verlet integrator with a seeded PRNG is often less code.
- Remotion exports its own seeded `random(seed)`, which replaces `Math.random` for particle jitter. **[prior knowledge, not re-verified]**

### Gaps
- I could not open the content of discussion #4373 or the remotion-physics repo to confirm their exact code patterns.
- I did not verify current npm versions or maintenance dates for matter-js, planck, or cannon-es.

## 3D: @remotion/three, react-three-fiber, drei — caveats

### Takeaway
Use `@remotion/three`'s `<ThreeCanvas>` (an R3F Canvas wrapper). Drive every animated value from `useCurrentFrame()`, never from R3F's `useFrame()`. Use the ANGLE GL backend when rendering, and wrap any `<Sequence>` inside the canvas with `layout="none"`. Drei helpers that animate themselves (auto-rotate controls, Float, etc.) break the frame-purity rule. Static drei helpers (Text, geometry, environment) are fine if their assets load before the frame is captured.

### Cited Findings
- `<ThreeCanvas>` wraps R3F's Canvas and syncs with `useCurrentFrame()`, so Remotion hooks work inside it. "Animations are now not inside a useFrame() hook, but directly rendered into the markup." — [Remotion @remotion/three docs](https://www.remotion.dev/docs/three)
- During render, ThreeCanvas forces `frameloop` to `'never'` whatever you pass, and re-renders on demand via `advance()` — [Remotion ThreeCanvas docs](https://www.remotion.dev/docs/three-canvas)
- `<Sequence>` renders a wrapper `<div>` by default, which breaks inside the canvas. Pass `layout="none"` — [Remotion three docs](https://www.remotion.dev/docs/three)
- Three.js does not work with the default OpenGL renderer during render. Set `Config.setChromiumOpenGlRenderer('angle')` in `remotion.config.ts`, and for SSR APIs (`renderMedia()`, `renderFrames()`) pass `chromiumOptions: { gl: "angle" }` — [Remotion three docs](https://www.remotion.dev/docs/three)
- `useVideoTexture()` and `useOffthreadVideoTexture()` are deprecated. Use `@remotion/media` for video textures — [Remotion three docs](https://www.remotion.dev/docs/three)
- `<ThreeWebGPUCanvas>` (`@remotion/three/webgpu`) supports the WebGPU renderer and TSL node materials. It is experimental and uses the same useCurrentFrame rule — [Remotion three-webgpu-canvas docs](https://convert.remotion.dev/docs/three-webgpu-canvas)
- Community Remotion rule sets ban `useFrame()` outright because it causes flicker during render. This is third-party guidance — [creem.io remotion-best-practices 3d rule](https://docs.creem.io/.cursor/skills/remotion-best-practices/rules/3d)
- Headless WebGPU in Puppeteer has been reported to give a blank canvas even with a GPU present — [three.js forum](https://discourse.threejs.org/t/what-is-the-current-state-of-headless-rendering-with-webgpu/82600)

### Inferences
- Pin `three`, `@react-three/fiber` and `@react-three/drei` to versions compatible with React 19. R3F v9 is the React-19 line **[prior knowledge, not re-verified]**. `@remotion/three` must match 4.0.484 exactly, like the other `@remotion/*` packages.
- Texture or GLTF loaders (drei `useGLTF`, `useTexture`) suspend. Wrap scenes in Suspense, and check that the render waits for them. Remotion's `delayRender` / `continueRender` is the general mechanism **[prior knowledge, not re-verified for ThreeCanvas specifically]**.
- Stay on WebGL with ANGLE and avoid WebGPU for final renders until headless support is proven on this machine.
- For most science 3D (crystal lattices, orbitals, 3D vectors, a rotating molecule), plain R3F primitives plus `interpolate()` on the camera and rotation are enough. Drei is optional.

### Gaps
- I did not find official guidance on drei compatibility, Suspense/delayRender inside ThreeCanvas, or how WebGL behaves under `--concurrency`.

## Chemistry: mhchem, SmilesDrawer, RDKit.js, OpenChemLib, 3Dmol.js, Mol*, NGL

### Takeaway
For equations, KaTeX's bundled mhchem contrib (`import "katex/contrib/mhchem"`) adds `\ce{}` and `\pu{}` to the existing KaTeX 0.16 setup at almost no cost. For 2D structures, **RDKit.js (`mol.get_svg()`)** and **SmilesDrawer (`SvgDrawer`)** both give static SVG strings or elements that are trivially frame-pure, and the simplest pipeline is to pre-generate SVGs. For 3D molecules, WebGL viewers (3Dmol.js, Mol*, NGL) run their own render loops. Either pre-render image sequences or stills with them, or rebuild the molecule as spheres and cylinders in R3F with frame-driven rotation.

### Cited Findings
- mhchem adds `\ce` and `\pu` to KaTeX. It is not part of core KaTeX and must be included separately. In the browser, its script goes after KaTeX and before auto-render — [KaTeX mhchem README (0.16.47)](https://cdn.jsdelivr.net/npm/katex@0.16.47/contrib/mhchem/README.md). The README also exists for 0.18.1, so KaTeX has moved past 0.16 — [katex@0.18.1 mhchem README](https://unpkg.com/katex@0.18.1/contrib/mhchem/README.md)
- ES import: `import "katex/contrib/mhchem"`, then `katex.render("\\ce{H2O}", el)` — [tessl registry mirror of KaTeX 0.16 docs](https://tessl.io/registry/tessl/npm-katex/0.16.0/files/docs/chemistry.md) (third-party mirror; confirm against the package's `contrib/` folder).
- RDKit.js MinimalLib: `get_svg()` defaults to 250×200, `get_svg(width, height)` sets the size, and `get_svg_with_highlights(details)` takes a JSON details string — [minilib.h](https://sources.debian.org/src/rdkit/202209.3-1/Code/MinimalLib/minilib.h). The option sets differ between 2021 and 2025 docs, so check your version — [RDKit.js getting started (2025.3.4)](https://cdn.jsdelivr.net/npm/@rdkit/rdkit@2025.3.4-1.0.0/dist/GettingStartedInJS.html). Official repo: [rdkit/rdkit-js](https://github.com/rdkit/rdkit-js)
- SmilesDrawer 2.x: `SmilesDrawer.parse()`, then draw with a canvas `Drawer` or an `SvgDrawer` targeting an SVG element, with width/height options and themes ('light') — [SmilesDrawer 2.3.0 README](https://cdn.jsdelivr.net/npm/smiles-drawer@2.3.0/README.md); [reymond-group/smilesDrawer](https://www.Github.com/reymond-group/smilesDrawer)
- OpenChemLib is used to render inline SVG by `rehype-smiles` — [rehype-smiles readme](https://app.unpkg.com/rehype-smiles@1.0.3/files/readme.md). I found no direct API docs.
- Mol* headless: `HeadlessPluginContext` renders without a DOM, using the `gl` npm package, and saves PNG/JPEG. Its screenshot helper sets `preserveDrawingBuffer: true`. The image-generator app waits a fixed 2 s timeout rather than a readiness signal — [molstar 5.8.0 headless-plugin-context.d.ts](https://cdn.jsdelivr.net/npm/molstar@5.8.0/lib/mol-plugin/headless-plugin-context.d.ts); [TmMolStar headless-screenshot.ts](https://git.enzim.ttk.hu/web/TmMolStar/src/9e91a242bf896c2997d20d07d2ac860222827025/src/mol-plugin/util/headless-screenshot.ts); [moleculekit molstar render](https://software.acellera.com/moleculekit/reference/moleculekit.viewer.molstar.render.html)
- Running WebGL headless generally needs `preserveDrawingBuffer: true` for pixel readback. GPU headless Chrome can use `--use-gl=egl` — [headless-gl gist](https://gist.github.com/crabmusket/b164c9b9d3c43db9bddbfb83afde0319); [Verge3D SSR guide](https://www.soft8soft.com/docs/manual/en/programmers_guide/Server-Side-Rendering.html)

### Inferences
- **Equations:** add one import next to the existing KaTeX setup (wherever `lib/` renders math) to get `\ce{2H2 + O2 -> 2H2O}`, state symbols, arrows and charges. It is the cheapest science upgrade available. Check that the KaTeX CSS and fonts already bundled cover mhchem output (they should, since mhchem expands to ordinary KaTeX).
- **2D molecules:** generate SVG once (RDKit.js in Node, or SmilesDrawer at build time) and save it to `public/<slug>/*.svg`, or inline the SVG string into a React component. Bond-by-bond "drawing" animations can then use the existing SVG stroke-dash techniques. RDKit's WASM (~several MB **[prior knowledge, not re-verified]**) is best kept out of the vnt offline Player bundle, which is another reason to pre-generate.
- **3D molecules:** 3Dmol.js, NGL and Mol* each own a WebGL canvas and an animation loop. Making them frame-pure would mean setting the camera from `useCurrentFrame()` and forcing a synchronous redraw each frame. That is possible in principle but undocumented. A more robust route: take atom coordinates from a PDB/SDF/XYZ file and draw spheres and cylinders in `<ThreeCanvas>`. Typical school molecules (H₂O, CH₄, NaCl lattice) have well under 100 atoms.
- Licenses **[prior knowledge, not re-verified]**: RDKit is BSD-3, SmilesDrawer MIT, OpenChemLib BSD-3, 3Dmol.js BSD-3, Mol* MIT, NGL MIT.

### Gaps
- I found no 3Dmol.js-specific documentation on headless/puppeteer rendering, `pngURI`, or disabling its render loop.
- I did not verify current versions or bundle sizes of RDKit.js, OpenChemLib or 3Dmol.js.

## Biology / earth science diagram sources

### Takeaway
BioRender's terms forbid commercial use on the free plan. Its help center says a monetized YouTube channel needs a paid Industry license, plus the credit "Created with BioRender.com". Vantee videos are marketing for a commercial product, so assume the Industry license is required or avoid BioRender. Wikimedia Commons SVGs are a usable alternative if each file's license (often CC BY-SA) is checked and credited. Simple cells, DNA helices and planetary diagrams are easy to draw as parametric SVG in React, which also keeps them animatable.

### Cited Findings
- On the free plan, BioRender figures may be used on YouTube or social media only if there is no personal profit. Monetized channels need an Industry License — [BioRender help: YouTube/social media](https://help.biorender.com/en/articles/6341666-can-i-use-biorender-for-youtube-videos-or-on-my-social-media); [BioRender help (gb)](https://help.biorender.com/hc/en-gb/articles/17605449336605-How-to-use-figures-in-YouTube-videos-and-social-media)
- Every use needs the credit "Created with BioRender.com" or the figure's URL — same source as above.
- Conflict: the free plan's pricing and terms say "No commercial use or publication" and that the Basic license does not allow "publishing or commercial purposes", which is stricter than the help article — [BioRender pricing](https://biorender.com/pricing); [Basic license](https://biorender.com/basic-license). Industry terms: [BioRender Industry License](https://www.biorender.com/industry-license)

### Inferences
- A Vantee channel that promotes a paid app counts as commercial use even before ad revenue. Use BioRender only under an Industry license.
- Wikimedia Commons **[prior knowledge, not re-verified]**: files carry per-file licenses (public domain, CC BY, CC BY-SA). CC BY-SA is a ShareAlike license, so a modified diagram may itself have to be released under CC BY-SA. Simplest is to prefer public-domain or CC BY files and credit them in the YouTube description. Commons SVGs are often messy (embedded fonts, huge path counts), so clean them in Inkscape or SVGO before animating.
- Other free sources to check **[prior knowledge, not re-verified]**: Servier Medical Art / SMART (CC BY 4.0, biology clip art), NASA imagery (generally public domain), NOAA, and USGS (public domain).
- For DNA, cells, the water cycle or plate tectonics, a hand-built SVG/React component can animate its parts (unzip a helix, divide a cell), which a static clip-art SVG cannot. This fits the repo's existing approach of animated diagrams.

### Gaps
- I did not research dedicated JS "cell/DNA" libraries. I know of no maintained one aimed at video, and searching for one was cut for budget.
- I did not verify Wikimedia's or Servier's terms during this session.

## Circuits and wave/field visualisations

### Takeaway
For circuit schematics, **schemdraw** (Python) writes clean SVG with no LaTeX and is the easiest to pre-generate into `public/`. **lcapy** and **CircuitTikZ** give textbook-quality output but need a LaTeX toolchain plus `dvisvgm`, and labels can come out as glyph paths or font-dependent text. Waves and fields (sine waves, standing waves, E/B field lines, vector fields) are best done as SVG paths computed from `frame` in React, because they are just functions of time.

### Cited Findings
- Schemdraw writes SVG directly (set a filename on the Drawing). It also draws timing diagrams, state machines and flowcharts — [schemdraw on PyPI](https://pypi.org/project/schemdraw)
- lcapy draws schematics from a netlist through CircuitTikZ, so it needs LaTeX. Every component needs an explicit orientation — [lcapy schematics docs](https://lcapy.readthedocs.io/en/stable/schematics.html)
- One author calls CircuitTikZ "powerful and flexible" but "confusing and poorly documented" (a single opinion) — [svg-schematic on PyPI](https://pypi.org/project/svg-schematic/0.7.0/)
- The LaTeX-to-SVG route is pdflatex then `dvisvgm --pdf` (or pdf2svg). Label text in SVG output needs special handling, and font inheritance varies by browser — [Circuit_macros SVG examples](https://ece.uwaterloo.ca/~aplevich/Circuit_macros/html/examplesDPVs.html); [Circuit_macros examples v11.2](https://ece.uwaterloo.ca/~aplevich/Circuit_macros/html/examples.html)

### Inferences
- Pipeline: write a Python script per video, `schemdraw → public/<slug>/circuit.svg`. Inline the SVG (not `<img>`) so React can highlight a component, animate current dots along wire paths, or fade labels. Give the elements ids or classes to make that possible.
- `dvisvgm` with `--no-fonts` converts glyphs to paths, which avoids the font-inheritance problem in headless Chrome **[prior knowledge, not re-verified]**.
- For analysis visuals (an RC charging curve, AC phasors), compute in TS and draw with SVG or Mafs instead of exporting from Python.

### Gaps
- I did not search for JS-native circuit renderers (e.g. CircuitJS, a Java/GWT simulator, is interactive and not a frame-pure renderer **[prior knowledge]**).

## Plotting: D3, function-plot, Mafs, JSXGraph, visx

### Takeaway
Use libraries as **pure SVG generators**: D3's math modules (scales, shapes, contours, geo, force sim stepped manually), visx (React components over D3 math), and Mafs (React SVG components for coordinate planes, functions, vectors). Avoid D3 transitions, Mafs' interactive and animation hooks, and imperative libraries (function-plot, JSXGraph) that own the DOM and redraw on their own events. Those need a re-draw-per-frame shim and are poor fits.

### Cited Findings
- Mafs is MIT-licensed, "a set of opinionated React components for creating math visualizations", latest npm version 0.21.0 — [Snyk: mafs](https://snyk.io/advisor/npm-package/mafs); [socket.dev: mafs](https://socket.dev/npm/package/mafs)
- D3 is not mentioned on Remotion's third-party page, which only lists integrations for Lottie, Rive, Three, GSAP, Anime.js, CSS animations and Framer Motion (via an issue) — [Remotion third-party docs](https://www.remotion.dev/docs/third-party)

### Inferences
- **D3** **[prior knowledge, not re-verified]**: ISC license, v7. Use `d3-scale`, `d3-shape` (`line()`, `area()`), `d3-contour` and `d3-geo` to compute path strings inside render. Never use `d3-transition` or `d3-timer`, which are rAF-driven. `d3-force` can be baked by calling `simulation.stop()` and then `tick()` N times, the same pattern as physics.
- **visx** (Airbnb, MIT) is React components over D3 math with no internal animation, a natural fit **[prior knowledge, not re-verified]**.
- **Mafs**: its `<Plot.OfX y={x => …}>`, `<Vector>`, `<Point>` and `<Coordinates.Cartesian>` render SVG from props, so driving a parameter from `useCurrentFrame()` should work. Two caveats: it is interaction-oriented (pan/zoom is on by default, which is irrelevant in video), and it uses its own CSS. Check React 19 peer-dependency support before adding. I could not confirm whether its time/animation hook (I recalled a "useStopwatch") exists. Either way, do not use any Mafs timing hook in Remotion.
- **function-plot** and **JSXGraph** are imperative (they mount into a DOM node and manage their own state). JSXGraph is LGPL/MIT dual-licensed **[prior knowledge]**. They could be wrapped with a `useEffect` that rebuilds the board for each frame, but that is fragile and slow. Mafs or hand-built SVG does the same job.
- The repo already hand-draws geometry SVG for AMC videos. For science graphs, a small in-house `<Axes>` / `<FunctionPath>` component plus `d3-scale` may beat any of these on bundle size, offline export (`studio/export/`) and visual consistency with the existing brand.

### Gaps
- I did not verify Mafs' React 19 peer range, bundle size, or recent commit activity. I did not verify visx, function-plot or JSXGraph versions.

## Alternatives: ManimCE / ManimGL, Motion Canvas, Revideo — and mixing with Remotion

### Takeaway
ManimCE is the strongest tool for maths and physics animation primitives (LaTeX morphing, graphs, vector fields, 3D surfaces), and it is actively maintained (v0.19.x). It is Python and renders to video files, so the clean integration is **render a clip, then embed it in Remotion with `<OffthreadVideo>`** (or a transparent WebM/ProRes for overlays). Motion Canvas and Revideo are MIT TypeScript, generator-based canvas engines. They overlap with Remotion rather than complementing it, so adopting one means a second pipeline with little science-specific gain.

### Cited Findings
- Manim Community v0.19.0 was released on 20 Jan 2025 and replaced the external ffmpeg dependency with PyAV, which makes installation easier — [0.19.0 changelog](https://docs.manim.community/en/stable/changelog/0.19.0-changelog.html); [r/manim announcement](https://lr.us.psf.lt/r/manim/comments/1i5s5eb/manim_community_v0190_has_been_released)
- v0.19.1 (release prep around 30 Nov 2025) dropped Python 3.9. v0.19.2 is a patch release that bumps dependency lower bounds. I found no 2026 release — [0.19.1 changelog](https://docs.manim.community/en/stable/changelog/0.19.1-changelog.html); [0.19.2 changelog](https://docs.manim.community/en/stable/changelog/0.19.2-changelog.html); [ManimCommunity/manim](https://github.com/ManimCommunity/manim)
- Remotion's own comparison: Remotion renders a full DOM tree in a headless browser, Motion Canvas renders a single `<canvas>`. Remotion is source-available and companies need a license (vendor-authored page) — [Remotion vs Motion Canvas](https://www.remotion.dev/docs/compare/motion-canvas)
- Motion Canvas is MIT and centred on a real-time editor preview. Its GitHub page shows 955 commits but no release info — [motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas)
- Revideo is MIT, "a rendering engine for creating videos in code", with TypeScript scenes, a headless render API and a React player. It is described as the engine behind Midrender. The current GitHub page says it "borrows concepts from Remotion and Rive" and does not call itself a fork. It shows 1,143 commits and no listed releases — [redotvideo/revideo](https://github.com/redotvideo/revideo). Conflict: 2026 comparison blogs describe Revideo as a fork of Motion Canvas that adds headless rendering, audio and a library API — [pkgpulse comparison](https://www.pkgpulse.com/guides/remotion-vs-motion-canvas-vs-revideo-programmatic-video-2026). One blog even calls it a Remotion fork, which looks wrong — [autoae.online](https://autoae.online/blog/revideo-vs-remotion-2026). The Motion Canvas lineage matches my prior knowledge; the GitHub README may have been rewritten.
- Weekly download figures quoted in a blog (Remotion ~60K, Motion Canvas ~8K, Revideo ~3K) are unverified — [pkgpulse](https://www.pkgpulse.com/guides/remotion-vs-motion-canvas-vs-revideo-programmatic-video-2026)

### Inferences
- **Manim in this pipeline:** render a scene (`manim -qh --fps 30 -r 1920,1080`, optionally `--transparent` to get an alpha `.mov`/`.webm`) into `studio/public/<slug>/manim-*.mp4`. Place it in a `<Sequence>` with `<OffthreadVideo>`, timed to the narration. Remotion still handles voice, captions and branding. Costs: a Python + LaTeX toolchain, Manim's look (fonts, colours) has to be themed to the Vantee brand, and the **vnt app export** (offline Remotion Player bundle) would have to ship those clips as video files instead of re-rendering vector source. That breaks the current "Player plays the source" model and adds size. Use Manim only for shots Remotion can't reasonably do (LaTeX transforms with term matching, 3D surface plots, complex vector fields).
- ManimGL (3b1b's fork) moves faster but has less documentation and stability than ManimCE. Prefer ManimCE for an automated pipeline **[prior knowledge, not re-verified]**.
- Motion Canvas and Revideo: their science value comes mostly from their LaTeX component and code-block animations, not physics or chemistry. The repo already has KaTeX plus custom Remotion scenes, so switching gains little and would split tooling (TTS timing, captions, Brand, export_vnt). Not recommended except for a specific clip, embedded the same way as Manim output.
- Licensing: Remotion's company license applies to this pipeline regardless. Manim (MIT), Motion Canvas (MIT) and Revideo (MIT) add no licensing burden.

### Gaps
- I did not confirm ManimGL's latest version or Motion Canvas's latest release or maintenance activity in 2026 (the GitHub pages fetched showed no release data).
- I did not verify Manim's transparent-export flags against current docs.
