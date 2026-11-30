# Agent skills and AI-agent tooling for science explainer videos (as of 2026-11-22)

Scope: ready-made Claude Code / Agent Skills, plugins, MCP servers and research agents an agent could install to make
physics / chemistry / biology / earth-science explainer videos, judged for fit with the user's Remotion 4 (4.0.484) + React
pipeline in `/home/brad/code/vnt_video`. GitHub star counts and "last push" dates were read from the GitHub REST API on
2026-11-22 (they change daily; treat as approximate). Activity flags: **active** = pushed within ~1 month; **slowing** =
2–9 months; **stale** = >9 months without a push.

## What does Remotion officially offer for agents?

### Takeaway
Remotion ships an official, actively maintained Agent Skills pack (13 skills, incl. a `remotion-markup` skill with a `3d.md`
rule, plus captions, maps, render, audio/SFX), installable with one command; `@remotion/three` + `template-three` cover 3D
(molecules, orbits, fields). There is no science-specific Remotion skill: science content (simulation, molecule rendering,
data sourcing) must come from elsewhere or from the user's own skills.

### Cited Findings
- Remotion publishes Agent Skills "with best practices for working in Remotion projects", for Claude Code, Codex, Cursor,
  Kimi Code and OpenCode. Install: `npx remotion skills add` (in a project), `npx skills add remotion-dev/skills`,
  `gh skill install remotion-dev/skills`, or `npx create-video@latest --skills` — [Remotion docs: Agent Skills](https://www.remotion.dev/docs/ai/skills)
- The 13 skills: `remotion-best-practices` (umbrella), `remotion-create`, `remotion-markup` (compositions, animation, layout,
  typography, media, effects, audio, fonts, timing), `remotion-studio`, `remotion-render` (videos/stills, OpenTimelineIO
  export), `remotion-maps` (map animations, routes, GeoJSON, CesiumJS flyovers), `remotion-captions`, `remotion-saas`,
  `remotion-interactivity`, `remotion-docs`, `remotion-license` (from v4.0.540), `remotion-upgrade`, `remotion-multimedia`
  (Mediabunny metadata) — [Remotion docs: Agent Skills](https://www.remotion.dev/docs/ai/skills); same list in the source tree
  [remotion-dev/remotion packages/skills](https://github.com/remotion-dev/remotion/tree/main/packages/skills)
- `remotion-markup` rule files (read from the repo): `3d.md`, `audio-visualization.md`, `audio.md`, `calculate-metadata.md`,
  `color-correction.md`, `compositions.md`, `connected-compositions.md`, `cropping.md`, `effects.md`, `embedding-videos.md`,
  `ffmpeg.md`, `gifs.md`, `google-fonts.md`, `html-in-canvas.md`, `images.md`, `light-leaks.md`, `local-fonts.md`,
  `lottie.md`, `measuring-dom-nodes.md`, `measuring-text.md`, `motion-blur.md`, `multi-scene-video.md`, `parameters.md`,
  `sequencing.md`, `sfx.md`, `silence-detection.md`, `text-highlights.md`, `timing-props.md`, `timing.md`, `transitions.md`,
  `video-editing.md`, `video-matting.md` — [GitHub: packages/skills/skills/remotion-markup](https://github.com/remotion-dev/remotion/tree/main/packages/skills/skills/remotion-markup)
- The mirror repo `remotion-dev/skills` has ~7.8k stars, last push 2026-11-18 (active) — [GitHub: remotion-dev/skills](https://github.com/remotion-dev/skills)
- Remotion's AI docs section also has: Coding Agents (prompting guide), Plugins, **WebMCP** ("lets an AI agent control
  Remotion Studio"), a Chatbot, and the **Prompt to Video** template (script, images, voiceover from a prompt); docs pages
  are available as Markdown by appending `.md` — [Remotion docs: AI](https://www.remotion.dev/docs/ai), [Prompt to Video template](https://www.remotion.dev/templates/prompt-to-video)
- `@remotion/three`: `<ThreeCanvas>` (R3F Canvas that works with `useCurrentFrame()`; animate in markup, not `useFrame()`),
  `<ThreeWebGPUCanvas>` (WebGPURenderer, TSL node materials); video-texture hooks are deprecated in favour of `@remotion/media`.
  Caveats: Three.js doesn't work with the default OpenGL renderer → `Config.setChromiumOpenGlRenderer('angle')` (and
  `chromiumOptions: {gl: "angle"}` for SSR / `renderMedia()`); `<Sequence>` inside `<ThreeCanvas>` needs `layout="none"` — [Remotion docs: @remotion/three](https://www.remotion.dev/docs/three)
- `remotion-dev/template-three`: minimal Remotion + React Three Fiber boilerplate (3D phone demo), MIT, 125 stars, pushed 2026-11-16 — [GitHub: template-three](https://github.com/remotion-dev/template-three)
- Third-party catalogue claim: the official Remotion skill "went viral in January 2026 — 6M+ views on the launch demo, 25k+
  installs in the first week" (unverified secondary claim) — [wilwaldon/Claude-Code-Video-Toolkit](https://github.com/wilwaldon/Claude-Code-Video-Toolkit)

### Inferences
- Installing `remotion-dev/skills` into `studio/` is low-risk and directly useful (3D rule, transitions, captions, SFX,
  measuring text) — but it overlaps with conventions already encoded in math-explainer / video-shotcraft; it should be
  treated as a reference, not a replacement for the house skills.
- For science, `@remotion/three` is the natural host for 3D molecules, crystal lattices, planetary orbits, field lines;
  `remotion-maps` (GeoJSON, CesiumJS) is directly relevant to earth science (plate boundaries, hurricane tracks).
- The studio pins 4.0.484; `remotion-license` needs ≥4.0.540, so `remotion-upgrade` may be suggested by the skills — check before upgrading a production pipeline.

### Gaps
- No Remotion page or skill dedicated to scientific visualization, physics simulation or molecule rendering was found.
- Did not verify whether `3d.md` covers `<ThreeCanvas>` + `angle` gotchas in detail (not fetched).

## Anthropic's skills repo and community marketplaces: any science / Manim / animation / chemistry / video skills?

### Takeaway
Anthropic's own repos have no science-video skill: `anthropics/skills` is document/design/dev oriented (closest:
`algorithmic-art`, `canvas-design`, `slack-gif-creator`), the official plugin directory has `math-olympiad` / `math-proof`
but nothing for video, and `anthropics/life-sciences` is a research marketplace. The community side is now rich: several
Remotion-or-Manim "explainer" skill packs exist (iart-ai, digitalsamba, brief2mp4, HyperFrames), but none is
science-specific or matches this repo's correctness-first teaching workflow.

### Cited Findings
**Anthropic**
- `anthropics/skills` (~199k stars, pushed 2026-11-16) top-level skills: academy-guide, algorithmic-art, brand-guidelines,
  canvas-design, claude-api, discernment-nudge, doc-coauthoring, docx, frontend-design, internal-comms, mcp-builder, pdf,
  pptx, skill-creator, slack-gif-creator, theme-factory, web-artifacts-builder, webapp-testing, xlsx — no science, Manim or
  video skill — [GitHub: anthropics/skills](https://github.com/anthropics/skills)
- `anthropics/claude-plugins-official` (~48k stars, "Official, Anthropic-managed directory of high quality Claude Code
  Plugins") lists plugins incl. `math-olympiad`, `math-proof`, `frontend-design`, `playground`, `skill-creator` — none for
  video or science visualization — [GitHub: claude-plugins-official](https://github.com/anthropics/claude-plugins-official)
- `anthropics/life-sciences` (654 stars, pushed 2026-11-20): "Repo for the Claude Code Marketplace to use with the Claude for
  Life Sciences Launch" — [GitHub: anthropics/life-sciences](https://github.com/anthropics/life-sciences)

**Community video / explainer skill packs (all Remotion- or Manim-capable)**
- **iart-ai/motion-skills** (~2.1k stars, pushed 2026-11-18, MIT): umbrella of 19 packs / 56 skills rendering "via Remotion
  or Manim"; packs include explainer-video-skills (5), data-animation-skills (3), webgl-animation-skills (3), manim-skills (1),
  map-animation-skills, kinetic-typography; install `npx skills add iart-ai/<pack>` or `/plugin marketplace add iart-ai/<pack>`.
  README doesn't describe any skill as science-specific — [GitHub: iart-ai/motion-skills](https://github.com/iart-ai/motion-skills)
- **iart-ai/explainer-video-skills** (140 stars, pushed 2026-11-11, MIT): `explainer-video` (30–90 s narrated short: script →
  storyboard → scene build → narration/caption sync → edit → polish), `wrapped-video`, `diagram-animation` (progressive
  node/edge reveals, growing bars, count-ups), `whiteboard-animation` (stroke-by-stroke draw-on), `isometric-animation`
  (2.5D exploded diagrams). Funnels to the paid iart.ai agent — [GitHub: iart-ai/explainer-video-skills](https://github.com/iart-ai/explainer-video-skills)
- **digitalsamba/claude-code-video-toolkit** (~2.7k stars, pushed 2026-11-22, MIT). Current README (2026-11-22): "Tell
  Claude Code what video you want, and it makes the whole thing: the script, the voice, the pictures and the render" —
  sprint reviews, product demos, explainers, Shorts; voice/images/music/clips from open models on your own cloud GPU
  account ("the 90-second video about the toolkit cost $0.33, measured"); optional Blender support (3D presenter driven by
  one JSON file); agents write learned methods back into the docs — [GitHub README](https://github.com/digitalsamba/claude-code-video-toolkit).
  The Feb-2026 catalogue described it as a Remotion project template with Remotion/ElevenLabs/FFmpeg/Playwright skills,
  `/video` `/record-demo` `/brand` commands, 9 components and 7 transitions — [wilwaldon catalogue](https://github.com/wilwaldon/Claude-Code-Video-Toolkit);
  the project has evidently broadened since (whether it still centres on Remotion was not re-verified).
- **qualixar/brief2mp4** (58 stars, pushed 2026-11-22, MIT): Claude Code + Codex plugin; brief → spec with "done-when" list →
  routes beats across HyperFrames, Three.js, a 3D pack and Blender (Manim inserts for maths) → measures the file (duration,
  codecs, loudness) and writes a per-brief-line `REPORT.md` from looked-at frames — [GitHub: brief2mp4](https://github.com/qualixar/brief2mp4)
- **heygen-com/hyperframes** (~88k stars, pushed 2026-11-23, Apache-2.0): "Open-source AI video editor … create and remake any
  video with Claude Code, Codex…"; a separate engine from Remotion (rendering model not verified), used as an engine by brief2mp4 — [GitHub: hyperframes](https://github.com/heygen-com/hyperframes)
- **emretufekci/hoca** (10 stars, pushed 2026-11-11): "type a topic, get a 3Blue1Brown-style explainer"; Claude Code writes
  script + animation, local CPU voices (Kokoro / EMA), built-in SVG kit with optional Remotion (`scene-N.tsx`) and Blender
  engines; keeps `sources.md` per video — [GitHub: hoca](https://github.com/emretufekci/hoca)
- Curated lists: **wilwaldon/Claude-Code-Video-Toolkit** (126 stars, last push 2026-02-26, slowing; dated "February 2026") —
  Remotion, Manim, Playwright recording, YouTube clipping, FFmpeg — [GitHub](https://github.com/wilwaldon/Claude-Code-Video-Toolkit);
  **AIPMAndy/Andy-Video-Skill** (21 stars, pushed 2026-11-12, catalogue of 12 video skills, Chinese/English) — [GitHub](https://github.com/AIPMAndy/Andy-Video-Skill);
  **iart-ai/awesome-motion-skills** (10 stars, 2026-06-22) — [GitHub](https://github.com/iart-ai/awesome-motion-skills);
  **ComposioHQ/awesome-claude-skills** (~80k stars, pushed 2026-09-18) — [GitHub](https://github.com/ComposioHQ/awesome-claude-skills);
  **travisvn/awesome-claude-skills** (~16k stars, last push 2026-04-28, slowing) — [GitHub](https://github.com/travisvn/awesome-claude-skills)
- ComposioHQ/awesome-claude-skills README (2026-11-22) has **no Manim, Remotion, science-video or chemistry entries**; the
  only related ones are a D3.js visualization skill (chrisvoncsefalvay/claude-d3js-skill), Slack GIF Creator, a video
  downloader, youtube-transcript and YouTube/TikTok automation — [ComposioHQ README](https://github.com/ComposioHQ/awesome-claude-skills)

**Chemistry drawing skills/MCPs (static figures, not video)**
- `ZiChenWang114514/chemdraw-skill` (56 stars, pushed 2026-11-22): editable ChemDraw `.cdxml` figures, 28 journal styles — [GitHub](https://github.com/ZiChenWang114514/chemdraw-skill)
- `chempane/chempane` (32 stars, pushed 2026-11-22, "formerly chemdraw-mcp"): molecule → drawing panel in Claude Desktop — [GitHub](https://github.com/chempane/chempane)
- `jgassens/ChemDraft` (73 stars, pushed 2026-11-23): open-source chemical drawing app with MCP server / CLI — [GitHub](https://github.com/jgassens/ChemDraft)

### Inferences
- The closest "drop-in" generic pieces are iart-ai's `diagram-animation` / `whiteboard-animation` / `isometric-animation`
  (biology pathways, exploded apparatus, process diagrams) — worth reading as motion vocabulary the same way math-explainer
  uses video-shotcraft's shot cards, rather than installing as the driver.
- brief2mp4's "spec with done-when list + frame-evidence REPORT.md" is a QA idea comparable to the repo's step-8 independent
  review; nothing found is stricter on factual correctness than the house skills.
- HyperFrames' popularity means many new community skills target it rather than Remotion; mixing engines is not
  necessary for this repo.

### Gaps
- travisvn/awesome-claude-skills contents were not inspected (only metadata). skillsmp.com, skills.sh and claude.com/plugins were not searched directly (tool budget); there may be additional
  science-video skills listed only there.
- Star counts on a few very new repos (e.g. HyperFrames' 88k) were not cross-checked for authenticity.

## Manim-based agent tools and MCP servers for science data

### Takeaway
Manim tooling is mature (ManimCE ~43k stars, several maintained Manim skills, Code2Video / TheoremExplainAgent research
agents covering physics & chemistry), but it is a Python pipeline that doesn't plug into Remotion except as pre-rendered
clips. Science-data MCP servers exist for PubChem, RCSB PDB (an official `rcsb/rcsb-mcp`), NASA (an official
`nasa/earthdata-mcp`) and RDKit; they are useful for fact-checking and fetching structures/coordinates, not for animation.

### Cited Findings
**Manim skills / agents**
- `ManimCommunity/manim` (~43k stars, pushed 2026-11-22, MIT) — the engine — [GitHub](https://github.com/ManimCommunity/manim);
  `ManimCommunity/manim-voiceover` (328 stars, pushed 2026-06-15) — voiceover-timed scenes — [GitHub](https://github.com/ManimCommunity/manim-voiceover)
- `adithya-s-k/manim_skill` (~1.4k stars, last push 2026-01-23 → stale-ish, ~10 months): best-practice skills for both
  ManimCE and ManimGL (incompatible frameworks); `npx skills add adithya-s-k/manim_skill`; needs Python, FFmpeg, LaTeX — [GitHub](https://github.com/adithya-s-k/manim_skill)
- `Yusuke710/manim-skill` (216 stars, pushed 2026-10-07): Claude Code plugin — plan scenes (plan mode), write, render,
  iterate; install `/plugin marketplace add Yusuke710/manim-skill`; also installs adithya-s-k's `manimce-best-practices` — [GitHub](https://github.com/Yusuke710/manim-skill), [wilwaldon catalogue](https://github.com/wilwaldon/Claude-Code-Video-Toolkit)
- `HarleyCoops/Math-To-Manim` (~2.9k stars, pushed 2026-11-22, active): "Create Epic Math and Physics Animations & Study Notes
  From Text and Images". Per the Feb-2026 catalogue: Claude/Gemini/Kimi pipelines, 55+ examples across physics, maths, CS,
  cosmology, and a Claude Code plugin via `claude --plugin-dir ./Math-To-Manim/skill`; the current README (2026-11-22) leads
  with a research-film showcase (Manim film + paper + Lean file) and no longer mentions Claude Code or the plugin dir, so that
  install path is unconfirmed — [GitHub](https://github.com/HarleyCoops/Math-To-Manim), [wilwaldon catalogue](https://github.com/wilwaldon/Claude-Code-Video-Toolkit)
- `marcelo-earth/generative-manim` (942 stars, pushed 2026-09-17, slowing): "GPT for video generation" — [GitHub](https://github.com/marcelo-earth/generative-manim)
- `AmitSubhash/3brown1blue` (51 stars, 2026-06-27): first-principles Manim skill incl. paper explainers; `liangdabiao/math-concept-film` (39 stars, 2026-11-04): concept → narrated maths short (Chinese) — GitHub search results ([3brown1blue](https://github.com/AmitSubhash/3brown1blue), [math-concept-film](https://github.com/liangdabiao/math-concept-film))
- `heptameta/heptabase-explainer-studio` (43 stars, pushed 2026-11-15): material (notes, chapter, paper) → planned episode
  series rendered with ManimGL; five "presenters" (e.g. step-by-step derivation, small-world simulation); demo from
  Einstein's *Relativity* (physics); press M where you got lost and the agent makes the next version — [GitHub](https://github.com/heptameta/heptabase-explainer-studio)
- `KacemMathlouthi/animus` (21 stars, pushed 2026-09-20): cloud Manim coding agent; web-searches any specific number/date
  first; `manim-voiceover` + ElevenLabs so `run_time` follows narration duration; "Biology, history, distributed systems…
  as much in scope as calculus" — [GitHub](https://github.com/KacemMathlouthi/animus)
- `sid-thephysicskid/leap-mcp` (14 stars, last push 2025-08-29, stale): topic → narrated 3B1B-style explainer — GitHub search result ([leap-mcp](https://github.com/sid-thephysicskid/leap-mcp))

**Manim MCP servers**
- `abhiemj/manim-mcp-server` (662 stars, last push 2025-05-19 — **stale, ~18 months**) — [GitHub](https://github.com/abhiemj/manim-mcp-server)
- `paulnegz/manim-mcp` (22 stars, 2026-02-25), `bcefghj/math-animation-mcp` (29 stars, 2026-04-05), `wstcpyt/manim-mcp`
  (2025-05-05, stale), `Avik-creator/manim-mcp` (2025-05-11, stale) — GitHub search ("manim mcp") results, e.g. [paulnegz/manim-mcp](https://github.com/paulnegz/manim-mcp)

**Research agents (arXiv)**
- **TheoremExplainAgent** (arXiv 2502.19400, ACL 2025 oral; U. Waterloo / Votee AI / Vector Institute): planner + coding
  agent producing >5-min Manim theorem videos; TheoremExplainBench = 240 theorems, 68 subfields across CS, **Chemistry**,
  Maths, **Physics**, five automated metrics; o3-mini agent 93.8% success, overall 0.77; visual errors (overlaps, layout)
  rise at medium/hard difficulty — [arXiv PDF](https://arxiv.org/pdf/2502.19400), [project page](https://tiger-ai-lab.github.io/TheoremExplainAgent).
  Repo `TIGER-AI-Lab/TheoremExplainAgent` ~1.5k stars, last push 2025-07-27 — **stale** — [GitHub](https://github.com/TIGER-AI-Lab/TheoremExplainAgent)
- **Code2Video** (arXiv 2510.01174; NeurIPS 2025 DL4C workshop; ICML 2026 poster): Planner / Coder (Manim, scope-guided
  auto-fix) / Critic (visual anchor layout) agents; MMMC benchmark from Manim tutorials across 13 domains incl. physics;
  "TeachQuiz" metric (does a model recover knowledge after watching); ~40% gain over direct code generation — [arXiv](https://arxiv.org/abs/2510.01174), [ICML 2026](https://icml.cc/virtual/2026/poster/65050).
  Repo `showlab/Code2Video` ~2.4k stars, pushed 2026-11-17 (active) — [GitHub](https://github.com/showlab/Code2Video)
- **Paper2Video** (`showlab/Paper2Video`, ~2.4k stars, last push 2026-03-05, slowing): "Automatic Video Generation from Scientific Papers" — [GitHub](https://github.com/showlab/Paper2Video)

**Science-data MCP servers / skills**
- PubChem: `Augmented-Nature/PubChem-MCP-Server` (48 stars, 2025-12-21), `cyanheads/pubchem-mcp-server` (13 stars,
  2026-11-13: compounds, properties, safety data, bioactivity), `MysterionRise/pubchem-finder` (RDKit similarity, MCP, 2026-11-18) — GitHub search ("pubchem mcp") ([Augmented-Nature](https://github.com/Augmented-Nature/PubChem-MCP-Server), [cyanheads](https://github.com/cyanheads/pubchem-mcp-server))
- Proteins: **`rcsb/rcsb-mcp`** (official RCSB, 12 stars, 2026-10-23, "MCP server for RCSB PDB APIs"); `cyanheads/protein-mcp-server`
  (PDB + AlphaFold, 2026-11-14); `dhls201/rcsb-mcp-skill` (agent skill mapping the 36 RCSB tools) — [rcsb/rcsb-mcp](https://github.com/rcsb/rcsb-mcp), [cyanheads/protein-mcp-server](https://github.com/cyanheads/protein-mcp-server)
- NASA: **`nasa/earthdata-mcp`** (official, 46 stars, 2026-11-20, NASA Common Metadata Repository); `ProgramComputer/NASA-MCP-server`
  (95 stars, 2026-10-11, NASA APIs e.g. APOD/images); `datalayer/earthdata-mcp-server` (27 stars) — [nasa/earthdata-mcp](https://github.com/nasa/earthdata-mcp), [ProgramComputer](https://github.com/ProgramComputer/NASA-MCP-server)
- RDKit: `tandemai-inc/rdkit-mcp-server` (48 stars, 2026-05-04) — [GitHub](https://github.com/tandemai-inc/rdkit-mcp-server)
- Browser molecule renderers usable inside Remotion/React: `molstar/molstar` (MIT, ~1k stars, active), `3dmol/3Dmol.js` (WebGL, ~1k stars, active) — [Mol*](https://github.com/molstar/molstar), [3Dmol.js](https://github.com/3dmol/3Dmol.js)

### Inferences
- Manim tools are the most "science-explainer-shaped" ready-mades, but adopting them means a second rendering stack
  (Python + LaTeX + FFmpeg), separate captions/voice timing, and no shared `lib/` (Brand, Thumb, PauseCard, Short, captions,
  app export to vnt via `studio/export/`). The vnt app export plays Remotion source in a Player; Manim output would only
  ever be an embedded mp4, breaking that. Recommended: use Manim projects for **ideas and pedagogy patterns** (Code2Video's
  Critic/visual-anchor layout check, animus's "search before stating a number", heptabase's one-question-per-episode).
- Molecule/structure data: fetch with RCSB/PubChem MCP (or plain REST in a script), render frame-deterministically in
  `<ThreeCanvas>` (own geometry from PDB/SDF coordinates) — Mol*/3Dmol.js run their own render loops, so frame-accurate
  Remotion rendering would need care (untested assumption).
- Most Manim MCP servers are small and many are stale; none worth depending on.

### Gaps
- Did not find per-domain (physics vs chemistry) scores from TheoremExplainAgent's results table in the fetched snippets.
- Did not find any Remotion-based (rather than Manim-based) research agent for science videos.
- No PhET-style physics-simulation skill for React/Remotion was found (not searched exhaustively).

## K-Dense scientific skills (and similar collections): contents and usefulness for video

### Takeaway
K-Dense's collection (renamed **`K-Dense-AI/scientific-agent-skills`**, formerly claude-scientific-skills; ~58k stars,
active) is the dominant science skill library — 177 skill folders, mostly research/analysis (RDKit, Biopython, pymatgen,
astropy, Cantera, PyBaMM, qiskit, sympy…) plus an 80-database lookup skill. For video it is useful as a **correctness and
data layer** (verify facts, compute values, fetch structures, make accurate plots), not as an animation layer.

### Cited Findings
- The old URL `github.com/K-Dense-AI/claude-scientific-skills` redirects (HTTP 301) to `K-Dense-AI/scientific-agent-skills`:
  "Turn any AI agent into an AI Scientist… 177 ready-to-use validated skills plus 100+ scientific databases", ~58k stars,
  pushed 2026-11-16 — [GitHub](https://github.com/K-Dense-AI/scientific-agent-skills). Note: README "What's new in 2.71.0"
  says "refreshes all **181 skills**" while the description says 177 and the `skills/` folder holds 177 — minor inconsistency.
- Install: `npx skills add K-Dense-AI/scientific-agent-skills` (Claude Code, Cowork, Codex, Gemini CLI, Antigravity, Cursor) — [README](https://github.com/K-Dense-AI/scientific-agent-skills)
- Video-relevant skills in the folder list: `scientific-visualization`, `scientific-schematics`, `infographics`,
  `matplotlib`, `seaborn`, `markdown-mermaid-writing`, `generate-image`, `scientific-slides`, `database-lookup`, `sympy`,
  `rdkit`, `datamol`, `biopython`, `pymatgen`, `astropy`, `cantera` (chemical kinetics), `pybamm` (batteries), `qutip`,
  `molecular-dynamics`, `geopandas`, `geomaster`, `marine-carbonate-chemistry`, `uncertainty-and-units`,
  `scientific-critical-thinking`, `literature-review`, `paper-lookup` — [GitHub: skills/](https://github.com/K-Dense-AI/scientific-agent-skills/tree/main/skills)
- `scientific-visualization` (v1.4, last-reviewed 2026-10-01): "truthful, accessible, publication-ready scientific figures with
  Matplotlib, Seaborn, or Plotly"; guardrails: never alter/invent data, colour used redundantly — [SKILL.md](https://github.com/K-Dense-AI/scientific-agent-skills/blob/main/skills/scientific-visualization/SKILL.md)
- `scientific-schematics` (v1.10): generates **raster PNG** diagram drafts with Nano Banana 2 + Gemini 3.7 Flash review via
  OpenRouter (key required), max two generations; neural nets, flowcharts, biological pathways — [SKILL.md](https://github.com/K-Dense-AI/scientific-agent-skills/blob/main/skills/scientific-schematics/SKILL.md)
- `infographics` (v1.10): Nano Banana 2 raster infographics, optional Perplexity Sonar research, needs OPENROUTER_API_KEY — [SKILL.md](https://github.com/K-Dense-AI/scientific-agent-skills/blob/main/skills/infographics/SKILL.md)
- `database-lookup` (v1.8): catalogs 80 databases (README: PubChem, ChEMBL, UniProt, ClinicalTrials.gov, FRED, USPTO…),
  reproducible bounded API calls with provenance — [SKILL.md](https://github.com/K-Dense-AI/scientific-agent-skills/blob/main/skills/database-lookup/SKILL.md)

### Inferences
- Useful for a science pipeline's "step 2: solve and verify": `sympy`/`astropy`/`cantera`/`rdkit`/`pymatgen` give a
  verify.py-equivalent for physics/chemistry numbers; `database-lookup` / `paper-lookup` give citable sources for facts
  (the science analogue of "never invent a statistic").
- Not useful as visuals: schematics/infographics are AI raster images (not animatable, may contain errors; mismatch with
  the vector/React animation style); matplotlib output is static. Plot data could instead be computed in Python and drawn
  as animated SVG in Remotion (as math-explainer already does with "a live graph driven by the same formula as verify.py").
- Installing all 177 skills adds a lot of skill-description context; installing a handful selectively is likely better (assumption).

### Gaps
- Did not check whether K-Dense has an education- or K-12-oriented skill (none apparent from folder names).
- Did not inspect `anthropics/life-sciences` plugin contents.

## Which parts of the user's existing skills are reusable as-is for science?

### Takeaway
Most of the pipeline is subject-agnostic: Remotion studio + `lib/` (Explainer shell, Brand, Thumb, PauseCard, Short,
Challenge, captions/fonts/anim helpers), Gemini TTS + voice check, model routing (Opus think / Sonnet build / Opus review),
render queue, packaging, YouTube/TikTok/CN publishing and vnt app export. Math-specific parts are the content contract:
quiz-bank question selection, AMC naming/branding rules, `verify.py` brute-force math checks, the AMC formula/strategy
series and challenge chains, math TTS spoken forms, and math visual references (grids, coordinate plane, `Tex`).

### Cited Findings (from the repo, read 2026-11-22)
- `math-explainer/SKILL.md` (349 lines) sections: Ground rules, How to use video-shotcraft here, Project layout, Model
  routing, Workflow 1 Pick question → 2 Solve and verify → 3 Lesson script (`narration.json`) → 4 Voice (Gemini TTS,
  `scripts/tts.py`) → 4b Verify the voice → 5 Storyboard and animation → 6 Build → 7 Render and package (`render.sh`, 1
  render slot queue) → 8 Independent review (Opus) — `/home/brad/code/vnt_video/.claude/skills/math-explainer/SKILL.md`
- Generic rules there: "Never invent a statistic", deterministic rendering (no `Date.now()`/`Math.random()`), voice + light
  SFX only (no music), video-shotcraft used only for `assets/lib`, shot cards, sound design and QA (`aesthetic-rules.md`,
  `final-review.md`), parallel-build stall rules — same file.
- Math-specific: quiz bank `amc_practice_amc{8,10}_*.json` + `pick_question.py`, AMC-style naming/thumbnail chips/title
  suffixes, `correct_index` bank-bug check, SAT notes (`sat.md`) — same file.
- `math-formula` / `math-strategy` add series structure (proof / "when to use it" signals, examples basic→hard, traps,
  summary card, challenge chain via `challenges.py`, `formulas.md` / `strategies.md` lists), all AMC-bound — `.claude/skills/math-formula/SKILL.md`, `.claude/skills/math-strategy/SKILL.md`
- `math-short`: 7-scene vertical teaser (hook with trap, question, think/comment bait, aha, reveal, your turn, CTA) —
  structure generic; wording ("AMC eight challenge!", challenge chip) math-specific — `.claude/skills/math-short/SKILL.md`
- `studio/src/lib/`: Brand.tsx, Challenge.tsx, Explainer.tsx, PauseCard.tsx, Short.tsx, Tex.tsx, Thumb.tsx, anim.ts,
  fonts.ts, grid.tsx, theme.ts, ui.tsx; Remotion pinned at 4.0.484 — `studio/src/lib/`, `studio/package.json`
- Scripts: `tts.py`, `test_tts.py`, `name_check.py`, `make_name_lines.py`, `render.sh` (generic), `pick_question.py`
  (bank-specific) — `.claude/skills/math-explainer/scripts/`
- video-shotcraft (`~/.claude/skills/video-shotcraft`) is a generic Remotion product-promo skill (shot cards, sound design,
  Ink Press template) — fully reusable as motion vocabulary.

### Inferences
- **Reuse as-is:** studio + lib (Explainer, Brand, Thumb, PauseCard, Short shell, ui, anim, fonts, theme, Tex for formulas
  like F = ma / chemical equations via mhchem if KaTeX supports it — unverified), tts.py + voice check, render.sh,
  model routing, review step, packaging/publishing tools (youtube.py, export_vnt.py), shorts structure, video-shotcraft usage notes.
- **Adapt:** step 2 "Solve and verify" → "Fact-check and compute": sympy/astropy/Cantera numeric checks + sourced facts
  (PubChem/PDB/NASA via MCP or K-Dense `database-lookup`), with a `sources.md` (as hoca/animus do); TTS spoken forms for
  units, chemical formulas (H₂O, "aitch-two-oh"), large/small numbers in scientific notation; trap/misconception sections
  map well to science misconceptions (heavier objects fall faster, seasons from distance).
- **Replace:** question source (no science quiz bank seen in this repo — would need one in vnt or a topic list), AMC
  naming/tags/playlists/challenge chains, grid.tsx-style math figures → new science figure kit (vectors/forces, circuits,
  orbits via `@remotion/three`, molecules, cells, maps via `remotion-maps`).
- Best external add-ons for this stack: `remotion-dev/skills` (esp. `3d.md`, `remotion-maps`), selectively a few K-Dense
  skills (sympy, astropy, rdkit, database-lookup), the official `rcsb/rcsb-mcp` / `nasa/earthdata-mcp` for data, and
  iart-ai `diagram-animation` / `whiteboard-animation` as motion references. Manim tooling = idea source only.

### Gaps
- Did not read math-explainer steps 4–8 line by line; the generic/specific split is from section headings and the parts read.
- vnt has no science quiz bank today: a listing of `/home/brad/code/vnt/priv/quiz_banks/` (139 entries, 2026-11-22) shows
  math banks (AMC 8/10, grade_math_3…, and others); no file name contains sci/phys/chem/bio/earth/astro. So `pick_question.py`,
  `question_id` and the app-export quiz linkage have no science counterpart yet. Whether one is planned is unknown.
