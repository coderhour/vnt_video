# Build brief: 2026-12-14-six-or-ten-sieve

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-887` (difficulty 5, concept number_theory).
Answer **199** (choice B, index 1). Variant (positive whole numbers < 300, multiples of 6 or 14, not of 21) answer **56**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-12-14-sixes-not-four-nine` (same batch: multiples of 6 not 4 or 9, locker
hook, cross-out + blocks-of-36 routes) and `2026-11-12-three-set-inclusion-exclusion` (example "exactly one of 6, 10, 15").
This video uses a **two-circle Venn** and **two piles**; no block/strip-of-36-or-30 pattern, no locker, no cross-out list.

Bank prompt (verbatim on the question card): "How many positive whole numbers less than \(1000\) are multiples of \(6\)
or \(10\) (or both), but not multiples of \(15\)?"
Choices (in this order, lettered A–E): 166, 199, 202, 232, 265.

Hook pattern: **guess-first** ("Petra keeps multiples of six or ten, never fifteen. Guess first: how many survive?").
No size claim, no threshold, no method named. Petra is a character only in the hook/asked lines; the card is the bank's text.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (question L2–L4; the card can appear at question L1).
- Pre-pause scenes (intro, question, asked, try1) must NOT show or say 30, 33, 232, "lcm", "both = 30" or any count.
  The intro Venn is two **unlabelled-count, equal-size** circles labelled only "× 6" and "× 10", plus a red "× 15" stamp.
- Never show 199, a ✓ on B, 133 or 66 before sol1-answer L2. "232" first appears sol1-both L3; "33" first sol1-both L1;
  "30" first sol1-ten L2.
- Never show the variant answer 56, or 63 / 7 / 42, before variant-answer. Variant and try2 cards show only the variant question.
- Venn circles are NEVER sized by their counts (166 vs 99 would hint at areas): two equal circles, overlap ~30% of width.
  Nothing else is to scale; no number line with spacing.
- Shown == said: the numbers listed per line are the full set of new numbers for that line.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, one equation per row, never chained (`166 + 99 = 265` and `265 − 33 = 232` on two rows).
- Answer reveals (sol1-answer L2, sol2-answer L2, variant-answer L5): chime at the END of the line.
- Colors: "× 6" circle primary `#0cc281`, "× 10" circle secondary `#7b61ff`, middle (multiples of 30) amber `#f5a524`,
  fifteens / kicked out / traps error red `#ef4343`, correct count success `#21c45d`.

## Shared visual: the Venn
Two equal circles r = 230, centers (760, 470) and (1080, 470). Left label "multiples of 6" (green), right "multiples of 10"
(purple), middle region fill amber at 25% once it's named. Counts appear as big numbers inside regions when spoken.
A red rubber stamp "× 15" (rounded rect, rotated −8°) is the "kicked out" symbol.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the Venn (no counts), circle labels "× 6", "× 10"; the red "× 15" stamp at top right. A "Guess first!" pill on
"Guess first". Numbers on screen: 6, 10, 15.

### question, 4 lines
Venn shrinks to the right third (scale 0.55); prompt card left from L1.
- L2: highlight "less than 1000" and "multiples of 6 or 10 (or both)". L3: highlight "not multiples of 15" in red.
- L4: choice row A 166 · B 199 · C 202 · D 232 · E 265, chips sliding in as said.

### asked, 2 lines
"What we know" panel: L1 row "1, 2, 3, … , 999". L2 two rows: green check "6 or 10 divides it → in", red stamp
"15 divides it → out". Numbers: 1, 999, 6, 10, 15.

### try1 (pause, hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, prompt + choices visible.

### sol1-six (chapter "Solution 1: a Venn diagram"), 2 lines
Venn back to full size. L1: row `6 × 166 = 996`. L2: "166" pops into the left circle (left-only region area, but count
refers to the whole circle: draw it near the circle's label). Numbers: 6, 166, 996.

### sol1-ten, 2 lines
L1: row `10 × 99 = 990`, "99" into the right circle. L2: middle lens glows amber, label "× 30" in it. Numbers: 6, 10, 30.

### sol1-both, 3 lines
L1: row `30 × 33 = 990`, "33" in the lens. L2: rows `166 + 99 = 265`; the lens flashes twice (counted twice). L3: row
`265 − 33 = 232`, a ring around both circles labelled "232". Numbers per line: L1 30, 33, 990; L2 166, 99, 265; L3 33, 232.

### sol1-fifteen, 4 lines
L1: the red "× 15" stamp slides over the Venn, question mark. L2: two mini rows "6 and 15 → × 30", "10 and 15 → × 30".
L3: the stamp lands exactly on the amber lens; lens turns red, label "33". L4: a small "15" chip tries to enter the Venn and
bounces off (it's outside both circles). Numbers: L2 6, 15, 30, 10; L3 15, 33, 30; L4 15, 6, 10.

### sol1-answer, 3 lines
L1: row `232 − 33 =` (blank). L2: "199" in success green, chip B ✓. L3: small "200 − 1" note. Numbers: 232, 33 | 199 | 200, 1.

### sol2-idea (chapter "Solution 2: two separate piles"), 2 lines
L1: the lens is cut out (fades away). L2: the two circles slide apart into two separate rounded "piles" (no overlap).

### sol2-piles, 3 lines
L1: left pile row `166 − 33 = 133`. L2: right pile row `99 − 33 = 66`. L3: red "× 15" stamp hovers over each pile, finds
nothing, fades (a "× 30 gone" tag). Numbers: L1 6, 30, 166, 33, 133; L2 10, 30, 99, 33, 66; L3 15, 30.

### sol2-answer, 3 lines
L1: `133 + 66 =` (blank). L2: "199" green. L3: tip card "Overlap = kicked out → two piles".

### traps (chapter "Common traps"), 6 lines
Trap cards, red, one per line, the A–E row at top with the trap chip lit:
L1 E 265: "166 + 99, middle counted twice". L2 A 166: "only the 6s". L3 D 232: "forgot to kick out the 15s".
L4 A 166 again: `232 − 66 = 166` ("all 66 multiples of 15"). L5: chips 15, 45 shown outside the Venn with a red ✗
"never on the list". L6 C 202: `232 − 30 = 202` ("the number 30, not 33 multiples of 30").

### variant (chapter "Your turn: a variant"), 2 lines
New card: "Positive whole numbers less than 300: multiples of 6 or 14 (or both), but not multiples of 21?" New equal-circle
Venn "× 6" / "× 14", stamp "× 21". No counts.

### try2 (pause, hold 5): countdown, variant card visible.

### variant-answer, 5 lines
L1: "49" left, "21" right. L2: lens "× 42" with "7"; a ring around both circles labelled "63" (no 49 + 21 − 7 row).
L3: rows "21 and 6 → × 42", "21 and 14 → × 42"; stamp lands on lens.
L4: `63 − 7 =` (blank). L5: "56" green.
Numbers: L1 300, 49, 6, 21, 14; L2 42, 7, 63; L3 21, 6, 14, 42, 7; L4 63, 7; L5 56.

### recap (chapter "Recap"), 3 lines
L1: card "Count each group, take the overlap away once." L2: card "Check which kicked out numbers are really on your list."
L3: `<SignOff text="Next time you count multiples, find the troublemaker number first. Have fun sieving!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook **"Who Survives?"** (96 px). Figure: the two-circle Venn, "× 6" green / "× 10" purple,
red "× 15" stamp slamming onto it. No counts, no answer, no choices.

## Title + thumb pairs (picked #1)
1. "Multiples of 6 or 10, Minus the 15s | AMC 8 Number Theory" + "Who Survives?" ← picked: has the search words
   ("multiples of 6 or 10") and its hook differs from "Multiple of 6, Not 4 or 9: How Many?" (same batch).
2. "Keep the 6s and 10s, Toss the 15s | AMC 8 Number Theory" + "How Many Left?" (runner-up: no "multiples" search word).
3. "Petra's Sieve: 6s and 10s Stay, 15s Go | AMC 8 Counting" + "Count the Keepers".
4. "6 or 10 but Never 15, Below 1000 | AMC 8 Counting" + "Who Gets Kicked Out?".
5. "Six or Ten, Never Fifteen: Count Them | AMC 8 Inclusion-Exclusion" (65 chars, too long).
