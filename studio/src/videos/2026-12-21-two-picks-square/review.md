# Review: 2026-12-21-two-picks-square

Verdict: **FIXES 2 MUST + 5 NICE**. Math is right.

## Checked and OK
- **Math:** solved blind. Leftover groups {1,4,9,16}, {2,8,18}, {3,12}, {5,20} give 6+3+1+1 = 11 out of C(20,2) = 190, so **11/190 (C)**.
  The sol2 ladder (4, 9, 16, 36, 64, 100, 144 → 1,1,2,3,1,1,2) is complete; every other square up to 361 needs a number over 20
  or a repeated number. Variant 1–15: 3+1+1 = 5 out of 105 = **1/21**. `verify.py` passes. The stories for traps B (bank note)
  and A ("what you'd get") are true as spoken. E = 15/190 and D = 13/190 are correctly called 4 and 2 too many.
- **No answer leak:** 11, the green C and the confetti come only on sol1-answer L2 (chime at line end). "11" first appears on
  sol1-count L3. Nothing about the variant (105, 5, 1/21) shows before variant-answer. The variant and try2 cards have no
  choices. There is no figure, so there is no scale issue.
- **Unspoken numbers (builder note):** intro 6 and 13 are example picks from the board the brief asks for; they are not
  results, so they're fine (see NICE 3 for timing). The trap B "6 + 3" and trap A "6 pairs" / "1 pair" repeat counts already
  shown in sol1-count, so they're fine.
- **~2 s results (builder note):** the traps D "2 too many" (2.1 s to scene end) and "11 good pairs" (3.1 s) are OK.
  The one under 2 s is MUST 2.
- **Packaging:** the intro is 7.6 s. The question card and choices are up at about 7.8 s. The title has 51 characters, puts
  the hook first, ends "| AMC 8 Probability" and has no answer. The thumb "Which Pairs Work?" shares no key word with the
  title, reads at phone size and shows no answer or choices. The description has line 1 as the hook, the skill-check line,
  "(Level 5 of 5)" and 6 chapters (each ≥ 10 s; times match timeline.json: 0:00 / 1:03 / 2:49 / 3:46 / 4:20 / 5:10).
  `pinned_comment` is present, meta.json is valid and the video runs 5:25. The query test passes. The name Quincy and the
  hook are not used elsewhere in hooks.txt.
- **Layout:** all stage elements stay above y 860 (the trap cards end at 840). Every line still has no overlaps, text is
  ≥ 48 px and captions are ≤ 2 lines.

## Fixes

1. **MUST — stray coloured dots before the links draw** (sol1-count and variant-answer, `Composition.tsx`).
   Each link is an SVG `<line>` with `strokeLinecap="round"`. At progress 0 it has zero length but still paints a 9 px dot.
   - In variant-answer, purple and orange dots sit at the 2 and 3 tile spots from frame 0 until L2 (about 10–13 s), and green
     dots appear before tiles 1/4/9 pop.
   - In sol1-count, dots at every tile spot appear before the tiles (first second of the scene).

   Fix: render nothing until the line has started.
   - In `CountScene`'s map: `if (p <= 0) return null;` before `return <line …/>`.
   - In `VarAnswer`'s `link()`: `if (p <= 0) return null;`.

2. **MUST — "leftover 1" (16) is on screen only 1.7 s** (sol1-leftover L3, the last result of the scene). Its chip and
   `× 1` start on the final word "one", and the scene cuts 1.7 s later. Fix: in `narration.json`, change `sol1-leftover`
   `"hold": 0.5` → `0.9`. Then rebuild timeline.json (timing only, no new audio).

3. **NICE — intro picks land on the spoken words "two" and "one"** (intro L1). Tile 6 pops on "two" and 13 on "one", so a kid
   hears "two" while a 6 appears. Fix in `Intro`: `a6 = wd(scene, 0, 'multiplies')` and `a13 = wd(scene, 0, 'numbers')`.
   Both still come before "twenty", so the `= ?` box timing doesn't change.

4. **NICE — the trap B strikes make the left-out tiles unreadable** (traps L2). The red `Strike` at y 672 runs through the
   digits 3, 12, 5 and 20 just as they're spoken, and "left out" sits only under the amber pair. Fix:
   - Move both `Strike`s down to `y={700}` (through the bottom edge of the tiles, not the digits).
   - Add a second `<Label x={LX + 450} y={740} … color={RED}>left out</Label>` with the same start and end, so both groups
     carry it.

5. **NICE — reasoning jump in sol1-rule L2.** "A leftover has no repeated prime, so two leftovers make a square only when
   they're equal" skips why. Fix: add a sub-row with no numbers under the ⇔ row: `<Label x={960} y={600} start={W(1, 'only')}
   size={52} color={C.muted}>each prime needs a partner → it must be in both leftovers</Label>` (above y 860, fits at 52 px).

6. **NICE — hook says "odds"** (intro L1). Odds (11 : 179) are not the probability the question asks for, and the hook drops
   "different". If the intro is re-voiced anyway, use (12 words, ≤ 8 s): "Quincy multiplies two different numbers up to twenty.
   Your chance of a square?" Keep the "Your number?" pill. Optional: the current line isn't wrong enough to re-voice for alone.

7. **NICE — wording echoes the near-twin `2026-12-14-pairs-product-six`.**
   - sol1-total L2 "Each pair got counted twice, once in each order" is word for word that video's sol1-total.
   - asked L2 "…order doesn't matter: two and eight is the same pair as eight and two" copies its "three and four is the same
     pair as four and three".

   The visuals are different (tile board, leftover groups, link graphs), so the copying is wording only. If re-voicing,
   sol1-total L2 could be: "Two then eight, and eight then two, are the same pair. So halve it: one hundred ninety pairs."

## Fixed
1. done: `if (p <= 0) return null` in CountScene links and VarAnswer `link()`; no stray dots on the stills.
2. done: sol1-leftover `hold` 0.5 -> 0.9 (timeline rebuilt, 325.9 s; chapters in meta.json description shifted to 2:50 / 3:47 / 4:21).
3. done: intro picks now on 'multiplies' / 'numbers'.
4. done: Strikes at y=700, second "left out" label added under 5 / 20.
5. done: sub-row "each prime needs a partner -> it must be in both leftovers" in Rule.
6. skipped: optional re-voice of the intro hook.
7. skipped: optional re-voice of sol1-total / asked wording.
