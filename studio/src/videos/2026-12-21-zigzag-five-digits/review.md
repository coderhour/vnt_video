# Review: 2026-12-21-zigzag-five-digits

Verdict: **FIXES 2 MUST + 5 NICE**

What I checked:
- **Math:** verify.py passes and I re-solved it by hand. 16 up-down permutations (the Euler zigzag number). Both cases give 8, and reading a number backwards swaps them. Peaks {5,4} give 12 and peaks {5,3} give 4. The variant gives 5, from 3 numbers with the 4 second plus 2 with the 4 last. Every trap is true as spoken: 8 = only 5 second; 16 numbers go down first, and 16 + 16 = 32; 14 = 12 + 2; 10 = C(5,2) pairs.
- **No answer leak:** nothing shows 16, a case split or the mirror before sol1-fourth. Both pause cards show the figure, and try2 shows only empty tiles.
- **Packaging:** the question card and the choices are up at 5.7 s. The video runs 5:46 (10366 frames). All 7 chapters match the scene starts and each is ≥ 10 s.
- **Title and thumb:** the title is ≤ 60 chars and ends "| AMC 8 Counting". The thumb "Stopped at 8?" reads at phone size and shows no answer.
- **meta.json:** valid JSON, with "(Level 5 of 5)" and a pinned_comment.
- **Hook:** the hook and the name Stanley are unique in hooks.txt.
- **Near-twin:** 2026-11-15-no-neighbor-digits shares only the standard lines (Hi / pause prompts). It has no pentagon and no neighbour graph.
- **Other results:** each one stays ≥ 2 s: 8 (2.6 s), 12 (2.1 s), 16 in sol1-fourth (2.9 s), 16 in sol2-three, and 5 (2.4 s).

## Fixes

1. **MUST: traps L4 (C 14). The row "12 + 2 = 14" is complete for only about 1.1 s.**
   - Timing now: "= 14" appears at cs[2]+8 (scene frame 841). The C card starts fading at L5+14 (870) and is gone at 878.
   - Fix part 1, the row: in the C `Parts`, show `{ t: '= 14', s: cs[2] }` (no +8).
   - Fix part 2, the C card: `<TrapCard from={L4 + 30} to={L5 + 52} letter="C" …>`.
   - Fix part 3, the B card: `<TrapCard from={L5 + 52} letter="B" …>`. The B chip then pops at about 908, right on "picked" (909). That is late, never early.
   - Result: the row stays from 833 to 900, about 2.2 s.

2. **MUST: traps L3 (E 32). The row "16 + 16 = 32" ("= 32" at 555) is cut at `end={L4}` (607), so it shows for only about 1.6 s.**
   - Fix part 1: remove `end={L4}` from the E card's Label "go up, down, up, down" (y 290), its Label "16 down first: don't count" (y 400), its `Parts` row (y 500) and its `Strike`. They then fade out with the card.
   - Fix part 2: `<TrapCard from={L2 + 30} to={L4 + 30} letter="E" …>`.
   - Fix part 3: `<TrapCard from={0} to={L2 + 30} letter="A" …>`. This keeps A's "+ 8" (at 'adding', 176) for 2 s.
   - Result: "= 32" stays from 555 to 629, about 2.5 s.
   - Side effect of fixes 1 and 2: each card's `to` now equals the next card's `from`, so the cards no longer overlap. Today they overlap by 22 frames. At frame 7058 (traps L2+6), A's strips and "8" show through E at about 50 %. At 7700 (L5+8), C's "12 + 2 = 14" ghosts under B.

3. **NICE: traps L1 (A). The "5 fourth" strip starts sliding in at rx = 1700, so its last tile pokes past the red card edge (about x 1915) for roughly 10 frames (frame 6985).**
   - Fix: `const rx = 1400 + (1 - ease(f, slide, 18)) * 120;`

4. **NICE: variant-answer L2–L3. The dashed ghost "4" stays on the last spot while L2 says "Put four second", so two 4s are on screen.** It also comes back on spot 2 at the start of L3, before the 3 lands.
   - Fix: show the ghosts only before L2. In `VarAnswer`, add `const f = useCurrentFrame();` and pass `ghosts={f < L2 ? { 1: ['4', second], 3: ['4', last] } : {}}`.

5. **NICE: sol2-three L1. The tag reads "4 > 3 : can't touch 3", with a stray space before the colon.**
   - Cause: Parts adds a 14 px gap and the text starts ":  ".
   - Fix: use one part, `{ t: "4 > 3: can't touch 3", s: w(0, 'bigger') }`. Or keep two parts with `gap={0}` and second text `": can't touch 3"`.

6. **NICE: sol1-fourth L3 and sol2-three L4. The "↔" between the number columns renders as a tiny thin grey arrow (about 20 px visible) and is hard to read.**
   - Fix: draw it at `size={72}` in `C.ink`. Or replace it with a 60 px-wide SVG double arrow, stroke 6, centred at the same x/y.

7. **NICE (kid test): sol2-three L2. "So four sits at the end, right next to five" quietly picks 5 second. The case with 4 at the right end only arrives in L4 ("Flip each one around").**
   - Fix (no re-voice): add a muted label from `w(1, 'sits')` to `L3`: `<Label x={960} y={545} size={48} color={C.muted}>4 at the other end? Flip it (soon)</Label>`. The strip's valleys end at y ≈ 524 and the chips start at y 625.

## Fixed
1. done: C row "= 14" at cs[2]; C card L4+30..L5+52, B from L5+52.
2. done: E rows lose end={L4}; E card L2+30..L4+30, A to L2+30.
3. done: A strip slide rx 120.
4. done: VarAnswer ghosts only before L2.
5. done: tag is one part "4 > 3: can't touch 3".
6. done: arrows size 72, C.ink (glyph itself is still a plain ↔; readable on stills).
7. done: muted label "4 at the other end? Flip it (soon)" from 'sits' to L3.
Narration untouched, no re-voice; sizes under 48: none. Stills read (all sheets + mid frames).
