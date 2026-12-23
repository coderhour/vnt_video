# Review: 2026-12-21-ninety-nine-products

Verdict: **FIXES 2 MUST + 5 NICE**. The math is right. I re-solved it blind: sum n(n+1) for n = 1..99 = 99·100·101/3 = 333,300, which leaves 3.
The variant is 49·50·51/3 = 41,650, which leaves 7. verify.py passes. Every trap story is true as spoken: 9 blocks gives 54, which leaves 0;
one block gives 24, which leaves 6; 100 terms gives 66 + 2 = 68, which leaves 5.
Nothing leaks the answer: "66 − 63 = ?" holds until "Three!", "43 − 36 = ?" holds until "Seven!", the ✓ and badges come only on the answer lines,
and each answer stays on screen ≥ 2 s (3: 2.4 s, 7: 2.3 s). The question card and choices are up by 7.6 s. The intro is 6.3 s. The whole video is 5:29.
Chapters are all ≥ 19 s. "(Level 5 of 5)", the pinned_comment and valid meta.json are all there. Nothing overlaps and no text is clipped.
Nothing is below y ≈ 860. The SignOff at 0.93 scale gives 54 × 0.93 ≈ 50 px (≥ 48) and fits within x ≈ 80–1836. The Thumb is clean: no answer and no choice row,
and it reads at phone size.
Compared with seventy-digit-sum and fifth-powers-eleven, the visuals are distinct: a 9-column chip grid, not a strip with laps or partner pairs.

1. **MUST: sol2 L4–L5, the aha is never said.** L4 ends on "Five minus two is three!" Then `3 × (3×4)` and
   "3 copies of the new term" pop in after the last word (`a(3,'is three') + 6/+10`), and L5 jumps straight to "three times our whole sum
   is 99 × 100 × 101". Nobody says why one step leads to the whole sum. New lines:
   - L4: "Why? Both products share three times four. Five minus two is three, so the jump is three copies of the new term!"
   - L5: "So each new term adds three copies of itself, and three times our whole sum is ninety-nine, times one hundred, times one hundred one."
   Retime `3 × (3 × 4)` (ES y=450) to `a(3,'three copies')` and "3 copies of the new term" (Cen y=580) to `a(3,'new term')`. The HRow highlight
   `hl = a(3,'share')` still matches.
2. **MUST: sol2 L7, the digit-sum rule is never stated.** "Its digits add to twelve, and twelve leaves three" never says that a number leaves
   the same remainder by 9 as its digit sum, and that rule is the step that gives the answer in Solution 2. New L7: "A number leaves the same remainder by nine
   as its digit sum. Here that's twelve, and twelve leaves three. Same answer!" Retime `3 + 3 + 3 + 3 =` to `a(6,'digit sum')`,
   `12` to `a(6,'twelve')`, `12 =` to `a(6,'and twelve',1)`. Add a VIO Pillx (size 50) at x=900, y=540: "same remainder as its digit sum",
   start `a(6,'as its')`. It sits left of the "3, same answer" pill at y=640, so the two don't collide.
3. **NICE: sol2 L1 uses the batch's stock wording "Here's a faster way."** Eleven narration.json files in 2026-12-21 contain "faster way".
   New L1: "Second way: multiply three neighbors instead of two. One times two times three is six." Update the `captions` key and value
   ("Second way: multiply 3 neighbors instead of 2: 1 times 2 times 3 is 6."). In meta.json `description`, change "then shows a faster way"
   to "then shows a stacking shortcut".
4. **NICE: the recap sign-off copies fifth-powers-eleven's opener.** That video ends "Hunt for partners before you multiply anything."; this one ends
   "Hunt for the repeating block…". New L3: "Next long sum you meet, look for the block that repeats. Stay sharp!" Update the SignOff `text`
   and add a CORRECTED row to hooks.txt.
5. **NICE: the title uses the same template as fifth-powers-eleven.** "1⁵ + … ÷ 11: Remainder? | AMC 8 Number Theory" and this one would
   publish side by side. Seventy-digit-sum also ends ": Remainder? | AMC 8 Number Theory". Use
   `1×2 + 2×3 + … + 99×100 Divided by 9 | AMC 8 Remainders` (54 chars, still searchable, no shared key word with the thumb's "What's Left Over?").
6. **NICE: sol1-block L2 shows a number nobody says.** `90 = 10 × 9` shows 10, which is never spoken: the line says "nine times ten is ninety". Change the ES tex to
   `90 = 9 \times 10`.
7. **NICE: the trap D card's chips are cramped.** Nine chips at d=56 on a 62 px step nearly touch, and the 48 px digits fill them edge to edge.
   "24 leaves 6" already carries the point, so render them as `dot` chips (like the sol1-sum stack). Don't shrink the digits.

## Fixed
1. done: sol2 L4/L5 reworded (aha said), tiles retimed to 'three copies' / 'new term'.
2. done: sol2 L7 states the digit-sum rule, rows retimed, VIO pill added at (900, 540).
3. done: sol2 L1 "Second way: ..."; captions key and meta description updated.
4. done: recap sign-off reworded, SignOff text updated, CORRECTED row appended to hooks.txt.
5. done: title now "1×2 + 2×3 + … + 99×100 Divided by 9 | AMC 8 Remainders" (narration.json + meta.json).
6. done: 90 = 9 \times 10.
7. done: trap D chips are dot chips.
8. done: stale wf cues re-keyed: sol1-key Legend "each term" -> "each term's" (line 1); sol1-block col 6 chip "leaves two" nth 1 -> nth 0 (line 0). STALE-throw check clean over all scenes; no other stale cues.
