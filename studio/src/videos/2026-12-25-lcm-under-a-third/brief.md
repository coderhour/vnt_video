# Builder brief: 2026-12-25-lcm-under-a-third

Question `amc_practice_amc10_number_theory_template:c1-174` (AMC 10, level 4): For how many positive integers \(n \le 100\) is \(\operatorname{lcm}(n, n + 12) < \dfrac{n(n + 12)}{3}\)?
Answer **33 = choice C** (A 25, B 32, C 33, D 41, E 50). Variant (n + 18 in place of n + 12) = **22**. `verify.py` asserts every number below.
Core trick: lcm = product / gcd, and gcd(n, n+12) = gcd(n, 12) must be > 3; count remainders mod 12.
Hook: "which is bigger / guess first" (LCM of 7, 19 vs 8, 20; settled in `sol1-link` L5–L6). Sign-off: `<SignOff text="You have got this!" />` on the last recap line.

Title: "n and n+12: When Is the LCM Small? | AMC 10 Number Theory" (57). Thumb hook: **"Which Pair Wins?"**
Pairs considered: this one; "LCM Under a Third of the Product? | AMC 10 LCM" + "How Many n?"; "7, 19 or 8, 20: Bigger LCM? | AMC 10 Number Theory" + "Guess First";
"12 Apart: How Many Small LCMs? | AMC 10 GCD LCM" + "Try All 100?"; "The 12-Apart Trick for LCMs | AMC 10 Number Theory" + "Mind the Gap".
The winner beats "7, 19 or 8, 20" because its title states the real problem, while the thumb adds the guessable puzzle.

## Global rules
- Colours: the shared factor / GCD green `#0cc281`, the gap 12 (or 18) purple `#7b61ff`, fails and traps red `#ef4343`.
- All fractions `\dfrac`, digits ≥ 48 px (the 100-number grid may go down to 36 px), stage above y ≈ 860. One idea per row.
- **Never before the line:** no 133 or 40 before `sol1-link` (40 in L3, 133 in L5). No "gcd > 3" before `sol1-test` L2. No passing n marked, except 12 in `asked`, before `sol1-count` L2.
  No 32 before `sol1-count` L5, no 33 or green C before L7 (the neutral choice row in `question` / `try1` is fine). No running counter in either count. Variant: no 22, no 6 / 9 / 18 divisor list before `variant-sol`.
- On screen write `lcm` and `gcd` as in the question; `sol1-link` L3 and L4 tie the spoken "LCM" and "GCD" to their full names.
- `caption_digits` is on, `captions` overrides some lines: the key is the exact line text, so update the key if a line is reworded.

## Scenes
**intro** (frame 0): two equal-size cards, "or" between: "7, 19" left, "8, 20" right, "lcm = ?" under each. L1 pulses each card on its numbers. L2 a "?" on both, no hint.

**question**: the full prompt card from the first frame, exactly as above.
L1 highlights `n ≤ 100`, L2 the whole inequality (lcm side on "least common multiple", the fraction on "a third of their product"), L3 "For how many". L4 choice row 25, 32, 33, 41, 50, each chip pulsing as read, none kept. L5 name line.

**asked**: L1 `n = 12`, pair tiles 12 and 24, `lcm(12, 24) = 24`. L2 `12 × 24 = 288`, then `288 ÷ 3 = 96`. L3 `24 < 96 ✓`, "n = 12 counts", goal pill "How many n ≤ 100?".

**try1**: calm pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-link** (factor tiles; keep all rows):
- L1 `8 = 4 × 2`, `20 = 4 × 5`; both 4 tiles green, 2 and 5 grey.
- L2 tiles travel into `8 × 20 = 4 × 2 × 4 × 5 = 160`; both 4s pulse, tag "4 used twice".
- L3 one 4 fades out: `lcm = 4 × 2 × 5 = 40`, with `160 ÷ 4 = 40` under it. Label "lcm = least common multiple". Small note "2 and 5 share nothing more".
- L4 the 4 gets the label "gcd = greatest common divisor"; boxed rule `\operatorname{lcm}(a,b) = \dfrac{a \times b}{\gcd(a,b)}` (keep as a chip until the traps).
- L5 `gcd(7, 19) = 1`, `lcm = 7 × 19 = 133`. L6 the intro cards return with 133 and 40; the 7, 19 card gets the win beat.

**sol1-test**: L1 `\dfrac{n(n+12)}{\gcd} < \dfrac{n(n+12)}{3}` (replace the lcm side of the question using the rule chip). L2 equal tops marked, the two bottoms circled, then boxed `gcd(n, n + 12) > 3`.

**sol1-gap** (number line, only 0, n and n + 12 labelled, not to scale for n):
- L1 marks at n and n + 12; equal green jumps of size d from 0 land on both. Draw n = 2 jumps and the gap = 3 jumps, so jumps really land on both marks; label jumps "d", no numbers.
- L2 bracket between the marks, purple "gap = 12"; the jumps inside it pulse, "d divides 12".
- L3 same picture reversed: jumps fill n, then the gap, and land on n + 12.
- L4 `gcd(n, n + 12) = gcd(n, 12)` boxed.
- L5 chips 1 2 3 4 6 12; then 1 2 3 go grey with "not > 3", and 4 6 12 stay green.

**sol1-count** (grid, 12 columns: row r holds 12r + 1 … 12r + 12; 8 full rows end at 96, the last row is 97 98 99 100):
- L1 only the first row 1–12, header "gcd with 12", blank slots under each number.
- L2 slots fill on the words: 4 → 4, 6 → 6, 8 → 4, 12 → 12, those columns green.
- L3 the rest fill: 1→1, 2→2, 3→3, 5→1, 7→1, 9→3, 10→2, 11→1, red-grey.
- L4 a "+12" purple arrow from row 1 to row 2; green columns 4, 6, 8, 12 run down as rows 2–8 appear.
- L5 bracket "8 rows", `8 × 12 = 96`, `8 × 4 = 32`.
- L6 row 9 appears: 97, 98, 99 fail, 100 sits in the 4 column: `100 = 96 + 4 ✓`, `gcd(100, 12) = 4`.
- L7 `32 + 1 = 33`, choice C green, Answer chime at line END. The one strong motion beat.

**sol2** (two-circle Venn, left "multiples of 4", right "multiples of 6"):
- L1 chips gcd 4, 6, 12 become "4 divides n or 6 divides n" (12 points to both). L2 `4 | 12 ✓`, `6 | 12 ✓`, "so gcd(n, 12) ≥ 4".
- L3 `100 ÷ 4 = 25` and `6 × 16 = 96` over the circles (whole-circle totals, placed OUTSIDE the circles).
- L4 the overlap fills with 12 24 36 48 60 72 84 96, "8 counted twice".
- L5 `25 + 16 − 8 = 33 ✓`. L6 tip card "rows → see the pattern" / "two lists → fast".

**traps**: one red card per line.
- L1 A `25`: "only multiples of 4"; `gcd(6, 18) = 6 > 3 ✓`, "6 is missing".
- L2 B `8 × 4 = 32`, "100 is missing". L3 D `25 + 16 = 41`, the 8 multiples of 12 flash twice.
- L4 E `gcd ≥ 3 → 50`, "3 let in" (every number whose gcd with 12 is 3, 4, 6 or 12).
- L5 `lcm(3, 15) = 15`, `45 ÷ 3 = 15`, `15 < 15 ✗`.
- L6 `100 ÷ 3 → 33 multiples of 3` with a "just luck" stamp; `3 ✗`, `4 ✓` with `lcm(4, 16) = 16 < 64/3` small.

**variant**: card "For how many positive integers \(n \le 100\) is \(\operatorname{lcm}(n, n + 18) < \dfrac{n(n + 18)}{3}\)?" with 18 purple. No choices. **try2**: pause card, variant visible, `<Countdown seconds={5}>`.

**variant-sol**: L1 "gap = 18", chips 1 2 3 6 9 18, then 1 2 3 grey. L2 `6 × 16 = 96 → 16`, `9 × 11 = 99 → 11`.
L3 overlap 18 36 54 72 90 → 5, small note "18 = the first number on both lists". L4 `16 + 11 − 5 = 22`, Answer chime at line END.

**recap**: L1 the rule `lcm = product ÷ gcd` and "gcd divides the gap" as two cards. L2 "lcm(n, n + 12)" shrinks into chips 4 6 12. L3 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook at 96 px: "Which Pair Wins?" ("Wins?" in red). Figure below, big: two cards "7, 19" (purple border) and "8, 20" (green border), "VS" between, small "lcm = ?" on each. No 40, 133 or 33 anywhere, no shared 4 marked.

## Packaging
`meta.json` is written, `"mp4": "pending"`; replace the line `CHAPTERS` in the description with the chapter lines from `tts.py`.
