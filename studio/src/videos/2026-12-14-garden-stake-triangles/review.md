# Review: 2026-12-14-garden-stake-triangles (Opus, fresh eyes)

Math: CLEAN. Re-solved blind: C(12,3) = 220; flat = 12 rows + 4 columns + 4 slants (slope ±1; slope ±1/2 needs 5 columns,
slope ±2 needs 5 rows) = 20, so 200 (B). Sol 2: 3·6·8 = 144, 4³ − 8 = 56, total 200. Variant 3×5: 455 − (30 + 5 + 6 + 2) = 412.
`verify.py` passes ("main: 200 variant: 412 OK"). Every trap story is true as spoken (A: 4 top dots × 2 slants = 8 → 220−12−4−8 = 196;
"each top dot has room to slant only one way" is true for 4 columns). No answer leak before either pause; question card + choices are
up at 7.2 s; intro 7.2 s; duration 4:55; chapters match timeline (all ≥ 21 s); title 55 chars; meta.json valid; pinned_comment present.

## Fixes

1. **MUST: thumb hook** (`Thumb` in Composition.tsx, meta/brief). "Count Them All?" is already the thumb of
   `2026-11-29-zoe-red-blue-tiles` and `2026-11-29-three-prime-products`, and "Count" repeats the title's "Counting".
   Replace with **"Which Ropes Work?"** ("Work?" in red), keeping the stake-and-rope figure (it fits the garden story, shares no word
   with the title, and says some groups fail without saying which or how many). Runner-up: "Rope Off Every One?".
2. **MUST: traps L3** (`EqSplit x={860} y={340}` for C). "220 − 12 − 4 = 204" at 80 px runs past the card's right border
   (Card x 240 → 1680; the "204" ends at about x 1800). Move all four trap rows (L1–L3 `Tx`/`EqSplit`/`Label`) from x = 860 to x = 760
   and widen the card: `TrapCard` → `x={160} w={1600}` (ends at 1760). Do not shrink the math.
3. **MUST (kid test): sol1-all L3, where the 6 comes from.** The "6 orders" chip sits next to a lone "3-2-1" label that explains
   nothing. Reword L3 to "But each group shows up in three times two times one, six orders. Divide by six: two hundred twenty."
   (re-voice that line), and replace the "3-2-1" label with a row `3 \times 2 \times 1 = 6` (64 px, KaTeX, parts timed to
   "three", "two", "one", "six") at x 820, y 640, while one small triangle on the grid gets its corners relabelled A-B-C → C-B-A.
   This also removes the "6 orders" wording copied from the near-twin hexagon video (see 7).
4. **NICE: sol2 L3** ("Two of its four dots: six ways"). The two chosen top-row dots are joined by a dotted purple line that passes
   through the middle dot, so it reads as three dots in a row (a flat group) in the scene that says "2 + 1 is always a triangle".
   Drop the dotted line; ring the two chosen dots (col0, col2) in violet only.
5. **NICE: sol1-rows L2.** The grey "3 rows" label (x 1180, y 434) touches the "12" of `3 × 4 = 12`. Move it to x 820, y 500 (under
   the row), 48 px, or drop it (the caption already says "3 rows").
6. **NICE: sol2 L2, reason for "never are".** Kids are told 2-in-one-row + 1 elsewhere is never flat with no why. Add after it
   (new line, ≤ 15 words): "A line through two dots of one row is that row, so the third dot is off it." Cut sol2 L7's
   duplicate tip chip time if length matters (not a trap line).
7. **NICE: near-twin wording** (`2026-11-18-hexagon-midpoint-triangles`). sol1-all L1 ("Welcome back! Our plan: count every …
   group of three dots, then cross out the …") and recap L1 ("The big idea: count every group of three …, then … on one
   straight line") are near-copies of the hexagon video's lines. Reword, e.g. sol1-all L1: "Welcome back! First count all the
   groups of three, then remove the ones that lie flat."; recap L1: "Remember: all groups of three, minus every group sitting on one line."
   Visuals are different enough (grid, row bands, slant sweep): no copied scenes.
8. **NICE: sol1-total L1.** The grid is bare while "12 + 4 + 4 = 20" builds. Flash the 3 rows (red), the 4 columns (red) and the
   4 slants (violet) on the small grid as each term appears (same timings as the EqSplit parts).
9. **NICE: KaTeX spacing** in every `EqSplit` ("12 +4 +4= 20", "3 ×6 ×8= 144", "64 −8= 56"): the parts are typeset separately so
   binary operators lose their left/right spacing. Pad each part with `\;` on both sides of the operator (doubled backslashes in
   JS strings) or typeset the full row with `\phantom{}` for not-yet-shown parts.
10. **NICE: variant-answer L2, where 10 comes from.** "Leave out two of a row's five dots, ten ways" has no source for 10.
    Show `\dfrac{5 \times 4}{2} = 10` and reword: "Rows: pick two of five dots to leave out, five times four over two, ten ways."
    then a separate line "Three rows make thirty." (keeps captions ≤ 2 lines).
11. **NICE: traps L6.** "4 lines, not 8" is set in KaTeX serif (`\text{}`) while every other label is Nunito; use a `Chip`
    (OK color, 56 px) for consistency.

## Fixed
1. done: thumb hook now "Which Ropes Work?" (Work? red); hooks.txt row appended, brief.md updated.
2. done: trap rows moved x 860 -> 760, TrapCard (and L4 card) x=160 w=1600.
3. done: sol1-all L3 reworded and re-voiced; "3 × 2 × 1 = 6" row (timed to words) replaces "6 orders"/"3-2-1"; one triangle relabelled A-B-C -> C-B-A.
4. done: sol2 dotted line removed; the two chosen dots ringed violet.
5. done: "3 rows" label dropped (caption says it).
6. done: new sol2 line "A line through two dots of one row is that row, so the third dot is off it." (row line + ring on third dot); sol2 indices shifted.
7. done: sol1-all L1 and recap L1 reworded.
8. done: sol1-total flashes 3 rows (red), 4 columns (red), 4 slants (violet) with each term.
9. done: EqSplit operators padded with \; on both sides.
10. done: variant-answer L2 shows (5 × 4)/2 = 10, reworded; new line "Three rows make thirty."; indices shifted.
11. done: "4 lines, not 8" is now a Chip (OK, 56 px).
Voice check all lines match; name_check ok; words.json rebuilt; duration 302.5 s (5:02); chapters in meta.json description updated.
