# Review: 2026-12-14-ones-twos-by-twelve (Opus, independent)

Verdict: **FIXES 3 MUST + 7 NICE**. Math is correct.

- Math: re-solved blind. The number must end in 12. The front sum is 6 + (number of twos), so the front needs 0, 3 or 6 twos:
  1 + C(6,3) + 1 = 22 (choice C). Variant: the digit sum is 8 + (number of twos), so the front needs 1 or 4 twos: C(5,1) + C(5,4) = 5 + 5 = 10. `verify.py` passes
  (brute force, every table row, trap arithmetic). Every trap story is true as spoken (B and E are worded "what you'd get if…").
- Leaks: none. The intro flicker never ends in "1 2". No 4×3, ending or digit sum shows before the pause. 22 and the ✓ on C
  appear only at sol1-count L6, and 10 only at variant-answer L6. There is no figure, so there is no off-scale concern.
- Packaging: intro 7.2 s. Question card + choices at 7.2 s. Duration 5:33. Chapters match timeline.json (shortest is 17 s).
  Title is 59 chars and gives no answer. Description has "(Level 5 of 5)", and pinned_comment is there. meta.json is valid JSON.
- Sync: elements that looked missing in the 0.93 stills (÷3 chip, 18÷12 ✗, "remainder 2" header, the third table cells,
  "22 21 21", the variant card, "(number of twos)", the ×5 counter) are all there at 0.995. They are tied to the words, so they are fine.

## Fix list

1. **MUST: intro L1 (hook pattern clash).** "Yusuf dares you: …" uses the same template as `2026-12-14-triangle-grid-dots`
   ("Dmitri dares you: …") from this batch. New line: `"Yusuf may only use ones and twos. His eight-digit number must be a multiple of twelve."`
   Its caption entry is `"Yusuf may only use ones and twos. His 8-digit number must be a multiple of 12."`. Replace the old `captions` key,
   re-voice the intro and rebuild the timeline. Change the intro chip text `Yusuf's dare` → `Yusuf's rule` (Composition.tsx line 259; the
   `wf(scene, 0, 'yusuf')` cue still works). Update hooks.txt line 214. The line makes no size claim, names no method and rules out no choice.

2. **MUST: sol2 L3 + the per-row flashes (the rule arrows can't be read).** The gap between table rows is only 20 px
   (`ROWY` step 78, cell height 58), so `Arrow` (lines 528–529, 534) comes out as a flat orange squiggle along the cell borders. It
   doesn't show "two old cells → one new cell". Also, each new row fires 6 curves at once.
   Fix:
   (a) Delete the two L3 `Arrow`s. In their place, put two rule rows below the table (from `w(2,'other')` until L4 starts), left-aligned at x=200,
   size 48, weight 800: y=730 `old remainder 1, add a 2 → new remainder 0` and y=792 `old remainder 2, add a 1 → new remainder 0`
   ("2" in violet, "1" in teal, as everywhere else). Both rows end before x≈1300 and above y≈860. The table's last row ends at y≈714, and the
   "Same answer!" chip at y=745 comes only at L6, after these rows are gone.
   (b) Replace the per-row flash `Arrow`s (line 534) with a source-cell highlight: while `times[r][c]-4 … times[r][c]+22`, give the
   two cells `(r-1, o≠c)` a 6 px amber (`AMB`) border instead of `#cfd4e2`. Don't draw any curves.

3. **MUST: Thumb hook (packaging clash).** "Can You Count Them?" nearly matches "Count Them All?" (garden-stake-triangles, from
   this batch, plus zoe-red-blue-tiles and three-prime-products) and "Bet You Can't Count Them" (two-clue-digits, also this batch).
   New hook: **"Which Ones Work?"** ("Work?" in red). It shares no key word with the title and gives no answer. Update hooks.txt line 214.
   While you're there (NICE): draw the 8 tiles as ONE row (it then reads as an eight-digit number; the 2×4 grid reads as a puzzle board),
   tile ≈ 118 px with 12 px gaps from x≈560, and keep the "÷ 12" badge under it.

4. **NICE: sol1-count L4 order tiles.** The 6 orders are drawn as purple (`VIO`) tiles numbered 1/2/3 (line 467). Purple means
   "digit 2" everywhere else, and "1 2 3 / 1 3 2" read like the numbers 123, 132. Fix: make the tiles white with a 4 px `#cfd4e2` border and ink text,
   letters instead of numbers: `a b c`, `a c b`, `b a c`, `b c a`, `c a b`, `c b a`. Put the same small letters a/b/c (48 px, muted) above
   the three 2-tiles of the group strip at y≈235 (slots 1, 3, 4).

5. **NICE: sol2 L4 ("After one digit: zero, one, one").** Nothing says where the first row comes from. Split the line in two:
   L4a `"One digit is a one or a two, so the counts start at zero, one, one."` and L4b `"After two digits: two, one, one. Then two, three, three."`.
   Captions: `"1 digit is a 1 or a 2, so the counts start at 0, 1, 1."` and `"After 2 digits: 2, 1, 1. Then 2, 3, 3."`.
   Then fix the `sq(scene, 3/4, …)` cues for the new line indexes.

6. **NICE: recap L1 caption.** The auto digits give "split 12 into 4 and 3, 2 numbers that share no factor.", which reads as a list "4, 3, 2".
   Add the captions entry `"The big idea: split 12 into 4 and 3, two numbers that share no factor."`.

7. **NICE: variant-answer L4 ghost tiles (lines 671/674, Strip lines 200–205).** The ghosts print the MOVING digit. At the end
   of the line, the "1 two" strip reads `2 2 2 2 2` and the "4 twos" strip reads `1 1 1 1 1`, which looks like five twos / five ones. Fix:
   a ghost tile shows its REAL digit (`t.v`) at opacity 0.45, with the dashed border in the moving digit's colour. It does not print the moving digit, so
   line 205 becomes `{t.v === '_' ? '' : t.v}` and the ghost text colour is the tile's own colour.

8. **NICE: traps L5 (E, 32).** The brief asks for the "half the 64 fronts?" card to be struck like B's. Add
   `<Strike>` over that card at `w(4, 'work')`, with the same geometry as the B strike.

9. **NICE: traps L6 wording.** `"And twenty-four is too many as well."` is the only trap line that doesn't name its choice. Reword it to
   `"Choice D, twenty-four, is too many as well."` (caption `"Choice D, 24, is too many as well."`), then re-voice it.

10. **NICE: KaTeX spacing in split equations.** `EqSplit` puts each part in its own KaTeX span, so "12 =4 × 3" (sol1-split L1,
    recap L1), "120÷ 6 =20" and "1+ 20+ 1 =" come out with uneven gaps. Start each relation part with a thin space (`T\`\\;= 4\``) or
    use `gap: 18` with no leading operator glued to the number before it.

(Low priority, no item: the title opens "1s and 2s Only:", which is close to the published "Only 1s and 2s: What's Number 100?". It's fine
as is, because the search words differ.)

## Fixed
1. done: intro now "Yusuf may only use ones and twos. Can he hit a multiple of twelve?" (orchestrator override, 14 words, intro 6.6 s), caption added, chip "Yusuf's rule", hooks.txt corrected row appended.
2. done: Arrows removed; two rule rows (y=730/792, size 48) under the table in L3; source cells get a 6 px amber border while each new cell fills.
3. done: Thumb hook "Which Ones Work?" ("Work?" red). Tiles in ONE row, but 74 px with 8 px gaps (118 px does not fit the 660 px right column); "÷ 12" badge below, larger.
4. done: order tiles are white with letters a b c ...; small a/b/c above the three 2-tiles.
5. done: sol2 L4 split in two lines (captions added), all sol2 line indexes shifted (rows, circ, Same answer!, When to use).
6. done: recap L1 caption entry.
7. done: ghost tiles show their real digit at 45% opacity, dashed border in the moving digit's colour.
8. skipped: the E strike over "half the 64 fronts?" was already in the code (w(4,'work')); confirmed on a late frame.
9. done: "Choice D, twenty-four, is too many as well." re-voiced, caption added.
10. done: EqSplit `sp()` adds {} so leading/trailing operators get binary spacing (checked on stills).
Meta description chapters re-copied; duration 5:36.
