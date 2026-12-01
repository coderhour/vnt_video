# Builder brief: 2026-11-30-five-apart-gcd

Question `amc_practice_amc10_number_theory_template:c2-071` (AMC 10, level 5). a1 = 1, a2 = 7, a(n+2) = a(n+1) + a(n).
Count n in 1..50 with gcd(a_n, a_{n+5}) > 1. Answer **10 (C)**, bank correct_index 2: verified (`verify.py`, brute force + every identity used).
Variant: a1 = 1, a2 = 3, same rule, count n in 1..30 with gcd(a_n, a_{n+4}) > 1. Answer **8** (n = 2, 6, ..., 30).
59 narration lines. Hook pattern: "which is bigger / guess first" (as assigned). Sign-off: "Now go try the variant again without me!"
Title: "1, 7, 8, 15…: When Do Terms Share a Factor? | AMC 10 GCD". **Thumb hook: "Never or Sometimes?"**
(Runner-up: "Five Steps Apart, Any Common Factor? | AMC 10 GCD Sequence" / "Guess First!"; picked the first because the
problem's own numbers lead and "Never or Sometimes?" shares no word with the title.)
meta.json description has a literal `CHAPTERS` line: replace with tts.py's chapter lines.

## Core visual: the term chain
A horizontal row of rounded tiles, one per term, index label (small, 40 px grey "a₁", "a₂"...) above, value (≥ 56 px) inside.
Values a1..a10: 1, 7, 8, 15, 23, 38, 61, 99, 160, 259 (a11 = 419, a12 = 678 if needed).
Layout for 10 tiles on 1920 wide: tile width 150, x-centres 180 + 170·k (k = 0..9 → 180 … 1710), y-centre ≈ 330.
"Five steps apart" = an arc drawn ABOVE the row from tile n to tile n+5 (secondary #7b61ff), with a small gcd badge on the arc apex.
Keep everything above y ≈ 860 (captions).

## Scenes
- **intro** (figure from frame 0): the chain 1, 7, 8, 15, 23, 38, 61, … with ONE arc from tile 1 (1) to tile 6 (38) and a "?" on it.
  Line 2: three big chips "Never / Sometimes / Always" (neutral colour, none highlighted: no answer).
- **question**: full question card (KaTeX): a₁ = 1, a₂ = 7, a_{n+2} = a_{n+1} + a_n; "For how many n with 1 ≤ n ≤ 50 is gcd(aₙ, aₙ₊₅) > 1?"
  Choice row A 0, B 5, C 10, D 12, E 25 on line 5. Full card up by ~8 s.
- **asked**: line 1 build the chain tile by tile 1, 7, 8, 15, 23 (show 1+7 = 8, 7+8 = 15 as tiny sums under the tiles).
  Line 2: arc from tile n to tile n+5 (use n = 1 → 6). Line 3: highlight "1 ≤ n ≤ 50" and "gcd > 1" (Mark sweep) on a compact restated goal.
- **try1**: pause card, question still visible, `<Countdown seconds={5}>`.
- **sol1-test**: table with 5 rows: n | aₙ | aₙ₊₅ | shared factor:
  (1: 1, 38, none) (2: 7, 61, none) (3: 8, 99, none) — all three rows appear on line 2;
  line 3: row (4: 15, 160, **5**) in green, with "15 = 3·5", "160 = 32·5" small under the numbers;
  line 4: row (5: 23, 259, none) and a pill "sometimes… but WHEN?". (Don't show any "=10" anywhere.)
- **sol1-unfold**: chain of 6 tiles with letters: a, b, a + b, a + 2b, 2a + 3b, **3a + 5b** (KaTeX, ≥ 48 px).
  Line 1: first two tiles labelled "a = aₙ", "b = aₙ₊₁". Line 2: tiles 3–5 appear one by one, each with a little "+" arrow from the two before.
  Line 3: tile 6 "3a + 5b" pops, and an arc from tile "a" to tile "3a + 5b" (five steps). Keep the result as a sticky row
  "aₙ₊₅ = 3aₙ + 5aₙ₊₁" in a corner for the next scenes.
- **sol1-neighbours**: two adjacent tiles with a shared factor "d" circled on both (generic, e.g. x and y).
  Line 1: show "d divides x and y ⇒ d divides y − x". Line 2: y − x = the term just before (arrow sliding one tile left).
  Line 3: the arrow hops left along the real chain … 23, 15, 8, 7, 1 ending at the pair (1, 7) with "share nothing" check → stamp "Neighbours share NO factor".
- **sol1-five**: equation rows on a right panel (one idea per row):
  line 1: "p divides a" and "p divides 3a + 5b"; line 2: "p divides 3a ⇒ p divides 5b"; line 3: "p doesn't divide b (neighbours)" ⇒ **p = 5** (green);
  line 4: "5 | a ⇒ 5 | 3a + 5b" ; line 5: summary card "pair shares a factor ⇔ aₙ is a multiple of 5" (both directions shown by ⇔).
- **sol1-list**: a 2 × 10 grid of remainder cells (spots 1–20), header "remainder ÷ 5".
  Line 2: small rule demo: 3 + 0 = 3, 3 + 3 = 6 → 6 − 5 = 1 (the "take away five" step).
  Line 3: row 1 fills: 1, 2, 3, 0, 3, 3, 1, 4, 0, 4. Line 4: row 2 fills: 4, 3, 2, 0, 2, 2, 4, 1, 0, 1.
  Line 5: two ghost cells "1, 2" after spot 20 with a loop arrow back to spots 1–2 ("repeats every 20").
  Line 6: zeros at spots 4, 9, 14, 19 turn green (spot numbers shown under the cells).
- **sol1-count**: a 5 × 10 board of spots 1–50 (rows 1–10, 11–20, …, 41–50). Colour the rows in pairs = rounds of 20 (rows 1–2, rows 3–4, row 5 half-width = "10 more").
  Line 1: bracket the rounds. Line 2: light 4, 9, 14, 19 and 24, 29, 34, 39 (four per round), then 44 and 49 lit separately.
  Line 3: "4 + 4 + 2 =" row. Line 4: Answer reveal "10" + choice C highlighted, chime at END of line.
- **sol2**: reuse the sticky "aₙ₊₅ = 3aₙ + 5aₙ₊₁". Line 2: "5aₙ₊₁" fades grey with label "multiple of 5", so aₙ₊₅ "same remainder as" 3aₙ.
  Line 3: two mini rows: "5 | a ⇒ 5 | 3a" and "5 ∤ a ⇒ 5 ∤ 3a". Line 4: a hop arrow of length 5 on the spot strip.
  Line 5: on a single strip 1–50 (or the 5 × 10 board: column 4 and column 9 light), start at spot 4 (15) and hop +5: 9, 14, …, 49.
  Line 6: "4, 9, 14, …, 49 → 10 spots". Line 7: pill "Pick it when the rule shows the repeat".
- **traps**: one red trap card per choice:
  - A 0: "far apart = neighbours?" ✗; line 2 shows gcd(15, 160) = 5.
  - D 12: "four-step rule: aₙ₊₄ = 2aₙ + 3aₙ₊₁ → gcd(aₙ, 3)" → "multiples of 3 among a₁…a₅₀: 12 (spots 4, 8, …, 48)" ✗ "wrong distance".
  - B 5: "zeros every 10 steps: 4, 14, 24, 34, 44 → 5" ✗.
  - E 25: "50 ÷ 2 = 25, no reason" ✗.
  C card stays green / grey-check.
- **variant**: card: a₁ = 1, a₂ = 3, a_{n+2} = a_{n+1} + a_n; "For how many n with 1 ≤ n ≤ 30 is gcd(aₙ, aₙ₊₄) > 1?"
- **try2**: pause card `<Countdown seconds={5}>` with the variant card visible.
- **variant-answer**: line 1 tile chain a, b, a + b, a + 2b, **2a + 3b**. Line 2: "neighbours share nothing ⇒ p = 3".
  Line 3: chain 1, 3, 4, 7, 11, 18 with 3 (spot 2) and 18 (spot 6) green. Line 4: "2a + 3b: same remainder as 2a ⇒ every 4 steps".
  Line 5: strip 1–30 lighting 2, 6, 10, 14, 18, 22, 26, 30 then Answer "8" (chime at end of line).
- **recap**: key-idea card "Far term = two neighbours · neighbours share nothing", then `<SignOff text="Now go try the variant again without me!" />` on the last line.

## Thumb (1280×720, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Never or Sometimes?"**. Figure: the term chain 1, 7, 8, 15, 23, 38, 61 (big tiles) with
one purple arc from 1 to 38 carrying "gcd?" — do NOT show 160, the 5, a count, or a choice row.

## Chapters (all ≥ 10 s expected)
The question · Solution 1: unfold the rule · Solution 2: every five steps · Common traps · Your turn: four steps apart ·
Four steps apart: the answer · Recap.
