# Review: 2026-11-29-grid-whole-diagonals (independent, SKILL §8)

**Verdict: FIXES 0 MUST + 6 NICE.** The math is right, there are no leaks, and packaging passes. Everything below is polish.

## Checked and clean
- **Math**: I re-solved it blind. Pairs (w ≤ 8, h ≤ 6) with w² + h² a square: (3,4) → 6·3 = 18, (4,3) → 5·4 = 20, (8,6) → 1. Total **39 (D)**.
  Variant 7×5: (3,4) → 5·2 = 10, (4,3) → 4·3 = 12. Total **22**. `verify.py` passes. The 49 − squares row is right
  (48, 45, 40, 33, 24, 13), and 64 and 81 also have no split (I checked them). "A square's diagonal is never whole" is
  exactly true. All four trap stories hold as spoken, and each is worded "what you'd get if…". 40 is closed with "doesn't even fit".
- **Leaks**: 39 first appears on sol1-count L7, with no running total (the row is `18 + 20 + 1 =` with no result on L6). The ✓ on D lands on "thirty-nine".
  The chime is at `lineEnd`. There are no tick counters: copies step as ghosts with across/down rows. The variant shows no 10/12/22 before
  variant-answer, and `10 + 12 =` stays bare until L6. The pre-pause figure has no labelled lengths, so nothing on it acts as a ruler (off-scale OK).
- **Packaging**: the intro runs 6.5 s. The question card and choices are up at about 7 s (question L1). Chapters are 0:00 / 0:52 / 3:18 / 3:49 / 4:27 / 4:47 / 5:23,
  each ≥ 20 s, and match timeline.json. The title is 52 chars, hook first, ends "| AMC 8 Geometry", with no answer. The thumb hook "Corner to Corner?"
  shares no word with the title, reads at phone size, and shows only the 3×2 sample (no answer). The description has "(Level 5 of 5)",
  and the query words "rectangles / grid / whole number" are in line 1. `pinned_comment` is present. Duration is 5:45. `"mp4": "pending"` is correct.
- **Visual**: all captions are ≤ 2 lines. The stage stays above y ≈ 860. Numbers are ≥ 48 px. There are no clipped KaTeX rows.

## Fix list
1. **NICE**: traps L1 (C 38 card). The green "10" label (`Label x={fx + 100} y={fy + 38}`) sits right on the dashed
   diagonal inside the 24-px mini grid. It is hard to read, and in the dimmed card it reads as a smear. Move it above the grid,
   clear of the line: `<Label x={fx + 96} y={fy - 52} … size={52} color={OK}>10</Label>`. That is inside the card, and right of the
   "C 38" head, which ends at x ≈ 200.
2. **NICE**: traps L4–L5 (E 40 card). The card is cramped. The "6 wide × 8 tall" label (y = 245, 50 px) ends about 10 px above
   the card's bottom border. The red ghost (cell 16 → bottom at y = 303) and its ✗ (y ≈ 293) sit on the border.
   Fix: raise the mini grid to `GridFig x={700} y={120} cell={18}` (whole-grid bottom 228, ghost bottom 264). Move the cross to
   `y={120 + 7.4 * 18}`. Also give the struck term its own space: parts `[T\`18 + 20 + 1\`, …], [T\`+\``, …], [<Struck tex={T\`1\`}/>…]`,
   so the row reads "18 + 20 + 1 + 1 = 40", not "1+ 1".
3. **NICE**: sol1-turn L1. "4 wide × 3 tall" (purple) is drawn on top of "3 wide × 4 tall" (green) at the same corner, so
   the two outlines overlap into a mesh (SKILL §6: don't stack shapes). Put the purple one beside it: `gx={4} gy={0}` (it fits
   columns 4–8). The green one stays at `gx={0}`. L2's amber whole grid and red ghost are unchanged.
4. **NICE**: hook pattern vs near-relative `2026-11-29-grid-midpoint-odds` ("Lucas taps two dots on this grid. Does…?").
   Ours has the same build ("Kenji measures … on this grid. How many…?"), on the same kind of grid, from the same batch. To make it
   a guess-first hook (no size claim, no method, no choice ruled out), change intro L1 to
   **"Every rectangle on this grid has a corner-to-corner line. Guess how many come out whole!"**
   If you change it, also update the brief/script hook line and drop "Kenji" from `brief.md` (he isn't named anywhere else).
   Otherwise keep it, and space this video at least a few days from grid-midpoint-odds and whole-distance-odds when publishing.
5. **NICE**: near-relative `2026-11-29-whole-distance-odds` uses the same 3-4-5 engine (it says "the only winner is nine plus
   sixteen", "Take a box three across and four down… Turn the box sideways"). Our wording is different enough ("Slide the
   three-wide, four-tall rectangle around", "turn each pair both ways"), and so is the title ("Whole Diagonals" vs "a Whole Number
   Apart"). No text change is needed. Publishing note: don't put these two on the same day. They share the topic and the word "Whole" in the title.
6. **NICE**: sol1-squares L9, kid test. "The other squares fail the same way" crosses out 64 and 81 without any working on
   screen. 81 is the one a kid is most likely to doubt (diagonal 9?). This is acceptable as it stands. If you touch it, use
   wording only, and keep shown == said: "None is a square. Try sixty-four and eighty-one the same way: no luck. So only those
   two side pairs work." Add no new number rows.

No MUST items: nothing leaks, nothing is mis-said, and no trap story is false.

## Fixed
1. done: C 38 card, the green "10" label moved above the mini grid, clear of the diagonal.
2. done: E 40 card, mini grid raised and enlarged (cell 18), cross moved with it, struck term given its own part ("+" then struck 1), the two size labels raised off the bottom border.
3. done: sol1-turn, the 4-wide x 3-tall outline moved beside the 3 x 4 one (gx 4), no overlap.
4. done: hook rewritten to "Every rectangle on this grid has a corner-to-corner line. Guess how many come out whole!" (intro keyed to words.json; Kenji dropped from brief.md, script.md and hooks.txt). TTS and name check pass; words.json rebuilt.
5. skipped: no text change needed (publishing note only: do not post the same day as whole-distance-odds / grid-midpoint-odds).
6. done: sol1-squares L9 reworded "Try sixty-four and eighty-one the same way: no luck. So only those two side pairs work."; the cross-out cue is keyed to "sixty-four".
New duration 5:47 (347.1 s); chapters re-copied into meta.json; intro about 6.5 s. All 48 stills ok (0 FAILED); the E 40 label nudge was re-checked on the final stills.
