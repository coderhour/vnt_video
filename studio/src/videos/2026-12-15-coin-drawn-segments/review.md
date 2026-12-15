# Review: 2026-12-15-coin-drawn-segments (Opus reviewer)

Math: re-solved blind (38/64 = 19/32; variant 48/64 = 3/4); verify.py passes. Every trap story is true as spoken.
No leaks: 19/32 first on sol1-answer L3, 3/4 first on variant-answer L6, pre-pause scenes show no counts. Choice chips
carry no letters; A-D are always points. Packaging OK: intro 6.9 s, question card + chips up at ~8 s, title 60 chars,
thumb "Still in One Piece?" shares no key word with the title and shows a split drawing (AB, AD, BD; C alone), chapter
times match timeline.json (shortest chapter 14.7 s), pinned_comment present, 5:29 long. Hook/name are unique in hooks.txt.
Near-twin `2026-12-01-friends-enemies-linked`: no copied wording (its "eight, six and twelve, so thirty-eight are linked" /
"all three green lines, or any two of them" vs ours "Eight plus six plus twelve: twenty-six fall apart" / "four of their
eight drawings do"), and the visuals differ (case cards with one ink colour, no table, no green/purple two-colour graph).

## Fixes

1. **MUST: traps L3/L4 (Composition.tsx `Traps`, the `4 × 8 = 32` row).** The row only lives from "eight" (L3 f177) to
   L(3) (f202), so it is on screen < 1 s. Its `32` pops in on "each" in L3, but 32 is first spoken in L4 (f32). L4 then
   starts a fresh `64 − 32 = 32`, so the kid never sees where 32 came from. Fix: change the `4 × 8 =` EqSplit's Win to
   `from={L(2)} to={L(4)}`, and set its `32` part to `w(3, 'thirty two')` instead of `w(2, 'each')`. Keep the four
   lonely-dot Figs in their own `Win from={L(2)} to={L(3)}`. Move L4's `64 − 32 = 32` row from y=350 to y=500 (x=100,
   size 88), so it sits under `4 × 8 = 32`. The two-pairs Fig (x 1050) and the "no lonely dot" chip stay where they are.
2. **MUST: sol2 L6 → L7 (`Sol2`, `cardsEnd = L(6)`).** "twelve" is said at L6 f184, and the cards are wiped at L6's end
   (f210). So `3 × 4 = 12` is up for 26 frames (< 1 s), and the 8 and 6 vanish just before "Eight plus six plus twelve".
   Fix: `const cardsEnd = w(6, 'fall apart');` (L7 f108). The cards stay while 8, 6 and 12 are read out. Start both L7
   row at that moment: the parts `8`, `+ 6`, `+ 12`, `= 26` all appear at `cardsEnd` ("twenty-six" is f90, so it has
   already been said). `64 − 26 = 38` stays on its words. That gives 12 about 4 s on screen.
3. **MUST: variant-answer L4 → L5 (`VarAnswer`).** Same pattern: card 3's `4` comes in on "four more" (L4 f221), and the
   cards vanish at L(4) (f246). Fix: put the card-3 `4` on `w(3, 'four ways')` (f94: the same number, said first), and set
   `const cardsEnd = w(4, 'fail');` (L5 f82), with the parts `8`, `+ 4`, `+ 4`, `= 16` of the first row all at `cardsEnd`.
   The "The trip fails…" Label uses `end={cardsEnd}` too.
4. **NICE: sol2 L4, kid jump.** "Three partners… the last one free: six" never shows 3 × 2. Card 2 shows "× 3" and a bare
   `6`. Fix the screen only: replace `parts={[[T\`6\`, w(3,'six')]]}` with `[[T\`3 \times 2 =\`, w(3,'the last')], [T\`6\`, w(3,'six')]]`
   (size 60, same slot y=745), so "free" reads as 2 ways. Do the same in card 1: `free: 2 \times 2 \times 2 = 8` is too
   wide at 64 px; instead add a muted Label "each free one: 2 ways" (48 px) at (CX[0]+280, 790) on `w(2,'free')`, and check
   that it stays inside the card (bottom 850).
5. **NICE: sol2 L3 / variant-answer L2, card 1.** The "free" segments (BC, BD, CD) are drawn solid grey, which reads as
   "drawn". Make the `free` state half-dashed or slowly blink solid↔dashed (the brief's "shimmer") so "free = either way" shows.
6. **NICE: captions (caption_digits).** Number words are mixed: "one over 2", "One over 4", "zero, one or 2 segments",
   "16 plus 15 plus 6 plus one", "One minus 3 over 8". In sol1-more L2, "2" ends caption row 1 and "pairs" starts row 2.
   Fix in the caption digit pass (or with per-line caption overrides): "1 over 2", "1 over 4", "0, 1 or 2 segments",
   "16 plus 15 plus 6 plus 1", "1 minus 3 over 8". Keep "two pairs" as words.
7. **NICE: meta.json description**, line 3: add a period after "(Level 5 of 5)".

## Fixed
1. done: traps 4 × 8 = 32 row lives L(2)-L(4), 32 on "thirty two" (L4); 64 − 32 row moved to y=500.
2. done: sol2 cardsEnd = w(6,'fall apart'); 8 + 6 + 12 = 26 all at cardsEnd.
3. done: variant-answer cardsEnd = w(4,'fail'); card-3 `4` on 'four ways'; first row at cardsEnd.
4. done: card 2 shows 3 × 2 = 6; card 1 has muted "each free one: 2 ways".
5. done: free segments now pulse fully dashed to solid (opacity 0 to 0.65, slower).
6. done: caption overrides in narration.json (digits for 1/0; "two pairs" kept as words). Voice unchanged.
7. done: period added in meta.json description.
