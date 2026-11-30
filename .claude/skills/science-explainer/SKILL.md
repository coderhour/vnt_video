---
name: science-explainer
description: Make a 16:9 English explainer video in which Vantee, a friendly tutor, walks a kid (11–14) through one original middle-school science question (physics, chemistry, life or earth science) from the Vantee science bank, with the misconception behind every wrong choice, a "why it matters" link, a variant, animated diagrams, Gemini TTS narration and Remotion. Use when the user asks for a science explainer, a science question video, new science quiz questions, or a video for a science-bank question.
---

# Science explainer video

This skill is a **delta on `math-explainer`**. Read `.claude/skills/math-explainer/SKILL.md` first and follow it
(model routing, steps 3–8, voice check, layout lessons, review) except where this file says otherwise.
Model video: `2026-11-26-bike-kinetic-energy` (read its `narration.json`, `brief.md`, `verify.py`, `meta.json`).

## Ground rules (override math-explainer's)

- **Correctness gate is stricter than math**, because science has no brute force for concepts. A question may be
  scripted only after: (1) every number is recomputed in code with units (`banks/<bank>_verify.py`), (2) every factual
  claim in the explanation and choice notes has a source URL that was actually fetched and supports it
  (`metadata.sources`), and (3) a fresh Opus agent answered it **blind** from prompt + choices only, agreed with the key,
  and found no other defensible choice or hidden assumption. Disagreement → fix the question, never the video.
- **Idealizations are said out loud.** If the answer needs "no energy lost", "same braking force", "simple dominance",
  the prompt and the narration both state it. Rules the kid will remember must be true as stated ("about", "with the
  same braking force"), never a false simplification.
- **Naming:** "science", "middle school science", the topic ("kinetic energy"). Never "NGSS" or "Next Generation Science
  Standards" in anything public (title, description, tags, screen, narration, thumbnail): it is WestEd's trademark with
  strict rules and a review process. NGSS codes (`MS-PS3-1`) live only in `metadata.standard` for tagging.
  No contest names (USNCO, Science Olympiad, AP) unless the user decides on a contest series.
- **Licensing:** questions, figures and wording are our own. Never copy or adapt released test items, textbook questions,
  OpenStax (now CC BY-NC-SA) or PhET (monetized channel needs a license; no screen recordings). NASA / NOAA / USGS images
  and data are fine with credit in the description. Draw diagrams ourselves (SVG / Remotion); no stock science clip art.
- **Never invent a statistic** (as in math). Misconceptions are named as ideas ("Doubling the energy because the speed
  doubled"), not as "most kids think…". Research-backed misconceptions are welcome; cite them in `brief.md`.
- **App-first:** don't render mp4 unless the user asks. `meta.json` gets `"mp4": "pending"`; the site previews the Remotion
  Player. Science videos are not exported to the vnt app yet (no vnt science bank: `export_vnt.py` reports "not in bank").

## The bank: `banks/science_*.json` (this repo, not vnt)

- Same question schema as vnt `priv/quiz_banks` so a file can move there later with ids intact:
  `id`, `type: single_select`, `difficulty` 1–5, `prompt`, `choices` (4, A–D), `correct_index`,
  `choice_notes` (EVERY wrong choice: the misconception behind it), `explanation`, `key_idea`,
  `metadata: {subject: physical|life|earth, standard, concept, assumptions: [...], sources: [...]}`.
- Edit the generator (`banks/build_science_ms_pilot.py`), never the JSON by hand; then run it and the `_verify.py` script.
- Good questions: one sharp misconception per wrong choice, an answer that can be computed or sourced, a figure that can
  be drawn in 2D. Avoid "all of the above", trick wording, and choices that are true but not "the main reason" unless the
  prompt says "main reason".
- `question_id` = `science_ms_pilot:s-002`. Pick with
  `python3 .claude/skills/math-explainer/scripts/pick_question.py --contest science --min-difficulty 3`.

## Step 2 instead: compute, source, audit
- `studio/src/videos/<slug>/verify.py` recomputes every spoken number (answer, each trap story AS SPOKEN, variant,
  "why it matters" claim) and asserts the variant answer isn't shown before its pause.
- `brief.md` gets a **Sources** section (claim → URL) and an **Assumptions** section (each one said on screen).

## Step 3 changes: lesson structure
Same scenes as math (intro ≤ 8 s, question + choices by ~8 s, asked, pause, solutions, traps, variant, recap), plus:
- Solution 2 can be a **picture or model** instead of a second method (the squares picture for v², a particle model,
  an orbit diagram, a Punnett grid). Science rarely has two algebraic routes; it always has a picture.
- **Why it matters** chapter (2–4 lines, before the variant): the real-world consequence (stopping distance, seasons,
  food for the hawk). Every claim in it goes into `verify.py` or Sources.
- **Common traps = misconceptions**: say the wrong idea, then the evidence or reasoning that breaks it.
- Spoken units in full ("meters per second", "joules", "degrees Celsius"); symbols on screen (m/s, J, °C).
  Chemical formulas: say "C O two", show CO₂ (KaTeX mhchem is not set up; use Unicode subscripts).
- Target 40–48 lines (~3:30–5:00). Science lines run shorter than math casework.

## Step 5 additions: science visuals
- Draw the physical situation first (bike, box, cliff, Sun–Earth), then overlay the abstraction (force arrows, energy bars,
  squares, wave fronts). Arrows: length ∝ size, labelled with value + unit.
- Energy/force bar charts start at zero and share one scale within a scene; off-scale is forbidden here (it's the
  evidence), so keep answer-revealing bars hidden until the reveal line instead.
- Colours: same Vantee theme; red = misconception, green = correct. Within one video one colour per quantity
  (e.g. speed purple, energy green, force orange) and keep it; a force that is NOT there is a dashed grey arrow.
- **Honesty labels**: a small note on screen whenever a picture isn't literal: "not to scale" (Sun–Earth, cells),
  "sped up", "colours for teaching". Off-scale is fine only with the label, and never for the bar that IS the evidence.
- **Wrong pictures to avoid** (textbook diagrams that teach misconceptions); add to this list as reviews find more:
  seasons drawn with a very stretched orbit; Moon phases with Earth's shadow on the Moon; atoms as mini solar systems
  with neat orbits (say "model"); a plant "eating" soil; arrows for "force of motion" on a coasting object;
  sound drawn as a wave travelling through empty space.
- Scene numbers come from the same arithmetic as `verify.py` (a small shared const or the same formula in TSX), never
  retyped; when a number is changed, the script, screen and `verify.py` change together.

(Borrowed practices and candidate figure code from GitHub, e.g. HycJack/edu-explainer-video-skill and
qiang-qiang-know/physics-video-skill (both MIT, Remotion): `research_notes/Science video skills/github_skills_refresh.md`.)

## Step 7 changes: packaging (no render)
- `meta.json`: `"mp4": "pending"`, `"question_id"`, `"pinned_comment"`, and explicit `"tags"` (e.g.
  `["science", "middle school science", "physics", "<topic>", "Vantee", "fun science"]`; the @VanteeScience channel is general audience,
  not made for kids: never "for kids" in public text or tags).
- Title: `<hook> | <Topic> Explained` (≤ 70 chars, no answer). Description line 1 = the question as a hook; line 2
  `More practice: https://vantee.ai`; then topic + method in plain words; chapters; source credits.
- Thumb: chip "Science" (not "AMC 8 Practice"), hook, the drawn figure.
- Publishing: a `science_*` `question_id` makes `youtube.py` `contest()` = "Science": `SCIENCE_FOOTER` (no AMC/MAA text,
  no promise of science in the app), "Science" playlists, science default tags, "Science challenge:" quiz post.
  Uploads go to the @VanteeScience channel (`youtube.py auth science` once; its own token file).

## Step 8 additions: review
The reviewer also checks: every factual sentence against the Sources (fetch them), every idealization stated, no NGSS
name or copied text anywhere public, and that no bar, arrow or readout encodes the answer before the reveal.
