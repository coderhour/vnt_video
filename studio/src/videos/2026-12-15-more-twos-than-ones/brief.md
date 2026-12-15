# Builder brief: 2026-12-15-more-twos-than-ones

Question `amc_practice_amc10_mock_test_template:c2-040` (AMC 10, level 5): how many n, 1 ≤ n ≤ 2186, have more
digits 2 than digits 1 in base 3? Choices 887, 897, 967, 1093, 1094. **Answer 897 (choice B)**, bank correct_index 1 is right.
`verify.py` brute-forces it and checks every number spoken below. 59 lines. Hook pattern: **real-world setup** (a 7-dial
bike lock, each dial 0/1/2 = a 7-digit base-3 code). Sign-off "Keep that pencil moving!".
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: no mp4 yet, vnt export only).

Title: "More 2s Than 1s in Base 3: How Many? | AMC 10 Counting" (54 chars). Thumb hook: **"Half of 2186?"** (red).
Pairs considered: (1) "Seven Dials, More 2s Than 1s? | AMC 10 Base 3 Counting" / "Ties Matter!" (gives the method away);
(2) "More 2s Than 1s in Base 3: How Many? | AMC 10 Counting" / "Half of 2186?" (chosen);
(3) "Is It Half of 2186? | AMC 10 Base 3 Counting" / "More 2s or 1s?" (title hook is vague out of context);
(4) "The Mirror Trick for Base 3 Digits | AMC 10 Counting" / "2s vs 1s?" (names the method, not the puzzle);
(5) "A 7-Dial Lock and Base 3 Digits | AMC 10 Counting" / "More 2s?" (lock is invisible in search).
(2) beat (1): the title says the exact puzzle in search words, and the thumb names the real trap (choice D) with no shared word.
Query test: "AMC 10 base 3 digits problem", "more 2s than 1s base 3", "count digits base 3 symmetry": base 3 / 2s / 1s / AMC 10
in the title; symmetry in description line 4.

## Global rules
- **Dials = digit tiles.** Show every code as a row of 7 rounded dial tiles (lock style). Digit colours everywhere:
  **2 = green `#0cc281`**, **1 = purple `#7b61ff`**, **0 = light grey** (neutral). Same colours in captions-free labels.
- Never show 897 / choice B highlighted before sol1-more line 8 ("The answer is … eight hundred ninety-seven!").
  The running sum on sol1-more line 7 shows "127 + 399 + 336 + 35 =" with the result hidden (a "?" slot) until line 8.
- Never show 96 before variant-answer line 5; 192 only from line 4.
- Never show 1794 / "÷ 2" result in sol2 before sol2-ties line 7 / 8.
- Trap numbers (887, 967, 1093, 1094) appear only on the choice row (question scene) and in traps, red.
- Keep the stage above y ≈ 860. Math ≥ 48 px.

## Scenes

### intro (chapter "The question"), 2 lines, figure from frame 0
- Frame 0: a bike-lock body with 7 dial tiles, rolling to a code, e.g. **2 0 1 2 2 0 1** (three 2s, two 1s), coloured.
- L1: dials tick through 0 → 1 → 2 (seeded, deterministic), settle on that code. L2: the 2s glow green, the 1s purple,
  a "2s > 1s ?" tag. Big "How many codes?" headline.

### question, 5 lines
- Question card: "How many integers n with 1 ≤ n ≤ 2186 have more digits 2 than digits 1 when written in base 3?" (KaTeX)
  plus the choice row A 887 · B 897 · C 967 · D 1093 · E 1094 (neutral colour, none highlighted). Lock shrinks to a corner.
- L4/L5: highlight choices A–C then D–E as they're read.

### asked, 5 lines
- L1: place-value header over 7 slots: 729 · 243 · 81 · 27 · 9 · 3 · 1 (drawn right to left as "1, 3, 9, 27…" is said);
  chip "digits: 0, 1, 2".
- L2: 17 = 9 + 2 × 3 + 2 → tiles **1 2 2** under the 9 / 3 / 1 places; green ✓ "two 2s, one 1".
- L3: "3⁷ = 2187" and "2186 = 2222222₃" (seven green tiles).
- L4: 17 becomes **0 0 0 0 1 2 2** (four grey 0 tiles slide in on the left); note "0s don't count".
- L5: the 7 tiles morph into the lock dials from the intro. Goal pill: "count codes with more 2s than 1s".
  (n = 0 = 0000000 is not in the range but is a tie, so counting all 2187 codes is safe; sol2-mirror L5 says this.)

### try1 (pause, hold 5): `<Countdown seconds={5}>`, question card + choices visible.

### sol1-few (chapter "Solution 1: place the ones first"), 6 lines
- A case table on the right, one row per number of 1s: `# of 1s | ways to place 1s | ways for the rest | codes`. Fill row by row.
- L2: 7 dials, each showing "0/2"; "2⁷ = 128".
- L3: the all-0 code drawn and crossed out (grey, "no 2s") → row 0: **127**.
- L4: one purple 1 slides through its 7 spots (ghosts + ×7 counter, step dial to dial, never tween between dials); other 6 dials "0/2", "need ≥ two 2s".
- L5: "64 − 1 − 6 = 57": show the all-0 six-dial code and the 6 codes with a single 2 (small, crossed out).
- L6: row 1: 7 × 57 = **399**.

### sol1-more, 8 lines
- L1: two 1s: "7 × 6 ÷ 2 = 21".
- L2: 5 remaining dials; three bars: "three 2s: 10", "four 2s: 5", "five 2s: 1" (the builder may show 10 = 5 × 4 ÷ 2 small, as which two stay 0).
- L3: "10 + 5 + 1 = 16", row 2: 21 × 16 = **336**.
- L4: three 1s: "7 × 6 × 5 ÷ 6 = 35". L5: 4 remaining dials all green 2 → row 3: **35**.
- L6: row "4+ ones": 3 dials left, can't beat four 1s → **0** (grey).
- L7: sum row "127 + 399 + 336 + 35 = ?" (result hidden). L8: **897** revealed, choice B lights green, chime at line end.

### sol2-mirror (chapter "Solution 2: the mirror swap"), 6 lines
- L1–L2: code **1 2 2** (with leading zeros: 0000122) → arrows swap 1↔2 → **2 1 1** (0000211). Colours swap with the digits.
- L3: swap back (arrow loop), "pairs".
- L4: three bins: "more 2s" (green) ⇄ "more 1s" (purple) joined by a mirror line with pairing arrows; "ties" (grey) bin
  off to the side with no arrows.
- L5: "2187 codes" over all three bins; 0000000 dropped into the ties bin.
- L6: formula strip: "answer = (2187 − ties) ÷ 2".

### sol2-ties, 9 lines
- Ties table: k (each) | count. L1: k = 0: 0000000 → **1**. L2: k = 1: 7 × 6 = **42**.
- L3–L4: k = 2: 21 ways for the 1s × 10 for the 2s (2 of the 5 left) = **210**.
- L5: k = 3: 35 × 4 = **140** (one dial left is 0).
- L6: "1 + 42 + 210 + 140 = 393". L7: "2187 − 393 = 1794". L8: "1794 ÷ 2 = 897", "Same answer!" check (chime at end).
- L9: tip card "Pick it when a swap flips the question and the ties are easy to count."

### traps (chapter "Common traps"), 6 lines, red trap cards with the sum on each
- L1: card D: "2186 ÷ 2 = 1093 ✗ (ties left in)". L2: the ties bin flashes: no partner.
- L3: card E: "2187 ÷ 2 = 1093.5 → 1094 ✗".
- L4: card C: "(2187 − 1 − 42 − 210) ÷ 2 = 1934 ÷ 2 = 967 ✗", the 140 tie row struck out as "missed".
- L5: "967 − 897 = 70 = 140 ÷ 2".
- L6: card A: "887 = 897 − 10 ✗ (no single slip)".

### variant (chapter "Your turn: five dials"), 2 lines
- L1: card "How many n, 1 ≤ n ≤ 242, have more 2s than 1s in base 3?" + a 5-dial lock. L2: "242 = 22222₃".

### try2 (pause, hold 5): `<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Five dials: the answer"), 5 lines
- L1: "3⁵ = 243 codes". L2: ties k = 0: **1**, k = 1: 5 × 4 = **20**. L3: k = 2: 10 × 3 = **30**.
- L4: "1 + 20 + 30 = 51", "243 − 51 = 192". L5: "192 ÷ 2 = **96**" with chime at line end.
- (Optional small check badge after L5: the direct way 31 + 55 + 10 = 96; not spoken, so keep it off or only as a ✓ without numbers.
  Default: leave it out.)

### recap (chapter "Recap"), 3 lines
- L1: the mirror picture (more 2s ⇄ more 1s) with "same size". L2: "count ties → remove → ÷ 2" as three steps.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
- Chip "AMC 10 Practice". Hook **"Half of 2186?"** at 96 px, red (`#ef4343`) — it's trap D, not the answer.
- Figure: big 7-dial lock showing **2 0 1 2 2 0 1** (2s green, 1s purple, 0s grey) with a small "2s > 1s ?" tag.
  No 897, no choice row, no captions.

## Spoken-number checks (all in verify.py)
128, 127, 64 − 1 − 6 = 57, 7 × 57 = 399, 21, 10 + 5 + 1 = 16, 21 × 16 = 336, 35, 127 + 399 + 336 + 35 = 897;
ties 1 + 42 + 210 + 140 = 393, 2187 − 393 = 1794, ÷ 2 = 897; traps 1093, 1094, 967 (= (2187 − 253) ÷ 2), 70, 887;
variant 243, 1 + 20 + 30 = 51, 192, 96.
