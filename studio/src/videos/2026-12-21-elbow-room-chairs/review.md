# Review: 2026-12-21-elbow-room-chairs

Verdict: FIXES 2 MUST + 2 NICE. Math is right: re-solved blind as C(5,4) x 4! = 120, and the variant as C(6,4) x 4! = 360. `verify.py` passes.
All four trap stories are true as spoken. No answer leaks: nothing shows 120 before sol1-order L4, and nothing shows 360 or "6 gaps" before variant-answer.
Packaging checks out. Question card + choices are up at ~6.3 s and the intro is 4.9 s. The title is 57 chars. The thumb shares no word with
the title and shows no answer. Each chapter is at least 10 s, the duration is 4:57, `pinned_comment` is present and the description says "(Level 5 of 5)".
Near-twin `2026-12-14-trio-no-neighbors`: no copied scenes or visuals (round table vs chair row). Its traps compute 120 differently (20 sets x 6), and the wording differs.

1. **MUST: traps L1, card "24" (Composition.tsx `Traps`, `<Parts x={190} y={22} parts={[['4 × 3 × 2 × 1 = 24', w(0, 'orders')]]} />`).**
   The card shows `4 × 3 × 2 × 1 = 24` on L1, but L1 says only "twenty-four" ("Twenty-four counts only the orders of the friends").
   The factors 4, 3, 2, 1 are not spoken on L1 or L2, and they are not on screen from an earlier line, so this breaks "shown == said".
   Fix (no re-TTS): replace that Parts row with a text label `orders only` (48 px+, same x/y, start `w(0, 'orders')`). The "24" title stays.
   (Alternative with one re-voiced line: L1 → "Now the traps. Twenty-four is four times three times two times one: just the orders." Keep the row, timed per factor.)

2. **MUST: traps L7, card "1680": the result is on screen only 1.7 s.** `= 1680` starts at `w(6, 'five', 0, 8)` = scene frame 1332. The scene
   ends at 1384, so the result shows for 52 frames (< 60). Fix: start `= 1680` at `w(6, 'five')` (no +8 offset) AND raise the traps scene `hold`
   from 0.8 to 1.2 in narration.json, so it stays ≥ 2.2 s.

3. **NICE: sol1-spare, "end" / "gap" markers are fixed under chairs 1, 2, 4, 6, 8, but the friends keep moving under them.**
   At the end of L4 (spare on chair 1, friends on 2, 4, 6, 8), "gap" sits under three friends and "end" sits under a friend on chair 8, which can
   confuse a kid. Fix: give the five marker Labels `end={at(scene, 3)}` so they leave once "five places" is done. The `2 ends + 3 gaps = 5 places`
   row stays and carries the count.

4. **NICE: sol1-spare L5 → sol1-order: the "1, 4, 6, 8" chip label is up only ~1.9 s.** ("eight" at line frame 271; the scene ends 57 frames later, and
   sol1-order shows the chips without number text.) Fix: in sol1-order, keep `text` on the five chips during L1 (`text` true until `at(scene, 1)`),
   or raise sol1-spare `hold` from 0.8 to 1.0.

Checked and fine:
- The end-of-line stills show a seat counter or token still landing on the last spoken word (sol1-order L1 "then one", variant-answer L3
  "then three"). That is word-synced: these are the last words of their lines.
- The small dot over the last gap at the end of variant-answer L3 is the "3" badge popping in, not a stray shape.
- Nothing is placed below y ≈ 860.
- Captions are at most 2 lines.
- The pause cards show the chair row and tokens.

## Fixed
1. done: traps L1 card row now the label `orders only` (no 4×3×2×1 shown before it is spoken).
2. done: `= 1680` starts at `w(6, 'five')`; traps hold 0.8 -> 1.2 (tts --check rebuilt timeline, 297.8 s; chapters 3:54 / 4:13 updated in meta description).
3. done: the five end/gap markers get `end={at(scene, 3)}`; verified gone on L4 still.
4. done: sol1-spare hold 0.8 -> 1.0 (chip label now up longer).
