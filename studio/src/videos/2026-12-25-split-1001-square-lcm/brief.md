# Builder brief: 2026-12-25-split-1001-square-lcm

Question `amc_practice_amc10_number_theory_template:c4-063`: Positive integers a and b satisfy a + b = 1001, and lcm(a, b) is a perfect square. What is the largest possible value of gcd(a, b)?
Choices: (A) 1 (B) 7 (C) 11 (D) 13 (E) 77. Answer **D, 13** (169 + 832). Variant: a + b = 255 → **15** (75 + 180). `verify.py` asserts every number below.
Core trick: a = gx, b = gy with x, y coprime; g(x + y) = 1001 and gxy is a square, so every prime of g needs a partner inside x or y; test g from the largest divisor down.
Hook pattern: real-world setup (a storyteller splits 1001 nights into two parts). Sign-off "Keep that pencil moving!".
Nearest existing video (not a duplicate): `2026-11-19-lcm-gcf-squared` (sum 120, LCM = GCF²: solved by xy = g, no prime partners).

## Title + thumb hook pairs
1. **"Split 1001: How Big Can the GCD Be? | AMC 10 Number Theory" + "The Square Clue"** (chosen)
2. "1001 Nights, Two Parts, One Square | AMC 10 GCD Problem" + "How Much Shared?"
3. "7, 11, 13 or 77? A GCD Puzzle | AMC 10 Number Theory" + "Split 1001"
4. "The Missing Partner Trap in 1001 | AMC 10 Number Theory" + "Pair Them Up"
5. "Can You Split 1001 This Way? | AMC 10 GCD and LCM" + "Square Needed"
Pair 1 beats the runner-up (2): it asks the real question with the search word GCD inside the first 35 characters, and the thumb adds the second condition instead of repeating it.

## Visual language
- Primes: 7 green `#0cc281`, 11 orange `#f59e0b`, 13 purple `#7b61ff`; x and y parts light grey-blue bars with a dark outline. Good = `#21c45d`, bad = `#ef4343`.
- **Partner board** (s1-partner to s1-13, variant-sol), left x 160–1040. Top row (y 220–320): g's prime chips, 96 px. Under each chip (y 340–440) a dashed empty slot "partner?".
  Below (y 520–620) the **room bar**: x + y unit cells in a row, starting at x = 160, tag `x + y = …` under it at y 650.
  A partner is tested by laying a tile of that many cells above the bar (y 470–515), left edges aligned, same cell width, so "no room" is literally visible.
- Cell width 60 px for sums 1 to 17: 7 cells = 420 px, 11 = 660, 13 = 780, 15 = 900, 17 = 1020. For the sum 77 the cell is 10 px (bar 770 px): fade to a fresh bar with the tag "new scale", don't morph the old one.
- **Divisor ladder**, right panel x 1160–1500: 1001, 143, 91, 77, 13, 11, 7, 1 top to bottom from y 200, 70 px apart (52 px digits, last baseline y ≈ 740). Failed ones get a red strike, kept readable. The equation for the current test is at x 1520–1860.
- Everything stays above y ≈ 860; maths ≥ 48 px. On screen write `gcd` / `lcm` for the spoken "G C D" / "L C M".

## Scenes
**intro** (L0–L1): from frame 0 a night-sky bar (x 260–1660, y 380–500) labelled `1001 nights`. L0 a cut slides in and splits it into **a** (560 px, 400/1001) and **b** (840 px); label them only a and b, no numbers. L1 tags `lcm(a, b) = ▢²`, then `gcd(a, b) = ?`.

**question** (L0–L4): full question card from L0: "Positive integers a and b satisfy a + b = 1001, and lcm(a, b) is a perfect square. What is the largest possible value of gcd(a, b)?" Mark `a + b = 1001` (L0), "perfect square" (L1), "largest possible value of gcd(a, b)" (L2). L3 the five choices, all one colour. L4 nothing new.

**asked** (L0–L1): L0 two labels: `gcd` "biggest number that goes into both", `lcm` "smallest number both go into". L1 a 6 × 6 dot square with `36 = 6 × 6`. Goal tag "largest gcd" stays.

**try1** (pause, hold 5): question card and choices visible, `<Countdown seconds={5}>`.

**s1-pull** (L0–L3): L0 the a and b bars each split off a common `g`: `a = g·x`, `b = g·y`. L1 tag "x and y share only 1". L2 `g·x + g·y = 1001`, then `g(x + y) = 1001`. L3 `1001 = 7 × 11 × 13` in prime colours.

**s1-lcm** (L0–L1): L0 three blocks g, x, y: the two g blocks of a and b merge into one, then x and y slide in beside it. L1 `lcm = g·x·y = ▢²`.

**s1-partner** (L0–L2): L0 `36 = 2 × 2 × 3 × 3`, arcs join 2–2 and 3–3. L1 `1001 = 7 × 11 × 13`, each chip alone, tag "one of each → g has no repeats". L2 a generic g with chips p and q over dashed slots; arrows from the slots point to the blocks x and y. Don't use real primes in L2 (it would suggest one particular g).

**s1-big** (L0–L5): L0 the divisor ladder drops in, highlight at the top. L1 `1001 × 1`, `x + y = 1`, one single cell, tag "x ≥ 1, y ≥ 1 → at least 2"; strike 1001.
L2 chips 11 and 13, `143 × 7`, 7-cell bar. L3 the 11-cell tile lands above it and sticks out by 4 cells (red overhang); strike 143. L4 chips 7 and 13, `91 × 11`, 11-cell bar. L5 the 13-cell tile sticks out by 2 cells; strike 91.

**s1-77** (L0–L2): L0 chips 7 and 11, `77 × 13`, 13-cell bar. L1 the 11 tile fits (780 − 660 = 120 px left), the bar splits into `x = 11`, `y = 2`; the 11 slot fills. L2 the 7 slot stays empty and flashes red; `11 = 11`, `2 = 2`, "no 7"; strike 77.

**s1-13** (L0–L6): L0 one chip 13, `13 × 77`, new-scale 77-cell bar (770 px). L1 the bar splits into 13 cells (130 px) and 64 cells (640 px); `x = 13` fills the slot, `y = 64`. L2 the 64 cells fold into an 8 × 8 square (40 px cells, 320 px; x 420–740, y 480–800); `13 × 13 × 8 × 8`, arcs join 13–13 and 8–8.
L3 `a = 13 × 13 = 169`. L4 `b = 13 × 64 = 832`, `169 + 832 = 1001` ✓. L5 `lcm = 13 × 13 × 64 = 104 × 104` ✓. L6 `Answer` `gcd = 13`, choice D turns green, chime at the END of the line.

**s2** (L0–L7): L0 g's chips with slots and arrows into one block `x·y`. L1 `x·y is a multiple of g`, then `x·y ≥ g`. L2 `g = 77`, `x + y = 13`, list grows: 1×12=12, 2×11=22, 3×10=30, 4×9=36, 5×8=40, 6×7=42; ring the last. L3 `42 < 77`, red.
L4 two arrows: `g ↑` with "needed product ↑", `x + y ↓` with "biggest product ↓". L5 table: g = 91: sum 11, biggest 30; g = 143: sum 7, biggest 12; g = 1001: sum 1, none; all struck together. L6 `g = 13`, `x = 25`, `y = 52`: `13 × 25 × 52 = 130 × 130`, `325 + 676 = 1001` ✓. L7 tag "many big divisors → size check".

**traps** (L0–L4), one red card each:
- L0 E 77: `x = 4 = 2²`, `y = 9 = 3²`, `308 + 693 = 1001`. L1 `lcm = 77 × 36 = 7 × 11 × 6 × 6`, 6–6 joined, 7 and 11 alone in red.
- L2 B 7 and C 11: `7 < 13`, `11 < 13`, tag "smaller than one that works". Don't claim 7 or 11 themselves can work (in fact no pair has gcd 7, 11 or 1).
- L3 A 1: "wrong idea: a and b share nothing", beside `169` and `832` with their shared 13 ringed. L4 `143 + 858 = 1001`, `gcd = 143`, `lcm = 858`, "not a square".

**variant** (L0–L1): card "Positive integers a and b satisfy a + b = 255, and lcm(a, b) is a perfect square. What is the largest possible value of gcd(a, b)?" No factorization.
**try2** (pause, hold 5): card visible, `<Countdown seconds={5}>`.

**variant-sol** (L0–L5): chips 3 green, 5 orange, 17 purple. L0 `255 = 3 × 5 × 17`. L1 ladder (moved to x 1260–1500 here, because the 17-cell tile and bar reach x = 1180) 255, 85, 51, 17 with sums 1, 3, 5, 15; a 17-cell tile (1020 px) over the 15-cell bar (900 px) sticks out by 2; strike all four. L2 `15 × 17`, 17-cell bar, chips 3 and 5 with empty slots.
L3 the bar splits into 5 and 12, `12 = 3 × 4`; both slots fill. L4 `15 × 5 × 12 = 900 = 30 × 30`, small `a = 75, b = 180`. L5 `Answer` `gcd = 15`, chime at the END of the line.

**recap** (L0–L2): L0 `a = g·x`, `b = g·y`, `lcm = g·x·y`. L1 a chip and its partner joined by an arc, beside the ladder with an arrow from the top down. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Global rules
- Before s1-13 L6, 13 appears only as a prime, a sum or a choice: never "gcd = 13", never tint D. The parts 13 and 64, and 169 / 832, never appear before s1-13 L1 / L3.
- `1001 = 7 × 11 × 13` never appears before s1-pull L3; the word "partner" and the slots never before s1-partner L2.
- In the intro the split bar carries no numbers. `255 = 3 × 5 × 17` and 15 never appear before variant-sol.
- Chip = prime of g; bar cells = the sum x + y. Keep them apart: when g = 77 the sum is 13, and when g = 13 the sum is 77, so always tag the bar `x + y`.
- Captions stay at 2 lines.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice", hook **"The Square Clue"** at 96 px, last word in red. Figure: the 1001 bar cut into a and b (400 : 601, no numbers on the parts), `1001` over it, and `lcm = ▢²` under it. No factorization, no 13, no choice row.
