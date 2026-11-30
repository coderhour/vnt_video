# Builder brief: 2026-11-26-bike-kinetic-energy

Question `science_ms_pilot:s-002` (bank `banks/science_ms_pilot.json`, no bank figure). Answer **C = 720 J**. Variant answer **1,620 J**.
Skill: `.claude/skills/science-explainer/SKILL.md` (delta on math-explainer). `narration.json` + `verify.py` are the contract.
Don't change science or meaning; list any reworded line. Lines 0-indexed per scene. 42 lines. Hook pattern: guess first.
APP-FIRST: **no mp4 render** (`"mp4": "pending"`). Stills/contact sheets only.

Choices (letters fixed): A 180 J, B 360 J, C 720 J, D 1,440 J.
Prompt on screen: "A cyclist and bike have a total mass of 40 kg. Moving at 3 m/s, they have 180 J of kinetic energy.
They speed up to 6 m/s. How much kinetic energy do they have now?"

## Sources
- KE = ½mv² and the work–energy theorem (braking force × distance = KE lost, so the same force needs 4× the distance for 4× the KE):
  https://openstax.org/books/physics/pages/9-1-work-power-and-the-work-energy-theorem (cited as a fact source only; copy nothing)
- braking distance ∝ v² at constant force: derived from W = F·d = ΔKE (work–energy theorem, OpenStax 9.1)
## Assumptions (on screen where used)
- mass stays 40 kg; "same braking force" (brakes scene L3, as a small note).

## Global rules
- **Central object: a flat-style cyclist on a bike** (simple SVG: two wheels, frame, rider silhouette in Vantee purple
  `#7b61ff`), riding left→right on a road line. Speed shown by a speed tag "3 m/s" / "6 m/s" and motion lines behind.
- **Energy bar**: one vertical bar, labelled "kinetic energy", scale fixed for the whole video so 1,620 J fits
  (bar height ∝ J). 180 J is a short bar. **Never show the 720 J bar (or anything 4× tall) before `solve` L1**, and never
  the 1,620 J bar before `variant-answer` L2. In `question`/`asked`, the bar for 6 m/s is a dashed outline with "?"
  (fixed small height, NOT to scale).
- **The squares picture** (`squares`, `variant-answer`): a square of side "v" (unit square, green outline), then a side-2v
  square tiled by 4 unit squares, each lighting up one by one with a counter "× 4"; variant: side-3v, 9 tiles, "× 9".
  Tiles appear one at a time (never all at once).
- Formula on screen in KaTeX: `KE = \\dfrac{1}{2}\\,m\\,v^2`, ≥ 64 px, stays top-right from `formula` L1 through `solve`.
- Red `#ef4343` = misconception cards. Green `#21c45d` = answer. Stage above y ≈ 860. Numbers ≥ 48 px.
- Reveal lines (`solve` L1, `squares` L4, `variant-answer` L2): split the CAPTION at the `<short pause>` so the answer
  text appears only when spoken (the full caption showing at once leaks it).

## intro (1 line, chapter "The question")
- L0: from frame 0: cyclist riding; speed tag "×2" pulses; a big "?" over an empty energy bar. No numbers.

## question (4 lines) — full prompt + choices on screen by ~8 s
- L0: prompt card top; cyclist + "40 kg" tag.
- L1: speed tag "3 m/s"; energy bar fills to 180 J with label "180 J".
- L2: speed tag changes to "6 m/s" (motion lines longer); a second dashed "?" bar beside it (not to scale).
- L3: choices row A–D: 180 J, 360 J, 720 J, 1,440 J.

## asked (3 lines)
- L0: name line (shared clip). Card shrinks.
- L1: chip "kinetic energy = energy of motion".
- L2: two chips: "mass: 40 kg → 40 kg (same)" and "speed: 3 → 6 m/s (×2)"; the "×2" in purple.

## try1 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, prompt + choices visible.

## formula — Solution 1 (3 lines)
- L0: tag "Use the formula".
- L1: `KE = \\dfrac{1}{2}\\,m\\,v^2` writes on; each part highlights as said (½, m, v²).
- L2: `v^2 = v \\times v`.

## check (2 lines)
- L0: row `\\dfrac{1}{2} \\times 40 = 20`.
- L1: rows `3^2 = 9`, `20 \\times 9 = 180\\text{ J}` + green check "matches!" next to the 180 J bar.

## solve (3 lines)
- L0: row `6^2 = 36`.
- L1: `20 \\times 36 = 720\\text{ J}` — "720 J" appears on "seven hundred twenty"; the "?" bar fills to 720 J (4× the 180
  bar, to scale) at the same moment; chime at END of line. Strong motion beat #1.
- L2: answer badge **C · 720 J**; label "×4, not ×2" between the two bars.

## squares — Solution 2 (6 lines)
- L0: tag "Think in squares". Formula fades to small.
- L1: one green square, sides labelled "v" (3 m/s on the side), inside "v²".
- L2: both sides stretch to "2v" (outline only; inside empty).
- L3: 4 unit tiles light one by one (counter 1…4), then `2 \\times 2 = 4`.
- L4: `4 \\times 180 = 720\\text{ J}`.
- L5: tag "use it when: only the speed changes — no mass needed" (mass tag "40 kg" fades/struck lightly).

## traps (6 lines, chapter "Common traps") — one red card per wrong choice
- L0: card A **180 J**: "mass didn't change → energy didn't change?" ✗.
- L1: the two bikes 3 m/s vs 6 m/s, same 180 J bar crossed out red; "speed counts too".
- L2: card B **360 J**: bars 180 → 360 with "×2 speed → ×2 energy?" ✗.
- L3: `KE \\propto v^2` is NOT allowed (jargon) — show "energy grows with speed²" and the 2×2 tiles mini picture.
- L4: card D **1,440 J**: `40 \\times 36` with the missing `\\dfrac{1}{2}` shown as a red gap.
- L5: `40 \\times 36 = 1440` ✗, then `\\dfrac{1}{2}` slots back in (green) → 720.

## brakes (4 lines, chapter "Why it matters: stopping")
- L0: road with a stop line; cyclist approaching.
- L1: energy bar drains to zero as the bike brakes to the line.
- L2: two lanes: 3 m/s bike stops in 1 road-block; 6 m/s bike's energy bar 4× (720 J).
- L3: braking distance strips: 1 block vs 4 blocks ("about ×4"); small note "same braking force".

## variant (2 lines, chapter "Your turn: triple the speed")
- L0: cyclist "3 m/s", 180 J bar.
- L1: speed tag "9 m/s"; dashed "?" bar (not to scale). Prompt card. No answer, no 9-tile square.

## try2 (pause, hold 5): PauseCard, prompt visible.

## variant-answer (3 lines, chapter "Triple speed: the answer")
- L0: unit square stretches to "3v" × "3v" (outline).
- L1: 9 tiles light one by one; `3 \\times 3 = 9`.
- L2: `9 \\times 180 = 1620\\text{ J}`; "1,620 J" appears on "one thousand six hundred twenty"; bar fills to scale; chime at END. Beat #2.

## recap (3 lines, chapter "Recap")
- L0: big card "kinetic energy grows with speed²".
- L1: mini table: speed ×1 → energy ×1, ×2 → ×4, ×3 → ×9 (with tile icons).
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Ride safe!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "Science". Hook (96 px): **"2× Speed = 2× Energy?"** with "2× Energy?" in red.
- Figure: the cyclist with "×2" speed tag and the 180 J bar next to a dashed "?" bar. Never 720, no choices, no captions.

## meta.json (videos/<slug>/meta.json)
- title (52 chars): `2× Speed = 2× Energy? Nope! | Kinetic Energy Explained` (trap-first: rules out B only; C and D both remain)
- description:
  ```
  Ride your bike twice as fast: how much more kinetic energy do you have?
  More practice: https://vantee.ai

  Middle school science problem on kinetic energy and speed, solved with KE = ½mv² and a squares picture, plus why stopping distance grows so fast.
  Vantee explains the formula, the three tempting wrong answers, and a triple-speed twist for you to try.

  <chapter lines from tts.py>
  ```
- pinned_comment: `A 40 kg cyclist and bike have 180 J of kinetic energy at 3 m/s. They speed up to 6 m/s. How much kinetic energy now: 180 J, 360 J, 720 J or 1,440 J? Comment your answer before you watch the solution!`
- tags: `["science", "middle school science", "physics", "kinetic energy", "energy and speed", "Vantee", "science for kids"]`
- created `2026-11-26`, question_id `science_ms_pilot:s-002`, posts `[]`, `"mp4": "pending"`.
