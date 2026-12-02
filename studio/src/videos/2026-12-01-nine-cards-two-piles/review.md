# Review: 2026-12-01-nine-cards-two-piles

Verdict: **FIXES 2 MUST + 6 NICE**. The math is correct. I re-solved it without looking first: total 45, mean 5, the taken
cards add to 15; the 5 card must be taken; there are 4 pairs that add to 10, so the answer is **4**. Variant: total 66, mean 6,
the 6 card must be taken, 5 pairs add to 12, so the answer is **5**. `verify.py` prints ALL OK. Every trap story is true as spoken:
8 sets add to 15; 4 pairs in both orders also make 8; "3rd card = median" passes only {2,4,9} and {3,4,8}; 6 is too many.
The leftover medians in sol2 are right (4½ and 5½).
Nothing leaks before a pause (no 45, 15, 5-taken or pairs before try1; no 66, 18, 12 or "5" before variant-answer). Every caption
fits on 2 lines. The stage stays above y ≈ 860. Intro is 7.1 s and the question card + choices are up at about 7.4 s. Duration is 5:40.
Chapters match `timeline.json`, and each lasts at least 10 s. The title is 59 chars. The thumb hook shares no word with the title.
The description has "(Level 5 of 5)" and there is a `pinned_comment`.

## Fixes

1. **MUST — intro (`Intro`, Composition.tsx ~L280–296): the face-up table pile shows an impossible split under an "=".**
   The table tray ends showing 1, 3, 4, 5, 7, 8, so the taken cards are {2, 6, 9}. That set adds to 17, the two means are not
   equal, and the 5 stays on the table. Yet the trays sit under "mean = ? = mean = ?". The video later proves this can't happen
   ("Pat must take the 5"). The brief asked for the cards to be face-down so that no specific set is suggested. Fix: make the
   table cards blank as they land, the way sol1-mean already draws them. In the REST branch, pass
   `v={p < 0.5 ? i + 1 : undefined}` (the digits vanish halfway through the slide). The six blank white cards then match the
   sol1-mean trays.
2. **MUST — Thumb (`Thumb`, Composition.tsx ~L750–760): the "mean = mean" badge sits over an impossible split.**
   The fanned cards are 2, 3, 4, 5, 7, 8, so the taken cards are {1, 6, 9}. Their means are 16/3 and 29/6, which are not
   equal, and the 5 stays on the table. A kid who checks the poster finds a false claim. Fix: draw the six fanned cards
   blank, as plain white table cards: in the map, use `<Cd key={k} x=… y=… s={0.9} rot={a} />` with no `v`. Keep the 3
   face-down violet pile and the badge. If the poster then needs digits, put a small row of "1 2 3 … 9" chips at y ≈ 560,
   with no gaps.
3. **NICE — traps L2 (E · 8, both orders): the screen ends with 4 chips next to "= 8".** Once the reversed chips fade out,
   4 chips sit beside "= 8", which reads as a false count. Fix: leave the 4 reversed chips (9,1 · 8,2 · 7,3 · 6,4) at
   opacity 0.35 with a red strike, instead of removing them. Then "= 8" still counts what is on screen, and the strike shows
   "a set has no order".
4. **NICE — sol1-pairs L1 (~L474–476): KaTeX row `15 −5 = 10` has unary-minus spacing, and its result row sits above it.**
   The part `T\`- 5 =\`` is set on its own, so KaTeX treats the minus as a sign, not a subtraction. Change it to
   `T\`{} - 5 =\``. Also swap the y values: put `15 − 5 = 10` at y=170 and `□ + □ = 10` at y=265, so the working comes before
   the result.
5. **NICE — sol1-median L4: the forced 5 card hangs below the bottom border of Pat's tray** (the tray at x≈1670–1860 in
   frame coordinates, y≈620–725 in the sheet). Make the tray ~40 px taller, or raise the card ~25 px so its green ring sits
   inside.
6. **NICE — sol2 L4–L7: the orange highlight ring on a set row cuts through its left "{"** (for example `{1, 6, 8}` and
   `{2, 4, 9}`). Start the ring 20 px further left and make it 30 px wider.
7. **NICE — QCard / VCard (question, variant): uneven font weight.** The plain text between highlight spans ("are on a
   table.", "and", "of three cards") is weight 700. The `mk()` spans that are not yet highlighted render lighter, so the
   prompt looks randomly bolded. Give `mk()`'s inactive state the same `fontWeight: 700`.
8. **NICE — sol1-mean L2, kid test: "all nine cards share it too" is stated with no reason.** It is exactly true, but it
   is the key step. Without changing the narration, show a small row under the merged tray: `3 cards at the mean + 6 cards
   at the mean = 9 cards at the mean`, in text with no digits, ≥ 48 px, at about y = 620. That adds no new number. (Also:
   the hooks.txt row for this slug reads "…both piles end up with the same mean…", but the narration says "…both piles
   share the same mean…". Sync the hooks.txt row.)

## Fixed
1. done: intro table cards go blank as they land.
2. done: thumb fan drawn as six blank cards.
3. done: reversed chips stay at 0.35 opacity with a red strike.
4. done: `{} - 5` spacing; `15 - 5 = 10` now above `[] + [] = 10`.
5. done: sol1-median Pat tray 260 tall, forced 5 sits inside.
6. done: sol2 rings start 20 px left, 30 px wider.
7. done: inactive `mk` spans are weight 700.
8. done: text row "three cards at the mean + six cards at the mean = nine cards at the mean" (48 px, y=765); hooks.txt row synced to "share the same mean".
