# Review: 2026-12-14-coin-over-box-edge (Opus, independent)

Math: re-solved blind. Top 3π / 2π = 3/2 turn = 540°, corner tip 90°, side 540° → **1170° (B)**; centre path
3π + π/2 + 3π = 13π/2, ÷ 2π = 13/4 turns = 1170° ✓. Variant: rim 4π, 6π/4π → 540°, +90°, 2π/4π → 180° → **810°** ✓.
`verify.py`: all checks pass. Arrow directions (up → down → left → right; variant ends right) match 540/630/1170 and 810.
No pre-pause leak found (no arrow, meter, 90° or centre path before try1; choices are unmarked; degrees answer, so
the drawn lengths are no ruler). Packaging: intro 6.4 s, card + choices up at 6.4 s, title 54 chars ending "| AMC 8 Geometry",
thumb "Total Spin?" shares no title word, chapters all ≥ 10 s and match timeline (0:51, 2:18, 3:09, 4:05, 4:28, 4:54),
"(Level 5 of 5)", pinned_comment present, duration 5:09, meta.json valid.

## Fixes

1. **MUST, traps L6–L7 (trap E story not true as spoken).** With a rim of π × r you'd get 6π/π = 6 turns for top + side,
   but the corner still adds 90°, so the story "what you'd get if you took the rim as pi times the radius" gives 2250, not
   2160. Also "six pi" has no "where from". New lines:
   - L6: "Choice E, two thousand one hundred sixty, is what you'd get with the rim as pi times the radius, and no corner."
     (caption: "Choice E, 2160, is what you'd get with the rim as π × the radius, and no corner.")
   - L7: "Top plus side is six pi. Six pi over pi is six turns, and six times three hundred sixty is two thousand one hundred sixty."
   On screen: add a row `3\pi + 3\pi = 6\pi` above `6\pi \div \pi = 6` in the E card (card h 640 → 760, or shift rows to
   y 420/540/660), and add a second chip "no corner?" next to "rim = π × r ?" (x ≈ 1400, y 290) on L6's "no corner".

2. **MUST, traps C and D rows (false equation as read).** `<Strike>` draws a red line through the extra `+ 90` (C) and
   `+ 360` (D), so the row reads "540 + 90 + 540 = 1260" / "540 + 540 = 1440", both false (SKILL: a strike must never leave a
   false equation). Delete both `<Strike>` elements and instead colour the extra term red (`[T`\color{#ef4343}{+ 90}`]`,
   `[T`\color{#ef4343}{+ 360}`]`) or put a red rounded box behind it, timed to the same `'one thousand'` word.

3. **MUST, traps L2–L3 mini icon: the two "90°" arc labels overlap** (screen ≈ (600–780, 230): "90°" sits on top of the
   outer arc and touches the second "90°"). Move the r=215 `ArcMark`'s label to the outer end of its arc, right of it
   (screen ≈ x 730, y 300, left-aligned), leaving the r=125 label where it is; keep ≥ 40 px between them.

4. **MUST, sol2 L2 copies the near-twin.** "On a flat road, the coin turns once each time its center moves two pi
   centimeters." is almost word for word `2026-11-18-coin-rolls-around` ("On a flat road, a coin turns once each time its
   center moves one circumference: two pi centimeters."). New line: "Roll a coin down a straight road: for every full
   turn, its center slides two pi centimeters." (caption "…slides 2π cm."; same on-screen inset, numbers unchanged).

5. **NICE, sol2 L6 rows below the stage line.** The `13/4 = 3¼ turns` row reaches y ≈ 885 (rule: above 860; caption box
   top at 925). Move the bar up to y ≈ 390 and both rows up by 40 px (`13π/2 ÷ 2π` row top ≈ 520), or cut the bar–row gap.

6. **NICE, trap A card never shows "= 1080".** `= 1080` is timed `+26` after the last "five hundred forty", which is past
   the card's `to={L(1)}`, so the end still shows only "540 + 540". Time it at that word's start (drop the `+26`).

7. **NICE, KaTeX unary-plus spacing.** `EqSplit` parts written as `+ 90` render as unary plus ("540 +90 +540", also
   "3π + π/2 +3π", traps rows, variant `540 +90 +180`). Write each later part as `{}+ 90` (and `{}= …`) so the sign gets
   binary spacing like the recap row.

8. **NICE, small fraction glyphs.** The bar's "¼" label (sol2 L6) and the "½ / 1½" turn-counter chip (sol1-flat L4) use
   Unicode vulgar fractions, whose digits render ≈ 25 px. Use `<Tex>` with `\dfrac{1}{4}` / `1\dfrac{1}{2}` at size 56
   (never `\tfrac`), or plain "1/4" / "1 1/2" at 52 px.

9. **NICE, sol1-side L4 compact choice row has no letters** while the voice says "Choice B". Add the A–E letters (muted,
   as in `ChoiceRow`), or reuse `ChoiceRow` with `tickAt`; check it still ends before x 1880 (gap 8 → shrink padding).

10. **NICE, variant-answer L1 inset** reuses the radius-1 inset (same coin size and same green length as the main
    question). Draw the inset coin 2× radius so "4π" visibly lays down a longer strip.

11. **NICE, recap L1 row** `540 + 90 + 540 = 1170°` ends at x ≈ 1890; shift `IN_X + 40` → `IN_X` (or x −40).

12. **NICE, Thumb.** The third ">" chevron collides with the first "v" chevron at the corner, and the side "3π" has no
    bracket (the top one has). Drop the third top chevron (or end the top row 40 px before the corner) and add a side bracket
    matching the top one.

13. **NICE, asked L2** ("We want its total turn, in degrees, from start to finish.") echoes coin-rolls-around's asked line
    ("We want its total turn, in degrees, when it's back where it started."). Optional reword: "Our goal: how many degrees
    the coin spins, from the first roll to the last."

## Fixed
1. done: trap E L6/L7 reworded ("...and no corner", "Top plus side is six pi..."), `3π+3π=6π` row + "no corner?" chip; verify.py updated and passes.
2. done: Strikes removed, extra `+ 90` (C) / `+ 360` (D) coloured red.
3. done: outer 90° label moved to its arc end, outer arc enlarged to r=260 so the labels no longer touch.
4. done: sol2 L2 reworded ("Roll a coin down a straight road: ...").
5. done: sol2 bar up to y 390, rows moved up, π/2 label below the bar (no clash with the top row).
6. done: `= 1080` now timed at the last "five hundred forty" word.
7. done: EqSplit parts starting with + or = get `{}` (binary spacing).
8. done: "¼" uses `\dfrac{1}{4}`; the turn-counter chip uses plain "1 1/2" / "1/2" (a stacked fraction overflowed the pill).
9. done: compact choice row has A-E letters, moved to x 760 to fit.
10. done: variant inset coin 100 px (1.43x; 2x cannot fit the strip in the inset).
11. done: recap row x = IN_X (ends ~1875).
12. done: Thumb third chevron dropped, side bracket added.
13. done: asked L2 reworded ("Our goal: ..."); Goal chip keyed to 'degrees'. Also: sol1-side result row 72 -> 64 px to stay inside the frame; trap C row 54 px.
