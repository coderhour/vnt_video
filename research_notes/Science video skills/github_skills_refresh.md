# GitHub science-video skills: refresh (as of 2026-11-26)

Follow-up to `agent_skills.md` (2026-11-22). That file is not repeated here. Section 1 lists only changes to repos it
covered. Everything after that is new.

**Method.** I ran about 45 unauthenticated GitHub repository-search queries (science / physics / chemistry / biology /
earth science / NGSS / kids / STEM / Kurzgesagt / circuit / molecule / simulation × skill / Remotion / explainer). I
downloaded the tarballs of about 35 candidates into the scratchpad and read their `SKILL.md` and README files as text. I
ran none of their code and installed nothing. I also ran two web searches (skills.sh, NGSS skills).

**Where the numbers come from.** Stars, last-push dates and licences were read on 2026-11-26, either from search results
or from `api.github.com/repos`. Licences marked "file" were read from the repo's LICENSE file. A dash (–) means no
licence was found, so the repo is ideas only and its code cannot be reused. Figures that appear only in a README are
marked *(README claim)*.

**Gaps.** GitHub code search (`filename:SKILL.md …`) needs authentication and returned 401, because the `gh` CLI is not
installed. So skills that sit deep inside large monorepos may have been missed. Of the skill marketplaces, only skills.sh
was searched, and it turned up generic "explainer video guide" skills only. skillsmp and claude.com/plugins were not
searched. The awesome lists were grepped for science terms (2026-11-26): travisvn/awesome-claude-skills and
ComposioHQ/awesome-claude-skills each have one hit only (K-Dense and a general research skill), so nothing new there.
MCP servers: the searches found no PhET-style or K-12 physics MCP, only robotics and research simulators (MuJoCo,
OpenPhysicsAI, PsiAnimator-MCP for quantum). None is relevant.

**Note.** This repo now has its own `.claude/skills/science-explainer/SKILL.md`. Section 6 marks each borrowable
practice as already **present**, **partly** present or **missing** relative to that skill.

---

## 1. Changes since the Nov 22 scan

I re-checked 26 of the repos covered before through the API; none of them is archived. Stars, then and now:

| Repo | Nov 22 | Nov 26 | Last push | Note |
|---|---|---|---|---|
| remotion-dev/skills | ~7.8k | 8,069 | 2026-11-24 | active |
| heygen-com/hyperframes | ~88k | 90,804 | 2026-11-26 | active |
| K-Dense-AI/scientific-agent-skills | ~58k | 58,577 | 2026-11-23 | active |
| digitalsamba/claude-code-video-toolkit | ~2.7k | 2,791 | 2026-11-25 | active |
| HarleyCoops/Math-To-Manim | ~2.9k | 2,930 | 2026-11-24 | active |
| showlab/Code2Video | ~2.4k | 2,454 | 2026-11-17 | |
| iart-ai/motion-skills / explainer-video-skills | 2.1k / 140 | 2,239 / 154 | 11-18 / 11-11 | |
| adithya-s-k/manim_skill | ~1.4k | 1,369 | 2026-01-23 | still stale |
| TIGER-AI-Lab/TheoremExplainAgent | ~1.5k | 1,516 | 2025-07-27 | stale |
| abhiemj/manim-mcp-server | 662 | 664 | 2025-05-19 | stale |
| qualixar/brief2mp4 | 58 | 65 | 2026-11-24 | |
| nasa/earthdata-mcp | 46 | 48 | 2026-11-25 | |
| Yusuke710/manim-skill | 216 | 223 | 2026-10-07 | |
| heptabase-explainer-studio, chemdraw-skill, chempane, ChemDraft, rcsb-mcp, animus, hoca | — | +0–4 each | — | no material change |

Two widely starred repos the earlier scan missed. I found them cited in the research notes of `moluyao/bio-viz-film`. Only their stars, dates and licences were checked;
the descriptions below come from that note, not from their READMEs:

- **mromidev/claude-animated-shorts**: 5,083 stars, pushed 2026-11-01, MIT. A Claude skill that builds a three.js scene
  and renders it to a short through Remotion. Its subjects are cartoon stories, not science. It is the most-starred
  example of the three.js-inside-Remotion pattern, so borrow its pipeline ideas if we add 3D.
- **CloudAI-X/threejs-skills**: 4,458 stars, pushed 2026-10-19, MIT. Ten general-purpose three.js `SKILL.md` files with
  no science content. It is a reference to consult before writing `<ThreeCanvas>` scenes.

---

## 2. Science-specific skills built on Remotion (same engine as ours)

| Repo | ★ | Push | Licence | What it does | Verdict |
|---|---|---|---|---|---|
| [qiang-qiang-know/physics-video-skill](https://github.com/qiang-qiang-know/physics-video-skill) | 0 | 2026-10-29 | MIT | Turns a middle- or high-school physics problem into a Remotion video: physics check → storyboard → **numerical simulation (`sim_template.py` → `motion.json`) drives the motion** → free-body diagram (FBD) and v-t graph components → edge-tts with karaoke subtitles → landscape and native-vertical cuts plus covers. Has rule files `physics-check.md`, `visual.md`, `timeline.md`. | **Borrow ideas and components.** It is the closest match to our format. Its FBD / VtGraph / primitives (`Arrow`, `Block`, `Incline`, `Spring`, `Ground`) are a good model for our own figure kit. It is Chinese-language, uses edge-tts, and new: 0 stars. |
| [HycJack/edu-explainer-video-skill](https://github.com/HycJack/edu-explainer-video-skill) | 1 | 2026-10-24 | MIT | Remotion framework (`^4.0.534`) where "a problem is a data file": steps declare only the parameters that changed, and a compiler derives the frames. It ships **26 figure builders**: `mechanics`, `kinematics`, `projectile`, `lever`, `pulley`, `buoyancy`, `optics` (live Snell's law), `circuit` (series/parallel, meters, rheostat), `atom` (electron shells, ions), `molecule` (ball-and-stick, Lewis), `lab` (stand, burner, test tube, gas jar), `solubility`, and more, each with a gallery frame. `references/lessons-learned.md` lists 7 rendering bugs: a glow filter deleting axis-aligned lines, fill opacity tied to reveal opacity, two clocks. | **Borrow code (MIT), with work.** It is the best existing source of middle-school science figure builders for React/SVG. Each builder is a pure function `Params → Scene` (for example, the circuit computes I = U/(R_L+R) and drives the lamp brightness and meter readings from it). They depend on the framework's `types.ts` (235 lines), `theme.ts` and `Scene.tsx` renderer, so porting one means bringing those along or rewriting its output as JSX. Its Remotion version (^4.0.534) differs from our 4.0.484. |
| [tugrulz/kurzgesagt-style](https://github.com/tugrulz/kurzgesagt-style) | 1 | 2026-10-27 | MIT | Creative-direction skill for flat-vector science explainers that pairs with `remotion-*`. Ten style rules (no outlines, base + shade + highlight, one light direction, scale jumps as the main effect, sparse words). `research/facts.md` (claim, number, source, confidence) and a pre-render checklist (≤6 words of on-screen text, ≥36 px, every number in facts.md). Guardrail: no Kurzgesagt name, characters or bird. | **Borrow ideas** (its checklist and "scale is the special effect"). The house style is already fixed. |
| [uzowurumauritius-rgb/remotion-stage](https://github.com/uzowurumauritius-rgb/remotion-stage) | 1 | 2026-11-17 | – | 8 Remotion explainer skills (physics, electrical, electronic, mechanical, math, code…) in one "single-pane stage" format: one law spotlighted with its symbol and SI units, full-width SVG simulation, word-boundary karaoke captions. Written for Gemini CLI paths. | **Skip.** No licence, and it is format-heavy and thin on accuracy. Its one idea, a pill showing each symbol's meaning and SI unit when it is spoken, is worth noting. |
| [liangdabiao/stem-explainer-video](https://github.com/liangdabiao/stem-explainer-video) | 32 | 2026-11-04 | – | Four decoupled layers: AI-image base diagram, MiniMax H3 image-to-video, deterministic Remotion text, TTS. Budget rule: use AI video only "when the motion itself is the knowledge point" (15–30% of beats), with a cost estimator. | **Skip** (AI raster, no licence). Its rule that AI video is a last resort agrees with ours. |
| [Nasus20202/ContentCreator](https://github.com/Nasus20202/ContentCreator) | 0 | 2026-11-26 | – | A Claude-operated YouTube/TikTok channel, "Sky This Week": astronomy facts computed with `astronomy-engine` for a location, Remotion 4.0.546 + three.js, Kokoro TTS. `cc factcheck` checks that **every number maps to a fact**. A semantic fact-check skill then checks direction, time of day, honest rounding and comparatives. Approval pins the sha256. | **Borrow ideas.** Its semantic fact-check list is the most concrete one found (see section 6). No licence, so take no code. |
| [seeyouintokyo/science-video-skill](https://github.com/seeyouintokyo/science-video-skill) | 4 | 2026-11-25 | MIT | About 45 s landscape Chinese science short (moon phases, seasons, rainbow): Remotion + MiniMax voice + CC0 music. Its core demo must really move and show two viewpoints ("from space" and "from Earth"). | **Skip** (thin). Note the dual-viewpoint rule. |
| [S-Fan-ZJU/vibe-science-video](https://github.com/S-Fan-ZJU/vibe-science-video) | 3 | 2026-11-13 | NOASSERTION | Chinese "cinematic science" skill: hook, 2D/3D animation, background-music beat sync, QA; Remotion 4.0.543. | **Skip** (unclear licence, aimed at social-media style). |
| [swarnasis154299/neon-space-explainer](https://github.com/swarnasis154299/neon-space-explainer) | 0 | 2026-11-20 | MIT | "What if…?" vertical space reel in a neon flat-vector style on Remotion. | **Skip** (style only). |
| [yanyuchao586-png/remotion-science-video](https://github.com/yanyuchao586-png/remotion-science-video) | 0 | 2026-10-24 | – | README describes a Douyin-style Remotion science skill, but the tarball contains only the READMEs; the `SKILL.md` is missing. | **Skip.** |

## 3. Science-specific skills on other engines (ideas only for us)

| Repo | ★ | Push | Licence | Engine | What it does | Verdict |
|---|---|---|---|---|---|---|
| [moluyao/bio-viz-film](https://github.com/moluyao/bio-viz-film) | 0 | 2026-11-22 | MIT | three.js + Blender | Accuracy-first cell / virus / molecular 3D films with a written accuracy protocol: fact table with sources → **forbidden-visuals list** → independent review of the facts and scene design → stills → a second review by a "professor + art director" agent. Every on-screen number is tagged MODEL / TYPICAL / TEXTBOOK. "Not to scale · time compressed · false colour" stays on screen. Ships `pdb2beads.py` (bead models from real PDB structures). | **Borrow ideas** (best accuracy protocol found). Its `references/research-landscape.md` (2026-11-20) is a good survey of bio tooling. |
| [sunxiayi/make-blender-education-video-skill](https://github.com/sunxiayi/make-blender-education-video-skill) | 77 | 2026-07-25 | MIT | Blender + Kokoro | "Fact-checked cinematic educational animations." **Claim ledger** with `verified` / `inferred` / `conceptual` statuses, covering geometry, colours and motion as well as words. Four kinds of accuracy (factual, geometric, temporal, visual-encoding). "Narrate only what the viewer can see." Invisible things (forces, field lines, molecules) never appear as solid rods inside a literal scene; they go in a disclosed inset. Motion QA proves the subject changes independently of camera moves and that cause precedes effect. | **Borrow ideas.** Its claim-ledger statuses and "visual-encoding accuracy" are directly reusable. |
| [LiangGou/simulation-explainer-video](https://github.com/LiangGou/simulation-explainer-video) | 1 | 2026-11-09 | MIT | Python + Pillow | Every beat is driven by a **working simulation**, and "numbers are computed, never typed". The script carries a number list with derivations, and the choreography is grepped for numeric literals. Definitions arrive late. **Dual-ASR check**: faster-whisper small and medium must both hear every expected number. Frame 0 at full brightness. | **Borrow ideas** (dual-ASR number check, number list with derivations). |
| [paullabs/espaco-em-codigo](https://github.com/paullabs/espaco-em-codigo) | 32 | 2026-10-29 | custom ("LICENÇA … v0.1", all rights reserved except grants) | three.js | Portuguese space and science shorts studio. `references/dispositivos-didaticos.md` records, per topic (tides, seasons, Earth's interior), **how teaching materials explain it, which figures teach it wrong, and the checked numbers**. Example: textbooks draw squashed orbits, and kids remember "summer is when we're close". | **Borrow ideas only** (the licence rules out copying text). Its format is the best template for a per-topic misconceptions file. |
| [joonsp/threejs-skills](https://github.com/joonsp/threejs-skills) | 3 | 2026-10-08 | MIT | three.js | `science-visualiser`, `living-anatomy` and 2 others: one spec file is the source of truth (values + provenance), physics drives the animation, "the UI must say which values are estimates", and a calibration table compares model output with published figures. | **Borrow ideas.** |
| [AirsupHQ/machine-skill](https://github.com/AirsupHQ/machine-skill) | 755 | 2026-10-13 | MIT | three.js HTML | One-line machine → photoreal interactive physics simulation + a 20–30 s film. Real dimensions in metres, a scale bar, four review rounds. | **Skip** for middle-school science (engineering machines). |
| [zeative/motion-educator](https://github.com/zeative/motion-educator) | 120 | 2026-11-24 | MIT | own film engine | Educational films in a choice of visual templates (Studio Cutaway, Chalkboard, Blueprint, Micro, Stickman…). Fact sheet inside `storyboard.json`; bars and paths are computed from the number they stand for; non-to-scale diagrams say so. | **Skip / ideas** (generic, 263 MB). |
| [ZSeven-W/h3-kids-science-animation](https://github.com/ZSeven-W/h3-kids-science-animation) | 4 | 2026-11-15 | MIT | GPT Image + MiniMax H3 | Kids' science shorts built around a **testable question**: first attempt → clue → one changed variable → fair comparison → time to guess → answer. Ends with a safe at-home activity with an adult. | **Borrow ideas** (story shape, safe activity). |
| [xiao-class/classroom-lab](https://github.com/xiao-class/classroom-lab) | 1 | 2026-10-22 | MIT | HTML → MP4 | Chinese narrated classroom-experiment animations (lever, dissolving, cell division) for slide decks, plus an interactive page. | **Skip.** |
| [JiuYue0820/stem-lecture-video-skills](https://github.com/JiuYue0820/stem-lecture-video-skills) | 0 | 2026-08-28 | MIT | HyperFrames | `stem-animation-authoring`: hard **force-vector geometry rules**, written up from real rejected renders (see section 6). | **Borrow ideas** (the FBD rules). |
| [MrGoulart3/MGE-MolecularMotionVideo](https://github.com/MrGoulart3/MGE-MolecularMotionVideo) | 0 | 2026-10-25 | MIT | Blender | Narrated 10–90 s molecule / reaction videos for outreach. | **Skip** (Blender). |
| [ruthannepai-tech/claude_science_videos](https://github.com/ruthannepai-tech/claude_science_videos) | 2 | 2026-07-10 | – | ChimeraX / Blender | Protein and molecular videos. | **Skip.** |
| [RMgX-sanae/blender-cell-biology](https://github.com/RMgX-sanae/blender-cell-biology) | 0 | 2026-11-20 | – | Blender | Cell and organelle models. | **Skip.** |
| [Zinc-acetate/produce-science-video](https://github.com/Zinc-acetate/produce-science-video) | 3 | 2026-07-18 | – | Codex, Manim / web | Autonomous Chinese science episodes. | **Skip.** |
| [wohuihaohaoaini/science-video-playbook](https://github.com/wohuihaohaoaini/science-video-playbook) | 2 | 2026-10-13 | MIT | Claude + Codex | An 11-step Chinese playbook: topic as an anomalous phenomenon in the first 20 s, primary-source check, DOI check, every script line tagged with its evidence. | **Ideas** (no `SKILL.md`). |
| [gitbasitmalik/viral-3d-videos](https://github.com/gitbasitmalik/viral-3d-videos), [growithAST/mm-reels](https://github.com/growithAST/mm-reels), [0x68616F4C/auto-popsci](https://github.com/0x68616F4C/auto-popsci) (8★, Manim), [HarleyCoops/KimiK3Manim](https://github.com/HarleyCoops/KimiK3Manim) (144★, MIT, Manim), [horse-3903/manim-skill](https://github.com/horse-3903/manim-skill) | 0–144 | 2026-04 → 11 | mixed | 3D reels / Manim | "What if…" reels and Manim physics. | **Skip.** |
| [kilacoda/chanim](https://github.com/kilacoda/chanim) (181★, 2026-01-12, MIT), [UnMolDeQuimica/manim-Chemistry](https://github.com/UnMolDeQuimica/manim-Chemistry) (96★, 2026-09-11, MIT) | | | | Manim plugins (not skills) | Chemistry animation. | **Skip** (Manim). |

## 4. Pedagogy and standards skills (relevant to the "misconception behind every wrong choice" bank)

| Repo | ★ | Push | Licence | What it does | Verdict |
|---|---|---|---|---|---|
| [GarethManning/education-agent-skills](https://github.com/GarethManning/education-agent-skills) | 1,037 | 2026-11-03 | **CC BY-SA 4.0** (file) | 165 evidence-cited teacher skills. Relevant ones: `questioning-discussion/hinge-question-designer` (Wiliam 2011, Haladyna 2002), `ai-learning-science/erroneous-example-designer` (McLaren et al. 2012/2015), `memory-learning-science/dual-coding-designer`, `student-learning/stuck-and-error-diagnosis-coach`. | **Borrow ideas.** The hinge-question rules fit the science bank closely. Do not paste its text into our skill, because CC BY-SA requires share-alike. |
| [learning-commons-org/agent-skills](https://github.com/learning-commons-org/agent-skills) | 46 | 2026-11-20 | Apache-2.0 | 5 K-12 skills. The NOTICE file says parts were co-developed with Anthropic. `k12-lesson-plan-creation/references/science.md` sets out per-grade-band lesson structure. Grades 6–8: phenomenon launch with a written initial explanation, quantitative investigation, argumentation, CER, model revision; grade 8 introduces **competing explanations the student must rebut**. Also `evals/…/rubrics/science.csv`. | **Borrow ideas** (phenomenon-first, CER, rebutting an alternative; Apache licence allows quoting with notice). It is for lesson plans, not video. |
| [Sallvainian/NGSS-MCP](https://github.com/Sallvainian/NGSS-MCP) | 2 | 2026-02-25 | ISC | MCP server / npm `ngss-mcp` v1.2.2 with *(README claim)* the 55 middle-school PEs (19 PS, 21 LS, 15 ESS) plus SEP/DCI/CCC, 8 lookup tools, and `MS-*` codes only. | **Possible adopt** as a lookup aid for `metadata.standard` tagging. It is small and its last push was 2026-02 (slowing). Our skill keeps NGSS codes internal anyway, so a static JSON would do as well. |
| [swoopeagle/standardgraph](https://github.com/swoopeagle/standardgraph) | 5 | 2026-10-20 | MIT | MCP over *(README claim)* 175k standards in 307 systems with crosswalks; hosted connector, or an ~850 MB local DB. | **Skip** (overkill; useful only for mapping to other countries' curricula). |
| [midatm1234/earth-science-mcp-hackathon](https://github.com/midatm1234/earth-science-mcp-hackathon) | 2 | 2026-11-20 | Apache-2.0 | Hackathon starter: NASA Earthdata MCP + skills (SST map, SWOT sea-surface height, `earth-data-discovery`: verify granules, variables and citation before building). | **Ideas** for future earth-science data visuals. |
| [ripasso/stem-visual-explainer](https://github.com/ripasso/stem-visual-explainer) | 3 | 2026-07-27 | MIT | IB STEM tutor skill (packaged `.skill`): looks up common mistakes on revision sites and ends with "terms to use / terms to avoid". | **Skip.** The "terms to avoid" box is a nice idea. |
| [chepti/SKILLS](https://github.com/chepti/SKILLS) | 0 | 2026-11-25 | – | Hebrew teacher skills (inquiry labs, science sims). | **Skip.** |

## 5. Reusable science components with an agent skill

- **Circuits.** [ndnhatvien/circuitikz-skill](https://github.com/ndnhatvien/circuitikz-skill) (3★, MIT, LaTeX),
  [myrlaphil/circuit-diagram-skill](https://github.com/myrlaphil/circuit-diagram-skill) (0★, MIT, Schemdraw),
  [Cave5775/short-circ](https://github.com/Cave5775/short-circ) (1★, GPL-3.0),
  [yangwinnietang/…circuit-diagram-synthesis](https://github.com/yangwinnietang/Agent-Skill-Automated-circuit-diagram-synthesis) (17★, –).
  All of them produce static schematics. **HycJack's `circuit.ts`** (an animatable SVG builder in Remotion) fits better.
- **Physics loops in Remotion.** [oyren-ai/animations](https://github.com/oyren-ai/animations) (4★, 2026-11-25, MIT,
  **Remotion 4.0.484, same as our studio**): 45 vertical 60 fps compositions, including pendulum wave and pendulum cascade.
  They are eye-candy loops, not lessons, and the repo has no skill. **Skip.** At most, look at its pendulum-wave code.
  [hylarucoder/remotion-physics](https://github.com/hylarucoder/remotion-physics) (17★, 2024-12, –): stale.
- **Molecules and cells.** Nothing new with a skill that renders inside Remotion. bio-viz-film's `pdb2beads.py` (MIT) turns
  PDB structures into bead JSON, which could feed `<ThreeCanvas>`.
- **Generic explainer packs, not science-specific** (listed for completeness; **skip**):
  [Vincentwei1021/anything2explainer](https://github.com/Vincentwei1021/anything2explainer) 3,668★ (NOASSERTION),
  [bangtutorial/bang-motion](https://github.com/bangtutorial/bang-motion) 3,083★ MIT,
  [Vincentwei1021/video-talkcraft](https://github.com/Vincentwei1021/video-talkcraft) 2,552★,
  [artemnovitckii/claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills) 1,335★,
  [CK42BB/vox-explainer-skill](https://github.com/CK42BB/vox-explainer-skill) 319★ MIT,
  [BubbleBrainBB/BB-Video](https://github.com/BubbleBrainBB/BB-Video) 220★ MIT,
  [haiderfarooq3/khan-explainer](https://github.com/haiderfarooq3/khan-explainer) 169★ MIT,
  [runesleo/claude-video-kit](https://github.com/runesleo/claude-video-kit) 129★ MIT (Remotion),
  [BusyBee3333/animated-explainer-skills](https://github.com/BusyBee3333/animated-explainer-skills) 39★ MIT (GSAP, has a retention-pass skill).
  Several of these repos are weeks old and have high star counts. Those counts were not checked for authenticity.

---

## 6. Practices worth copying into `science-explainer`

Each practice is marked against the repo's current `.claude/skills/science-explainer/SKILL.md`.

### Correctness and fact-checking

1. **The simulation or verify script is the only source of on-screen numbers.** *(physics-video-skill rule 2; LiangGou §3)*
   `verify.py` should write a JSON file of key moments and values: `events` such as "first time at equal speed" or the
   value at an endpoint. Scenes import that JSON. Then grep the scene code for numeric literals that ought to come from it.
   Motion such as a falling ball or a sliding block should be sampled from simulated arrays, not from hand-written
   position formulas. **Partly present**: `verify.py` recomputes spoken numbers, and math-explainer already asks for "a live graph
   driven by the same formula as verify.py". Scenes are not required to read verify's output, and there is no literal grep.
2. **Parameter sweep.** *(physics-check rule 3)* If the video changes the question's values for watchability, rerun the
   simulation over several parameter sets and check that the conclusion doesn't change. This avoids an explanation that is
   true only at special values. **Missing.**
3. **Two independent routes when you can't simulate.** *(physics-check rule 1)* Examples: energy method plus force method,
   or the formula plus the picture. Both must agree. **Partly present** (the blind Opus solve; "Solution 2 can be a
   picture").
4. **Claim-ledger statuses** `verified` / `inferred` / `conceptual`, covering visuals too: geometry, colours, arrows,
   motion, time scale. *(sunxiayi evidence-and-explanation.md)* Check four kinds of accuracy: factual, geometric,
   temporal, and visual encoding (what each colour, arrow or particle means). **Partly present**: there are Sources and
   Assumptions sections, but no status for visual abstractions.
5. **Semantic fact-check pass after the number check.** *(Nasus20202 fact-check)* For every sentence, label and post copy:
   directions and signs (up/down, toward/away), comparatives ("twice as far") backed by numbers, honest rounding ("just
   over 1°" for 1.19°, never "1°" for 1.6°), and "up to" / "about" for ideal-condition figures. Also check that what the
   scene shows matches what the narration tells the viewer to look at. **Partly present** (step 8 checks factual
   sentences against Sources).
6. **Forbidden-visuals list per topic, written before drawing.** *(bio-viz-film accuracy protocol)* List the classic
   wrong pictures: an elongated orbit implying distance causes the seasons; a tidal bulge on the Moon side only; solid
   "rods" for field lines in a literal scene; a ribosome inside the ER lumen; forces drawn from the edge of an object.
   Pair each with the picture that teaches it right. paullabs' `dispositivos-didaticos.md` is a ready format: how the
   topic is usually taught → what the usual figure teaches wrong → the cause and how to show it → checked numbers.
   **Missing.** This is the highest-value addition.
7. **Independent reviewer gets raw materials, not your conclusions.** *(bio-viz-film)* Output a fixed table: location,
   problem, severity (error / misleading / improvable), fix, evidence. Give a yes/no verdict on "fit to teach". Check
   disputed review items against the source; don't apply them blindly. Re-review only the changed parts. **Partly
   present**: math-explainer step 8 sends a fresh Opus agent the raw materials (video, frames, narration, question,
   verify.py) with a checklist; it has no severity table and no "fit to teach" verdict.
8. **Dual-ASR number check.** *(LiangGou)* Two Whisper sizes transcribe the number-bearing lines, and every expected
   number and unit must be heard by both. If one is missed, reword and re-record. **Present**: math-explainer step 4b
   (`tts.py --check`) already transcribes every line with Gemini and diffs it word by word, numbers included, with a
   second transcription for flagged lines. For science, check that units ("joules", "meters per second") and chemical
   names aren't normalized away.

### Misconceptions and question design

9. **Distractor rules from hinge-question design.** *(GarethManning hinge-question-designer; Wiliam 2011, Haladyna 2002)*
   Each wrong choice is the answer a student holding one specific misconception would give. The **correct answer must not
   be reachable by flawed reasoning**. Options are parallel in length and grammar and in a logical order (numeric or
   conceptual). Use no negative stems ("Which is NOT…") and no all/none of the above. **Mostly present** (one
   misconception per wrong choice, no "all of the above"); add "not reachable by flawed reasoning", parallel options and
   no negative stems.
10. **Misconception scene = say the wrong idea → show the evidence that breaks it → show the same scene both ways.**
    *(paullabs rule 6: with and without the Moon, summer and winter; ZSeven-W: one changed variable, fair comparison,
    same viewpoint and scale)*. **Partly present** ("say the wrong idea, then the evidence"); the side-by-side
    comparison rule is missing.
11. **Phenomenon first, definition last.** *(Learning Commons 6–8; LiangGou §5)* Open on a puzzling observable event,
    demonstrate, give an everyday analogy, and name the term only after the viewer has seen it. For grade 8, voice a
    competing explanation and rebut it. **Missing as a rule.** Today the question appears by about 8 s; a phenomenon
    hook could be that question's figure.
12. **Depth by grade.** *(physics-check rule 5)* For middle school, keep it mainly qualitative, with formulas at the
    F = ma level. Learning Commons adds that in grades 6–8 claims must use the numbers. **Implicitly present** (11–14
    audience, verify.py).
13. **End with a safe, ordinary-materials activity "with an adult"** where it fits. *(ZSeven-W)* **Missing**; it is
    optional and would make a good pinned-comment idea.

### Visual conventions

14. **Fixed colour meaning per quantity for the whole video.** *(physics-video-skill visual.md)* Normal and support
    forces blue, friction orange, gravity grey, velocity green, acceleration purple, wrong red. A **dashed arrow means
    the force or quantity is absent**, shown for comparison. **Missing**: we only have red = misconception, green =
    correct. Pick our own palette from `theme.ts` and keep it fixed across the series.
15. **Free-body diagram geometry rules.** *(JiuYue0820 stem-animation-authoring)* All forces on a body start from one
    centre of mass. Lengths are computed (G∥ = G·sinθ, G⊥ = G·cosθ). Components get a dashed parallelogram back to the
    resultant. Every incline angle has a labelled θ arc. A block on an incline is rotated flush with its centre offset by
    half its height along the normal. Arrowheads are a real polygon set back from the tip (one renderer ate the
    arrowheads). Check arrow directions on extracted frames. **Partly present** ("length ∝ size, labelled with value +
    unit").
16. **Disclose abstractions in the picture and the voice, not in a footer.** *(bio-viz-film, sunxiayi, paullabs rule 3)*
    Use "not to scale", "time sped up", "colours are for teaching" and "exaggerated here" wherever a kid could take them
    literally. Put invisible things (forces, fields, particles) in a visibly different style or inset, never as solid
    objects in a literal scene. **Partly present** ("idealizations are said out loud" covers physics assumptions, not
    visual ones).
17. **Narrate only what the viewer can see.** *(sunxiayi)* Every claim has its object or step on screen at that moment.
    For process shots, show the cause before the effect, and the subject must change, not just the camera. **Partly
    present**: math-explainer step 3 says every spoken number or expression is on screen at that moment, and the
    reverse. That covers numbers, not claims or cause-before-effect.
18. **Number provenance tags** on any readout or chart: computed by the model, typical textbook value, or measured
    source. *(bio-viz-film MODEL / TYPICAL / TEXTBOOK)* **Missing.** It matters once we show real data such as NASA or
    NOAA figures.

---

## 7. Top verdicts

- **Adopt (as a tool):** nothing as a video driver. `Sallvainian/NGSS-MCP` is at most an optional lookup for internal
  `metadata.standard` tags; a static JSON is just as good.
- **Borrow code:** `HycJack/edu-explainer-video-skill` (MIT). Port its circuit, atom, molecule, lab, optics, lever,
  buoyancy and mechanics SVG builders into our own `lib/`, together with or rewritten off its `Scene` types. Also take `qiang-qiang-know/physics-video-skill`'s FBD /
  VtGraph / primitives pattern (MIT).
- **Borrow ideas:** bio-viz-film (accuracy protocol, forbidden visuals), sunxiayi (claim ledger with visual statuses),
  Nasus20202 (semantic fact-check), LiangGou (numbers computed never typed, dual-ASR), paullabs (per-topic "figure that
  teaches wrong" file), GarethManning hinge-question rules, Learning Commons 6–8 structure, JiuYue0820 FBD rules.
- **Skip:** the remaining Chinese and social-media science reel skills, AI-video pipelines (MiniMax / Jimeng / H3),
  Blender / ChimeraX pipelines, static circuit-diagram skills, and the generic explainer mega-packs.
