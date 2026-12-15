# Review: 2026-12-15-shuffle-six-times (Opus, independent)

**Verdict: FIXES 3 MUST + 6 NICE.** Math is correct. Re-solved blind: x is fixed by σ⁶ ⇔ its cycle length divides 6 ⇔ length 1, 2 or 3
(no 6-cycle on 5 numbers). E[cycles of length k] = 1/k, k numbers each → 1 + 1 + 1 = 3 (B). Census: 24 five-cycles (0 back), 5·6 = 30
(4-cycle + fixed point, 1 back), 66 others (all 5 back); 66·5 + 30 = 360, 360/120 = 3. Sol2 numbers check: C(5,2) = 10, P(pair is a 2-cycle) =
3!/120 = 1/20; 3-cycles 10·2 = 20, each 2!/120 = 1/60. Variant: divisors of 12 that are ≤ 7 = 1, 2, 3, 4, 6 → 5. `verify.py`: "ok: answer 3
(choice B), variant 5". Every trap story is true as spoken (D and E worded "what you'd get if…").
No leaks: pre-pause example picture returns only 1 number (not a choice); no ✓ before "Three!"; captions of L10 and variant-answer L3 end in
"…"; chimes at line ends. Packaging passes: card + choices by ~6.5 s, intro 6.3 s, title 58 chars ending "| AMC 10 Expected Value", thumb
"Back Where It Started?" shares no key word with the title and shows no answer (its swap + 3-loop returns 5, not a leak), description has
"(Level 5 of 5)" and 8 chapters (all ≥ 14 s), pinned_comment present, 5:28.

**Cycle cluster.** Asked L1 vs `random-arrow-loopers`: that video has ALREADY changed its line ("Every number fires one arrow at its target…",
its review.md item 2, done). That was the right side to change: for a random *function* "the arrows always close into loops" is false, while
here it is the key fact. **Keep this video's asked L1 as is.** No copied scenes vs `shuffle-loops-44` (doubling-mod trace) or
`random-arrow-loopers` (per-number walk / probability tree); the token walk, census table and bar chart are this video's own.
Hook vs hooks.txt: distinct (only "back" is shared with arrow-loopers' "find their way back"; different wording, structure and name Ivor). OK.

## Fix list

1. **MUST — sol2 L3–L6: counts and chances with no "where from".** "Ten pairs", "one over five, times one over four", "ten groups" and
   "chance one over sixty" are stated bare; a kid can't tell why. (arrow-loopers' sol2 gives its reasons; this one must too.) Reword
   (meaning unchanged, adds one line):
   - L3 → "Loops of two: five times four over two, ten pairs." Screen row (x 900, y 215): `\dfrac{5 \times 4}{2} = 10` + "pairs",
     cued on "five", "four", "two", "ten".
   - L4 → "A pair swaps when each points at the other: one over five, then one over four." Keep the row `\dfrac15 \times \dfrac14`
     and add small 48 px labels under the two fractions: "1 → 2" under 1/5 ("first one hits the second") and "back" under 1/4.
     New line after it: "That's one over twenty for each pair." → `= \dfrac{1}{20}` on "twenty".
     (Or merge into L4 if the caption stays ≤ 100 chars.)
   - L6 → "Loops of three: ten groups, one for each pair left out. Two ways around: twenty loops."
   - New line after L6 → "Each needs three hits in a row: one over five, one over four, one over three. One over sixty." Replace the
     row "chance 1/60" (line 602) by `\dfrac15 \times \dfrac14 \times \dfrac13 = \dfrac{1}{60}` at size 56, cued per fraction.
   Re-run tts for the changed lines only and re-key the `wf(scene, n, …)` cues in `Sol2` (line indices shift by +1 after L4 and after L6).

2. **MUST — sol1 L11–L12: the reveal row is crammed.** `ChoiceRow x={830} y={716}` sits between the green "= 3" and the "= 360" sum, so it
   reads "360 ÷ 120 = 3 A2 B3✓ C4 D5 E6 = 360" and "E 6 = 360". Move it to the empty strip above the header, left of the 120 badge:
   `<ChoiceRow x={700} y={96} size={48} compact start={L11} greenAt={lineEnd(scene, 11)} />` (header labels start at y 186; badge starts at
   x ≈ 1500). Check the frame at L11 end and L12 end.

3. **MUST — sol1 row 2: label runs into the "How many" cell.** "loop of 4 + 1" ends at x ≈ 690 and the cell starts at 710, so L4 reads
   "loop of 4 + 15 ways", then "+ 1 3 × 2 × 1". Set `CX.many = 760` (row 1's "4 × 3 × 2 × 1 = 24" then ends ≈ 1240, still left of the
   "Numbers back" values at x 1300). Check all three rows at L9.

4. **NICE — sol1 L5/L6: "= 6" is on screen only ~1 s** (from "six" at the end of L5 until "That's thirty" swaps the cell to 5 × 6 = 30),
   under the 2 s rule, and "5 × 6" is never said. L6 → "Five lone numbers times six loops is thirty, and only the lone number returns."
   (keep the second sentence "In the twenty-four loops of five, nobody does."; if the caption goes over 2 lines, make it its own line).
   Key the 5 × 6 = 30 swap on "thirty".

5. **NICE — question scene: the σ⁶ row is jammed under the choice row.** `σ⁶(x) = σ(σ(…))` starts at x ≈ 60, y ≈ 745 and its right end
   (x ≈ 910) sits ~5 px under chips A–C (x 640+). Shift the choice row right (`<ChoiceRow x={820} …>` on line 344) and put the σ⁶ row at
   (40, 690), size 56 (ends ≈ 780). Also: the card reflows from 5 to 6 lines when the L4/L5 highlights switch on ("x?" drops to a new line);
   give `Mark` zero horizontal padding (or a fixed card height) so the text doesn't jump.

6. **NICE — sol2 rows are tight** (builder's note confirmed): at L6 the 1/60 numerator nearly touches "20 loops" above, and 1/60 /
   20 × 1/60 / 1/3 × 3 rows stack with ~10 px gaps. Space the size-3 rows 100 px apart (y 215, 315, 415, 515: last row ends ≈ 600, well
   above 860); same for size 2 (y 215, 315, 415, 515).

7. **NICE — traps: struck chips are unreadable.** The red strike line goes straight through "A 2", "C 4", "D 5", "E 6" (letters ≈ 44 px under
   the line). Draw the chips at 48 px, unstruck, with a red ✗ (≥ 48 px) to their right instead of the strike.

8. **NICE — walk L2: ring-2 ✓ lands after the line ends** (≈ 0.5–1 s into L3, after "so after six too"). Speed ring 2 up: `iv: 16 → 13`
   in `H[1]`, so `endOf` lands on "too".

9. **NICE — pause cards: mini diagrams' node numbers ≈ 40–44 px** (try1 top-right diagram, try2 7-node diagram under the card). Scale the
   try1 mini to show numbers at ≥ 48 px (or drop it: the card is the question), and enlarge the try2 diagram (e.g. scale 0.75, centred at
   (1230, 360)).

## Fixed
1. done: sol2 reasons added (L2 "five times four over two", L3 swap 1/5 then 1/4 with "1 → 2" / "back" labels, new L4 "one over twenty for each pair", L6 "one for each pair left out", new L7 three hits 1/5 x 1/4 x 1/3 = 1/60); verify.py covers them.
2. done: sol1 ChoiceRow moved to (700, 96).
3. done: CX.many = 760.
4. done: sol1 L6 reworded ("Five single numbers times six loops is thirty..." ("lone" kept mishearing as "loan")), second sentence its own line; 5 x 6 = 30 on "thirty".
5. done: choice row x 960 (σ⁶ row at (40,690) ends ~x 900), local zero-padding mark, card no longer reflows.
6. done: sol2 rows re-spaced (fraction rows at size 48, ~130 px apart, last row ends ~800).
7. done: traps chips unstruck, red ✗ (size 72) beside each; D mini ✗ raised to 60.
8. done: ring 2 iv 13.
9. done: try1 mini scaled 0.46 (moved to 1340,225), try2 diagram R150 / fs 56; also variant card height 370.
Total 5:44. Chapters in meta.json description re-copied.
