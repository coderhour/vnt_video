# Review: 2026-12-14-half-circle-on-leg (Opus, fresh)

Math: correct. Re-solved blind: AT = AC = 12, TB = 8, (16 − r)² = r² + 64 → r = 6 (B); area split 6r + 10r = 96 → r = 6.
Variant 12-9-15: TB = 3, (9 − r)² = r² + 9 → r = 4; area check 6r + 7.5r = 54 → 4. verify.py passes. Every trap story is true
as spoken (8 = TB and the 16/2 half circle cuts AB, since the distance from the midpoint of BC to AB is 4.8 < 8; 10 = circumradius; 4 = inradius < 6).
No answer leak before either pause. The main pre-pause figure (GP, AC:BC = 2.54) is fine: BC ruler 7.7, AB 3.5, the rest near 4, none near 6.
Thumb is fine (reads at phone size, no answer, no shared word with the title). Packaging: title 60 chars, chapters all ≥ 10 s,
duration 4:46, intro 5.7 s, card + choices up at 5.7 s, pinned_comment present, meta valid. No copying from the near-twins.

## Fixes

1. **MUST: off-scale, variant (`GVP`, scenes variant / try2).** The labelled side AB (15) used as a ruler gives r ≈ 3.58, which
   rounds to the answer 4 (AC+BC gives 3.91 as well). The sides, pairs and perimeter can all be cleared; only the area ruler can't (≈ 3.6 at every flat shape).
   At AC:BC = 1:6 the rulers are AC 10.2, BC 1.3, AB 2.1, AC+BC 2.5, AC+AB 3.2, BC+AB 1.7, perimeter 2.3, area 3.6. (At 1:4, AC+AB is 4.1, so a ratio of at least 5.5 is needed.)
   Fix: `GVP = { C: [240, 740], A: [240, 650], B: [780, 740], O: [316, 740], r: 76, aOff: [-44, -34], bcOff: 0 }`
   (AC 90 px, BC 540 px, r = 90·540/(90+547.4) = 76.2). Set `DRAW_VAR = (90, 540)` in verify.py, re-run it, and assert that every
   side, pair and perimeter ruler lands outside 3.5–4.5. Fix the verify.py comment to say that only the area ruler can't be cleared.
   Re-check the "15" label and `NotToScale` (430, 470) against the flatter hypotenuse. In try2 use `xfG(GVP, -60, 250, 0.6)` in place of `SMALL(GVP, 0, 300)`,
   so A / 12 / C (AC 54 px) don't crowd. The variant-answer morph from GVP to GVS still works.
2. **MUST: hook wording (intro L1).** "Talia bets you can't find this half circle's radius" uses the same frame as
   `2026-12-14-tunnel-double-paint` ("Oakley bets you can't count…") in this batch. Smallest change, keeping "Prove her wrong!"
   (unique in hooks.txt) so the thumb "Prove Talia Wrong" still pays off:
   "Talia says nobody can find this half circle's radius. Prove her wrong!" Change description line 1's ending "Bet you can't find
   its radius!" to "Can you find its radius?" Then run `tts.py --check` and `name_check.py`, and re-copy the chapter times into meta.json.
3. **MUST: sol2 stacked fraction rows touch.** Measured at full scale, each `\dfrac` row is ≈ 145 px tall and one-line rows ≈ 62 px;
   rows 1 and 2 (y 108 / 250) touch, and so do rows 3 and 4 (398 / 480). The space available is 90–860.
   New `Row` y values: row 1 `y=92`, row 2 `y=257`, row 3 (6r + 10r) `y=422`, row 4 (½ × 12 × 16) `y=504`,
   row 5 (16r = 96) and `Eq r = 6` `y=669`, and the chip `y=760` (it ends ≈ 837 < 860). That leaves gaps of ≈ 20 px. Re-render at `--scale 1` to confirm.
4. **MUST: variant-answer morph.** The overlays are drawn at the final `GVS` / `TV` coordinates while the triangle is still morphing (frames 0–26).
   At frame 7250 the green AC segment overshoots A by about 40 px and the T dot and label float off AB.
   Start the overlays at or after the morph: the green `Seg A→C` at `Math.max(26, wd(scene,0,'tangents',0,6))`, and the same `max(26, …)` for the T `Dot`, the T `Lab`,
   `Seg A→TV` and the `Ticks`. Or shorten the morph to `ease(f, 0, 8)`.
5. **MUST: traps L1 says "the piece from T to B", but T isn't on the figure.** In `Traps`, add `<Dot p={TS} color={VIO} r={14} start={-50}/>`
   and the `T` label at (TS + [36, −38]) for the whole scene, plus a red "8" label at `outer(TS, B, 54)` from `wd(scene, 0, 'eight')` to `s(1)`.
6. **MUST (kid test): sol1-pythag L2 says "O B is sixteen minus r", but nothing shows that C O = r.** This needs no TTS. Add a green "r"
   label under CO at `((GS.C[0]+O[0])/2, O[1]+58)` from `sixteen - 6`, and pulse the existing "16" label as it hides, so 16 − r reads as "all of B C minus C O".
7. NICE: trap card titles `C \cdot 8 = TB`, `E \cdot 12`, `D \cdot 20 \div 2`, `A \cdot 4` read as "C times 8". Use `\text{C: }8 = TB`,
   `\text{E: }12 = AC`, `\text{D: }20 \div 2 = 10`, `\text{D: }10`, `\text{A: }4`.
8. NICE: sol1-tangents L2, the chip "touches only at C" is red (the trap colour) for a true fact. Use `color={GRN}`.
9. NICE: sol1-pythag L8 shows `= 100` twice, but the voice says "six squared plus eight squared is ten squared". Show one row,
   `6^2 + 8^2 = 10^2`, whose parts appear on "six", "eight" and "ten" #2, and drop the `10^2 = 100` row.
10. NICE: variant-answer L3: the row `81 − 18r + r̸² = r̸² + 9` isn't spoken. Keep the row and reword L3 to "Expand, and r squared cancels again:
    eighty-one minus eighteen r equals nine, so eighteen r is seventy-two." Check that the caption stays at 2 lines or fewer, then re-TTS.
11. NICE: variant-answer: the "O" label nearly touches "9 − r". Move only the O label to `x = O[0] - 52` (B already sits close on the other side).
12. NICE: recap L2 heading wraps as "leftover piece + radius = **a** / **right triangle**". Write "leftover piece + radius → right triangle"
    with the coloured span `whiteSpace: 'nowrap'`.
13. NICE: sol1-tangents L4 first says "tangent" with no meaning given. Reword: "From corner A, two pieces just touch the circle: A C and A T.
    Touching pieces from one point are equal." Re-TTS.
14. NICE: query test. Parents type "semicircle". Consider the title "Semicircle Touches the Hypotenuse: Radius? | AMC 8 Geometry" (59 chars).
15. NICE: the rows have a double space ("20 −  12", "×  12"): drop the `\;-\;` and `\;\times\;` spacers.

## Fixed
1. done: GVP flattened (AC 90 / BC 540), verify.py DRAW_VAR = (90, 540) asserts every non-area ruler is outside 3.5-4.5; try2 uses xfG(GVP, 0, 250, 0.6) (tx 0 not -60, so the "12" label isn't clipped); NotToScale moved to (510, 560).
2. done: intro L1 reworded, description line 1 changed; tts --check and name_check pass, chapters re-copied.
3. done: sol2 Row y values per review.
4. done: variant-answer overlays start at max(26, cue).
5. done: traps has T dot + label and red 8.
6. done: green r under CO, 16 pulses before hiding.
7. done: trap card titles. 8. done: chip GRN. 9. done: one row 6^2 + 8^2 = 10^2.
10. done: L3 reworded, row split ("81 - 18r" on "expand", cancel on "cancels"). 11. done: O label x - 52. 12. done: recap heading with nowrap.
13. done: L4 reworded. 14. done: meta title "Semicircle Touches the Hypotenuse: Radius? | AMC 8 Geometry". 15. done: spacers dropped.
16. 2026-12-28: main pre-pause figure and thumb redrawn flat (AC < BC < AB, half circle stops well short of B); the tall one hinted at 8.
