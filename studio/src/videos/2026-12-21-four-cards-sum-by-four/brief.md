# Builder brief: 2026-12-21-four-cards-sum-by-four

Question `amc_practice_amc10_mixed_template:c4-018` (AMC 10, level 5): how many 4-element subsets of {1,…,12} have a sum
that is a multiple of 4? Choices A 108, B 117, C 124, **D 126** (correct), E 135. Variant (1 to 8): **18**.
`verify.py` asserts every number below. 60 lines (~4.5–5 min). Hook pattern: **real-world setup** (grab 4 of 12 number cards).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Related older video: `2026-11-16-three-numbers-sum-mult-3` (AMC 8, 3 numbers, mod 3: "all same or all different"). This one is
mod 4 with 6 patterns, two-from-a-group picks and an odd/even pair method; its remainder-group look can be reused.

Title: "Pick 4 of 1 to 12: Sum a Multiple of 4? | AMC 10 Counting". **Thumb hook: "Think It's 124?"** (124 in red; the
trap = a quarter of 495). Pairs considered: (1) chosen; (2) "Not Just 495 ÷ 4! Sums That Split by 4" / "Which 4 Win?";
(3) "4 Cards From 1 to 12, Total a Multiple of 4?" (62 chars, too long); (4) "Which 4 of 1–12 Add to a Multiple of 4?" /
"Quarter of 495?"; (5) "Four Numbers, Sum Divisible by 4: Not 124!" / "Remainders Rule" (gives away the method).
(1) beat (4): it states the puzzle plainly in its first 40 chars and keeps the trap number for the thumb.

## Global visual language
- 12 number cards (rounded rects, ~110×150, number ≥ 64 px). Remainder colours, used everywhere (cards, pattern chips,
  tally rows): **R0 green #0cc281** (4, 8, 12), **R1 purple #7b61ff** (1, 5, 9), **R2 orange #f59e0b** (2, 6, 10),
  **R3 blue #3b82f6** (3, 7, 11). Never use red #ef4343 for a group (reserved for traps).
- Remainder-group board (used from `groups` on): 4 rows, label chip at left "÷4 rem 0" … "rem 3", three cards per row.
  Suggested: board at x 120–900, rows y 200 / 330 / 460 / 590. Right panel x 980–1860 for patterns / tallies.
- Pattern chips: a pattern = 4 small coloured circles with the remainder digit inside (e.g. ⓪⓪①③), one row each.
- **Never show 126 before `count` line 7** (the reveal; chime at the end of that line). Never show 18 before
  `variant-answer` line 3. 108 may appear first at `count` line 6. Don't show a sliding counter that passes 124/126/135.
- Keep the stage above y ≈ 860 (captions).

## Scenes
**intro** (chapter "The question", from frame 0): 12 face-down-then-up cards 1–12 in a row (or 2 rows of 6) on screen at frame 0.
 L0: a hand/highlight lifts 4 cards (use 1, 2, 5, 8; they win: sum 16). L1: "1 + 2 + 5 + 8 = 16 → 16 ÷ 4 = 4 ✓" small, then a big "How many winning hands?" No answer, no 126.
**question**: question card with KaTeX: "How many 4-element subsets of \{1,2,3,\ldots,12\} have a sum that is a multiple of 4?"
 Line 0 shows "AMC 10-style" chip + the set; L1 the full question; L2 choices A–C appear as read; L3 D–E. Choice row stays.
**name**: "Hi, I'm Vantee." (shared name line; question card stays).
**asked**: L0 "subset = 4 different numbers, order doesn't matter" ({1,2,5,8} = {8,5,2,1}). L1: highlight cards 1, 2, 5, 8;
 row "1 + 2 + 5 + 8 = 16 = 4 × 4 ✓" (success green check). L2 goal pill "Count every 4-group with sum = multiple of 4".
**try1**: PauseCard, `<Countdown seconds={5}>`, question + choices visible.
**groups** (chapter "Solution 1: sort by remainder"): L0 the 12 cards in a row. L1 show "n ÷ 4 → remainder 0, 1, 2, 3" and
 each card gets a small remainder badge. L2 cards fly into rows R0 (4, 8, 12) and R1 (1, 5, 9) as said. L3 rows R2 (2, 6, 10),
 R3 (3, 7, 11). L4 "4 groups × 3 numbers" + note "only remainders matter". L5: cards 1, 2, 5, 8 glow in their rows;
 row "1 + 2 + 1 + 0 = 4 ✓" in remainder colours under "1 + 2 + 5 + 8 = 16".
**patterns** (no chapter): right panel builds a pattern table sorted by number of zeros:
 L0 header "remainders adding to 0, 4, 8 or 12". L1 "3 zeros: 0 0 0 ? → needs 0 0 0 0 ✗ (only three 0s)" red cross.
 L2 "2 zeros: 0 0 1 3 ✓ (1+3=4), 0 0 2 2 ✓ (2+2=4)". L3 "1 zero: 0 1 1 2 ✓ (1+1+2=4), 0 2 3 3 ✓ (2+3+3=8)".
 L4 "no zeros: 1 1 1 1 ✗, 3 3 3 3 ✗ (only three of each) → sum must be 8". L5 "1 1 3 3 ✓ (8), 1 2 2 3 ✓ (8)".
 L6 the six pattern chips gathered in one column, "6 patterns". (Final order of the column, reused in `count`:
 0013, 0112, 0233, 1223, 0022, 1133.)
**count** (chapter "Solution 1: count each pattern"): L0 one group row (e.g. R1: 1, 5, 9): pick one → 3 ways (cycle 1, 5, 9
 highlighted one at a time, stepping, with "×3"). L1 pick two = leave one out: show the 3 pairs {5,9},{1,9},{1,5} with the
 left-out card dimmed, "×3". Note "from a group of 3: pick 1 → 3 ways, pick 2 → 3 ways".
 L2 pattern 0013 row: "3 × 3 × 3 = 27" (0 0 together = one group → one ×3; 1 → ×3; 3 → ×3; colour each factor by group).
 L3 0112, 0233, 1223 each get "27" (each uses 3 groups; show the three coloured factor chips). L4 0022: "3 × 3 = 9".
 L5 1133: "3 × 3 = 9". L6 "4 × 27 = 108" then "+ 9 + 9". L7 big "= 126" answer reveal (strong motion beat, chime at line end),
 choice D highlighted in green.
**parity** (chapter "Solution 2: odd and even"): two columns: ODD (R1 purple 1,5,9 / R3 blue 3,7,11) and EVEN (R2 orange 2,6,10 /
 R0 green 4,8,12). L0 "sum ≡ 0 (mod 4) is even → 0, 2 or 4 odd numbers" (show three case chips: 2 odd + 2 even / 4 odd / 4 even).
 L1 case-1 chip highlighted. L2 odd pair 1 + 3 = 4 ✓; "3 × 3 = 9 pairs → remainder 0". L3 1 + 5 = 6 → remainder 2;
 "3 + 3 = 6 pairs → remainder 2" (3 pairs in R1, 3 in R3). L4 even pair 4 + 8 = 12 → remainder 0; "3 + 3 = 6 pairs".
 L5 2 + 4 = 6 → remainder 2; "3 × 3 = 9 pairs". Build a 2×2 mini table: odd pair rem 0: 9, rem 2: 6; even pair rem 0: 6, rem 2: 9.
 L6 connect rem 0 ↔ rem 0 and rem 2 ↔ rem 2 (2 + 2 = 4). L7 "9 × 6 + 6 × 9 = 54 + 54 = 108".
 L8 four odd: "1+1+1+3 = 6 ✗, 1+3+3+3 = 10 ✗ → 1 1 3 3: 3 × 3 = 9". L9 four even: "2+0+0+0 ✗, 2+2+2+0 ✗ → 2 2 0 0: 3 × 3 = 9".
 L10 "108 + 9 + 9 = 126 ✓". L11 pill "pick it when pairs are easier than four remainders".
**traps** (chapter "Common traps"): one red trap card per choice, sums written out.
 L0–L2 C 124: "12 × 11 × 10 × 9 ÷ 24 = 495 groups" (show 24 = 4 × 3 × 2 × 1 orders), "495 ÷ 4 = 123.75 ≈ 124 ✗",
 then "the sums don't split evenly" (126 ≠ 123.75). L3 A 108: "4 × 27 = 108, forgot 9 + 9". L4 B 117: "126 − 9 = 117, missed
 one nine-way pattern". L5 E 135: "126 + 9 = 135, a nine-way pattern counted twice". (Choice D was shown in green before.)
**variant** (chapter "Your turn: one to eight"): L0 cards 1–8; L1 question with KaTeX "\{1,2,\ldots,8\}", groups board with
 two cards per row: R0 4, 8 / R1 1, 5 / R2 2, 6 / R3 3, 7 (show these rows: the line says each group has only two).
**try2**: PauseCard `<Countdown seconds={5}>`, variant question visible.
**variant-answer** (chapter "Variant: the answer"): L0 same six pattern chips; "group of 2: pick 1 → 2 ways, pick both → 1 way".
 L1 0013, 0112, 0233, 1223: "1 × 2 × 2 = 4" each (doubled group gives 1), "4 × 4 = 16". L2 0022 and 1133: "1 × 1 = 1" each.
 L3 "16 + 1 + 1 = 18" reveal (chime at line end).
**recap** (chapter "Recap"): L0 three steps card: "① sort by remainder ② list patterns that work ③ count each pattern".
 L1 "list by number of zeros: 2, 1, 0" small. L2 SignOff "See you at the next one!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 124?" (96 px, "124" in red #ef4343). Figure: the 12 number cards in the four
coloured remainder rows (R0–R3 as above), with four cards (1, 2, 5, 8) lifted/outlined and a small "sum ÷ 4 ?" tag. No 126,
no captions, no choice row.
