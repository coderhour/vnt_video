# Builder brief: 2026-11-24-find-the-pattern (AMC 8 Core Strategies #7: Find the pattern)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7 (voice, scenes, render, package) plus the short. `narration.json` and `verify.py` are the
contract: don't change any maths or meaning; reword a line only when TTS mishears it, and list every reworded line.
The `last-answer` / `challenge` scenes are written by `challenges.py` (don't edit them by hand; they use
`lib/Challenge.tsx`). Reuse the pilot's structure and helpers: `studio/src/videos/2026-11-22-casework/`
(Composition.tsx, kit.tsx, parts.tsx: captions, SignOff, Thumb, PauseCard, choice row, sum lines).

Voice: default (Achird). `caption_digits` is on, plus caption overrides in `narration.json` (digits for remainders,
ordinals as 100th / 48th, `3 + 99 × 4 = 399`). Run `tts.py 2026-11-24-find-the-pattern --check` until clean, then
`name_check.py` (only "Hi, I'm Vantee." says the name). Watch these lines in the voice check: "M, A, T, H" (must be
four letters, not "math"), "four make eight", "one, zero is back". Then run
`python3 .claude/skills/math-formula/scripts/challenges.py --tts 2026-11-24-find-the-pattern` to add the challenge
scenes and refresh the chapter list.

## Visual language for this video

- A **cycle wheel** (the strategy's signature visual): the items of one repeating block sit on a ring like a clock
  (6 for the light, 7 for the week, 8 for the digit-square loop and the remainder block). A bright marker hops one
  spot per step. **The jump**: when the narration divides ("one hundred divided by seven is fourteen, remainder two"),
  the marker spins whole laps fast with a lap counter (`× 14`) ticking up, then slows and steps the remainder spots one
  by one (each with a tick SFX), landing with a pop. Use it in `demo`, `ex1`, `ex2-solve`, `ex3-jump`, the MATH trap.
- A **sequence strip**: terms written left to right as rounded tiles (Nunito, ≥ 48 px), with the place number small
  above each tile (1, 2, 3…). When a repeat is found, the repeated tiles get the same tint and a bracket labelled
  "repeats" with its length ("8 long"). The strip then **folds into the cycle wheel** (tiles fly onto the ring). This
  fold is the "aha" beat of every example: give it the strong motion + chime.
- A **reason tag**: a small purple (#7b61ff) chip "why? each number comes from the one before" that appears whenever a
  line says why it repeats. Same chip, same place (top-right of the stage), every time: it's the habit we teach.
- Colours: primary #0cc281 (current marker, repeats), secondary #7b61ff (reason tag), amber #f59e0b (leftover
  steps / remainder), blue #3b82f6 (place numbers, full laps); error #ef4343, success #21c45d.
- Division always shown as `100 = 7 × 14 + 2` with "14" in blue (laps) and "2" in amber (steps left), next to the
  spoken "divided by … remainder …". Keep this colour split in every example.

## Scenes (what must be on screen, on which line)

- **intro** (≤ 8 s for lines 0–1): frame 0 = a sequence strip `1, 3, 4, 7, 11, 18, 29, 47, …` racing left, each new
  tile = sum of the two before (a small `+` arc joins the two parents), the question below: "How many of the first 60
  are multiples of 3?". Line 1: the strip fast-forwards, tiles grow wider, ending on a 60th tile showing the real
  number `3,461,452,808,002` (13 digits, tile stretched, a "13 digits" tag). Line 2 "Hi, I'm Vantee." Line 3: title
  card "Find the Pattern", subtitle "spot the repeat → jump".
- **signals**: three signal cards, each a short question snippet with the trigger phrase highlighted (Mark sweep):
  1. "…What is the **100th number**?" / "…in the **first 100 seconds**…" (line 0);
  2. "…on, on, off, on, off, off, **and then the pattern repeats**…" (line 1);
  3. "…**each new number is** the sum of the squares of the digits of the number before…" (line 2), with a small
  strip `5 → ? → ? → ?` and a pencil writing the first three.
- **steps**: a numbered 4-step card builds 2 steps per line: ① Write out the first few ② Find the repeat (start +
  length) ③ Say WHY it repeats ④ Divide: the remainder is your spot. Keep it visible (small, top-right) through `demo`;
  the current step glows.
- **demo**: "Today is Saturday. What day is it 100 days from now?". Line 1: strip of day tiles labelled "+1 Sun",
  "+2 Mon", … "+7 Sat". Line 2: the 7th tile matches the start (both Saturday tiles tint green), bracket "7 long", the
  strip folds into a 7-spot week wheel (Sat at the top). Line 3: reason tag "a week is always 7 days". Line 4:
  `100 = 7 × 14 + 2`; the marker spins 14 laps (counter `× 14`) back to Sat. Line 5: two amber steps Sun, Mon; "Monday"
  pops in green.
- **safe**: a chain `a → b → c → d → b` (arrows = "comes from"), the second `b` glows: "once a number comes back…", and
  the arrows after it copy themselves forever (ghost repeat of `c → d → b`). Label "a pattern is safe when you know WHY".
- **ex1**: question + a row of 6 light bulbs (on = yellow glow, off = grey) for one block: on on off on off off.
  No answer choices (Example 1). Line 2 highlights "and then repeats" and "first 100 seconds". Line 3: bracket "6
  seconds, 3 on". Line 4: `100 = 6 × 16 + 4`. Line 5: the block stamps 16 times into a compact grid (16 rows of 6
  small bulbs, or a stacked counter if it doesn't fit above y ≈ 860), `16 × 3 = 48`. Line 6: the first 4 bulbs of a
  17th block in amber outline: on, on, off, on → `+3`. Line 7: `48 + 3 = 51` (success beat).
- **ex2**: "Start with 2025. Each new number is the sum of the squares of its digits." Line 2:
  `2^2 + 0^2 + 2^2 + 5^2 = 4 + 0 + 4 + 25 = 33`. Choice row: (A) 4 (B) 16 (C) 20 (D) 37 (E) 42.
- **try2**: PauseCard (5 s), question visible.
- **ex2-solve**: sequence strip with place numbers 1–14: `2025, 33, 18, 65, 61, 37, 58, 89, 145, 42, 20, 4, 16, 37`.
  Line 1: `3^2 + 3^2 = 9 + 9 = 18` under tile 3, then 65, 61 appear. Line 2: tiles 6–13 appear in rhythm. Line 3:
  `1^2 + 6^2 = 1 + 36 = 37`, tile 14 = 37 lands and both 37 tiles flash green (strong beat). Line 4: reason tag; the
  tiles 6–13 fold into an 8-spot loop wheel (37 at the top, clockwise 58, 89, 145, 42, 20, 4, 16), while 2025, 33,
  18, 65, 61 stay outside as a "tail" leading into the wheel (an arrow from 61 into 37). Line 5: the tail tiles get a
  label "not in the loop", place 6 marked on 37. Line 6: `100 − 6 = 94`, then `94 = 8 × 11 + 6`. Line 7: marker spins
  11 laps (`× 11`) back to 37, then 6 amber steps: 58, 89, 145, 42, 20, 4. Line 8: 4 pops; choice A green + chime.
- **ex2-check**: on the wheel: 16 (B) red "one step too far", 20 (C) red "one step short" (one spot each side of 4);
  37 (D) red "loop start"; 42 (E) red with `100 = 8 × 12 + 4` crossed and "forgot the tail" (4 steps from 37 = 42).
- **ex3**: the intro strip again with place numbers, the question, choice row (12, 14, 15, 16, 20).
- **try3**: PauseCard.
- **ex3-remainders**: line 0 the strip tiles balloon to huge widths (illustrating "far too big"). Line 1: a "÷ 3,
  keep the remainder" lens slides over the strip; under each tile its remainder in a small square. Line 2:
  `(a + b) ÷ 3` → "remainder depends only on the remainders" (reason tag colour). Line 3: remainders under tiles 1–6:
  1, 0, 1, 1, 2, 0. Line 4: the original numbers fade away; remainders keep going on their own: `2 + 2 = 4 → 1`,
  then 7–10: 2, 2, 1, 0 (mini `+` arcs between remainder squares). Line 5: places 9–10 (1, 0) and places 1–2 (1, 0)
  flash green together (strong beat).
- **ex3-jump**: line 0 reason tag "each remainder comes from the two before"; the 8 remainders `1 0 1 1 2 0 2 2`
  fold into an 8-spot wheel, the two zeros ringed green. Line 1: "2 zeros per block". Line 2: `60 = 8 × 7 + 4`.
  Line 3: marker spins 7 laps (`7 × 2 = 14`), then 4 amber steps 1, 0, 1, 1 with the zero ringed (`+1`). Line 4:
  `14 + 1 = 15`, choice C green + chime.
- **ex3-check**: 14 red "forgot the last 4 places"; 16 red "`8 × 2`: only 7 full blocks fit"; 20 red `60 ÷ 3`
  "not every third"; 12 red "fewer than the 14 in full blocks".
- **traps** (four trap cards in red, one at a time):
  1. Lines 0–2: strip `M A T H M A T H …`, 4-spot wheel. `48 = 4 × 12 + 0`: marker spins 12 laps and stops ON H
     (the end of a block); an "M?" ghost on the start spot crossed out red, "H" green: "remainder 0 = last in the block".
  2. Line 3: the ex2 tail + wheel thumbnail, tail tiles greyed: "count from where the loop begins".
  3. Lines 4–6: one circle, centre (960, 470), radius 300 px; points at angles 8°, 62°, 128°, 181°, 242°, 311° (screen
     coords (1257, 428), (1101, 205), (775, 234), (660, 475), (819, 735), (1157, 696)). Line 5: chords for the first 2,
     3, 4, 5 points in turn (always the first n of that list), the count chip 2 → 4 → 8 → 16 beside it, with a
     "×2?" guess label. Line 6: point 6 + its 5 new chords; the chip shows "32?" crossed red, then "31" (these exact
     points give 31: `verify.py` checks it; a regular hexagon gives only 30, so never use evenly spaced points).
     Don't number all 31 pieces; tint the new pieces lightly as they appear.
  4. Lines 7–9: strip `3, 7, 11, …` with `+4` arcs; `3 + 99 × 4 = 399`; two small chips naming the formula videos:
     "Core Formula: Arithmetic Sequences" and "Core Formula: Units Digits".
- **tips**: tip 1: the ex3 strip, huge numbers shrinking into remainder squares. Tip 2: a block × count + leftovers
  bar: `3 × 16 + 3` (the ex1 numbers).
- **summary**: the summary card (screenshot frame): title "Find the Pattern", SIGNALS (huge position · something
  repeats · each term from the ones before), STEPS (4 numbered), rule "remainder 0 = end of a block", memory hook
  "A pattern you can explain is a shortcut you can trust." Small cycle wheel graphic. Then `SignOff` with text
  "Keep looking!" on the last line.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 8 Strategy", hook "Spot the Repeat", the 8-spot remainder wheel `1 0 1 1 2 0 2 2` with a marker mid-spin and
a long sequence strip trailing into it. No answer (never 15).

## Short (`short/`, follow math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! Today is Saturday. What day is it one hundred
days from now?" with the 7-spot week wheel from frame 0 → `steps` (15–18 s): the demo run through the four steps
(strip → fold into the wheel → 14 fast laps → 2 amber steps), the strongest motion → `use` (~8 s): Example 1 quickly
(`16 × 3 + 3 = 51`, chip on the spoken answer) → `reveal` (written by `challenges.py`: "Save this for your next contest!",
the multiples-of-3 question, "The answer is in the full video!"). Last frame = frame 0's week wheel. meta `short` is
filled in. After writing `short/narration.json`, re-run `challenges.py --tts 2026-11-24-find-the-pattern`.

## Render

`render.sh 2026-11-24-find-the-pattern <poster s>` then `render.sh 2026-11-24-find-the-pattern - short`, blocking on
the markers. Report: lines reworded, length, any issue you couldn't fix.

## Neutral content (applies to every scene and the short)

The video itself never names a contest: badge `badge="Core Strategy"` on `Explainer` (not "AMC 8 Core Strategy"),
formula-video labels "Core Formula: <name>", short chip "Core Strategy", short hook "Math strategy! …". AMC 8 stays only
in the packaging: title, description, tags, playlist and the thumbnail chip "AMC 8 Strategy" (`Thumb`, not shown in the video).

## As built (app-first, no short / no mp4)

Scenes: intro, signals, steps, demo, safe, ex1, ex2, try2, ex2-solve, ex2-check, ex3, try3, ex3-remainders, ex3-jump, ex3-check, traps, tips,
last-answer, challenge, summary (`Composition.tsx`, `s1`–`s4`, `kit.tsx` = tiles / cycle wheel / marker / reason chip, `parts.tsx` = words.json cues).
Differences from the plan: the 4-step card is a step pill under the question (demo) instead of a small card; the ex2-solve "tail" stays in the strip row
beside the loop wheel; traps/tips/summary as planned. The `last-answer` text of Lib/Challenge overflows the right edge (lib, not touched).
