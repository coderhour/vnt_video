# Review: 2026-12-15-tesseract-bug-chase (Opus, fresh)

Math re-solved blind: d = XOR string, w=2 -> 0 (2/16), -> 4 (2/16), stay (12/16); w=4 -> 2 (12/16), stay (4/16).
E2 = 28/3, E4 = 32/3 (B). One-bug hitting time from distance 2 on Q4 = 56/3 (parity makes "exactly twice" true).
Trap A model (meet 1/4, to-4 1/8, stay 5/8) gives 14/3. Variant 2/9 per minute -> 9/2. verify.py: all checks pass.
No answer leak found (pre-pause scenes show no marks/fractions; ✓ on B only at sol1-solve L6 end; 9/2 only at variant-answer L4).
Packaging: intro 5.9 s, card + chips up at ~7.2 s, duration 4:57, chapters match timeline (all ≥ 10 s), title 58 chars,
thumb "Hyperspace Tag?" shares no word with the title and reads at phone size, Leon / hook unique in hooks.txt, pinned_comment present.

## Fixes

1. **MUST** sol1-solve (all lines): equation rows collide. At L2–L3 the "the 1 = the minute that passed" chip (y 262) touches the
   denominators of row 1 and the numerators of row 2; row 3 (y 485) and row 4 (y 625) touch (a `\dfrac` row at 60 px is ~150 px
   tall, pitch is 135–140). After L4 rows at y 120/262/410/560 also touch (1/4 over 1/8).
   Fix: `RX = 1100` (longest row ~680 px, ends ~1780). Rows before L4: E_2 y 100, E_4 y 265, `\dfrac34 E_4 = …` y 430,
   `E_4 = E_2 + \dfrac43` y 595. Move the "the 1 = …" Chip to x 80, y 520 (under the state diagram). Rows from L4 on:
   y 100 / 265 / 430 / 595. ChoiceRow stays at x 60, y 722 (ends x ≈ 1050 < 1100, so no overlap with the rows).
2. **MUST** sol1-solve L4 wording: "one over eight of the time equals seven over six" sounds like a frequency ("1/8 of the time")
   in a probability lesson. New line: "Put that into the first one, and one over eight of E two equals seven over six."
   Caption: "Put that into the first one, and 1/8 of E₂ equals 7/6." (re-voice; check "E two" with --check).
   The other "time" rewordings ("the time from 4 is the time from 2, plus 4/3", "one-bug time") keep their meaning.
3. **MUST** traps, choice C card: row `2 × 28/3 = 56/3` (y 722, ~140 px tall) runs past the card's bottom border (card 130–850):
   the "3" denominators sit on/below the red border, also visible dimmed during L4–L6. Fix: chips y 505 → 490,
   "= one bug, 2 steps" y 590 → 565, "alone: twice as long" y 655 → 630, the 2 × row y 722 → 690 (bottom ≈ 830).
4. **MUST** variant-answer L4: the `9/2 minutes` row (EqSplit y 650, size 96) ends at y ≈ 890, past the 860 stage line, and the
   9/2 is black while "minutes" gets `lastColor` (no green answer). Fix: y 650 → 560, Confetti y 720 → 640, and colour the
   `\dfrac92` part green (`OK`) with "minutes" in ink (or put both in a green pill as the brief asked).
5. **MUST** sol2 L4, kid test (where-from of 4/3): "The detour back from four marks adds four over three more" never says why 4/3.
   New line: "Two tries cost eight minutes. Each detour back from four has chance three over four, adding four over three."
   (≤ 2-line caption: "Two tries cost 8 minutes. Each detour back from 4 has chance 3/4, adding 4/3.") On screen add a small
   label under the dashed detour block (x ≈ 1700, y ≈ 380 at full scale, 48 px): "chance 3/4 → 4/3", timed to "three over four".
6. **NICE** sol1-solve L4: the in-between step is skipped (1/4 E₂ = 1 + 1/8 E₂ + 1/6 → 1/8 E₂ = 7/6). With the new pitch, fade
   the top row `E_4 = E_2 + 4/3` at L4 and use rows y 100 / 265 / 430 / 595 for: substitution, `\dfrac14 E_2 = 1 + \dfrac18 E_2 + \dfrac16`,
   `\dfrac18 E_2 = \dfrac76`, `E_2 = \dfrac76 \times 8 = \dfrac{28}{3}` (no new spoken numbers needed beyond 7/6, since 1 + 1/6 is shown working).
7. **NICE** sol1-moves L4: the 8 mixed cells (one marked, one unmarked place) keep 2 marks without a reason. Add a 48 px tag next to
   the grid at L4, e.g. at x 1470, y 790 (full scale): "one mark goes, one comes" (no audio change).
8. **NICE** sol1-moves L5: colour meaning flips. Earlier grey = "same place, no change"; at 4 marks the 12 off-diagonal cells turn grey
   with "→ 2 marks" and the diagonal turns amber "stay". Keep the diagonal grey ("stay") and paint the 12 off-diagonal cells blue
   (the "move" colour used for (3,4)/(4,3)) with the "→ 2 marks" pill in blue.
9. **NICE** sol1-marks L5: the example strip silently becomes 1000 / 1110 with tag "flip places 1 and 3", but the voice never says
   1 or 3. Either drop the "flip places 1 and 3" text (keep the animation) or show it as two arrows over places 1 and 3 with no digits.
10. **NICE** try1: the compact MiniCount (112 px ring at x 60, y 700) is small for a pause card; SKILL asks for a big ring. If room
    allows, grow the ring to R 75 (svg 190 × 180) in place; it stays left of the tesseract (which starts at x ≈ 1160) and
    above y 860 if the row's top moves 700 → 680.
11. **NICE** intro: when bug 1 hops to 0001 (frame ~40–90) its "0000" chip stays behind at the empty corner; fine as a vertex label,
    but it reads as if the label lost its bug. Optionally fade the chip to 40 % while the bug is away.

## Fixed
1. done: sol1-solve RX 1100, rows y 100/265/430/595, chip moved to x 80 y 520.
2. done: L4 re-voiced "one over eight of E two equals seven over six" (voice check + name_check pass).
3. done: traps choice C card rows moved up (490/565/630/690).
4. done: variant-answer 9/2 row y 560, confetti 640, 9/2 green with "minutes" in ink.
5. done: sol2 L4 re-voiced (chance three over four, adding four over three), label "chance 3/4 → 4/3" added.
6. done: sol1-solve in-between row 1/4 E2 = 1 + 1/8 E2 + 1/6 added; old E4 row dropped at L4.
7. done: "one mark goes, one comes" tag in sol1-moves L4.
8. done: L5 off-diagonal cells blue with blue "→ 2 marks", diagonal stays grey.
9. done: "flip places 1 and 3" label removed.
10. done: try1 ring R 75 (svg 190x180), row top 680.
11. skipped: optional chip fade.
