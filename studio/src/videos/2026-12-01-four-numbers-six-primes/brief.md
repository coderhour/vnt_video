# Builder brief: 2026-12-01-four-numbers-six-primes

Question `amc_practice_amc10_number_theory_template:c4-098` (AMC 10, level 5). Answer **A = 718** (110 + 182 + 195 + 231).
Variant: all four numbers odd → **2144** (273 + 561 + 595 + 715). `verify.py` asserts every number below (brute force over all
quadruples, the 30 labelings, the five "across from 13" cases, the trap sets, the odd variant, 58 lines, captions ≤ 100 chars).
Hook pattern: **which is bigger / guess first** ("under 100 or over 500?"). Sign-off: "Now go try the variant again without me!"
Title: "Every Two Share a Factor, No Three Do | AMC 10 Number Theory". **Thumb hook: "Smallest Sum?"** (no shared word with the title).
Title pairs considered: (1) chosen; (2) "4 Numbers, 6 Primes: How Small Can It Get?" / "Keep 13 Away?"; (3) "Under 100 or Over 500? Four Numbers" / "Every Pair Shares";
(4) "Think 11 and 13 Can Share?" / "Smallest Sum?" (gives the method away); (5) "Every Pair Shares, No Three Do" / "Six Primes?". (1) won over (5): it uses the
problem's exact words, which is what people search ("every two share a factor no three").

## Core figure: the "link square" (reuse in every scene)
Four number boxes (rounded rects ~180×84, Nunito ≥ 48 px, start as empty "?") at the corners of a rectangle:
| dot | position | final number (main answer) |
|---|---|---|
| A top-left | (300, 230) | 110 = 2·5·11 |
| B top-right | (820, 230) | 182 = 2·7·13 |
| C bottom-right | (820, 690) | 231 = 7·3·11 |
| D bottom-left | (300, 690) | 195 = 3·5·13 |
Six links: top AB, right BC, bottom CD, left DA, diagonals AC and BD. Prime chips (round, ≥ 48 px) sit ON the link:
top (560, 190), bottom (560, 735), left (245, 460), right (875, 460), diagonal AC at 30 % from A ≈ (456, 368), diagonal BD at 30 % from B ≈ (664, 368).
The diagonals cross at (560, 460): draw BD with a small bridge/hop (gap in AC) so it reads as "they cross but don't meet"; NO dot there.
Rectangle is 520 × 460 (not a square), so the diagonals are not perpendicular (nothing implied). Bottom of the figure ≈ 780 < 860.
Right panel x ≥ 1000 for KaTeX rows/tables. Colours: 13 = secondary `#7b61ff`, 11 = primary `#0cc281`, small primes grey-dark chips; traps `#ef4343`.

## Scenes
- **intro** (L0–1): from frame 0, the link square with four "?" boxes and six empty links. L0 the six links flash in pairs (every two dots joined). L1 two big pills on the right, "under 100?" and "over 500?", with a guessing "?" pulse. Do NOT answer.
- **question** (L0–6): full prompt card right (KaTeX), figure stays left (shrink to fit if needed). L2–L4 highlight "every two … share a factor greater than 1", "no three", "smallest possible sum". L5–L6 choice row A–E: 718, 722, 782, 794, 828 (each chip lights as read). Do not mark A.
- **asked** (L0–2): L0 two rule pills: green "every pair: a common prime", red "no prime in 3 numbers". L1 mini example: 6 = 2·3, 10 = 2·5, 15 = 3·5 as a triangle of three boxes with links 2 (6–10), 3 (6–15), 5 (10–15); a fourth box "?" tries to link to 6 and the 2-link and 3-link each show "already used twice" (red X). L2 "every choice > 500" ticks over the choice row (the hook answer: over 500).
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-links** (L0–5): L0 four dots appear, links draw one by one (count 1…6). L1 label "4 sides + 2 diagonals = 6 links". L2 demo of touching links: top and right both get chip "p" → boxes A, B, C glow (3 numbers, red X). L3 non-touching: top and bottom both "p" → all four glow (red X). L4 each link gets its own empty chip slot; box A highlights its three links (top, left, AC) with "A = (top)·(left)·(AC)". L5 six chips 2, 3, 5, 7, 11, 13 appear in a tray on the right (y ≈ 300), text "bigger primes / extra factors → bigger numbers".
- **sol1-arrange** (L0–10): L0 11 and 13 chips lift from the tray. L1 example: 11 and 13 on top and right → box B shows "11 × 13 = 143" (red). L2 "≥ 2 × 143 = 286" in B, red, then the chips lift off again. L3 11 to diagonal AC, 13 to diagonal BD (bridge visible). L4 2 → top, 3 → bottom, 5 → left, 7 → right. L5 box A fills "2·5·11 = 110" (its three links pulse). L6 B "2·7·13 = 182". L7 C "7·3·11 = 231". L8 D "3·5·13 = 195". L9 sum row "110 + 182 + 231 + 195 = 718" (right panel) + tiny check list of the six pairs sharing 2, 11, 5, 7, 13, 3. L10 pill "choice A?" with a question mark (no chime yet), and a small "check every option" arrow.
- **sol2** (L0–10), chapter "Solution 2: What sits across from 13?": L0 13 on BD glows, the opposite link AC shows "t?". L1 boxes B and D (13's numbers) glow purple; their side links (top+right, bottom+left) pulse as two pairs. L2 boxes A and C (t's numbers) glow; their side links (top+left, right+bottom) pulse as a different pairing. L3 formula row: "sum = 13 × (pair-sum) + t × (another pair-sum)". L4 pair-sum definition with {2, 3, 5, 7}: rows "2·7 + 3·5 = 29", "2·5 + 3·7 = 31", "2·3 + 5·7 = 41". L5 table header + row "t = 11 | 29, 31, 41". L6 "13 × 29 + 11 × 31 = 377 + 341 = 718". L7 row "t = 7 | 37, 43 | 13 × 37 + 7 × 43 = 782". L8 rows "t = 5 | 794", "t = 3 | 948", "t = 2 | 1036". L9 718 row highlighted green, answer badge **A = 718**, chime at END of line. L10 tip card: "hunch → proof: one case per partner of the biggest prime".
- **traps** (L0–6), red trap cards, each with a mini link square:
  - B 722 (L0–1): diagonals swapped (13 on AC, 11 on BD): numbers 130, 154, 273, 165; "13 × 31 + 11 × 29 = 403 + 319 = 722".
  - C 782 (L2–3): 7 on AC, 13 on BD, sides top 2, right 11, bottom 3, left 5: numbers A 70, B 286, C 231, D 195; B in red "2·11·13 = 286"; "70 + 286 + 231 + 195 = 782".
  - D 794 (L4): 5 on AC, 13 on BD, sides top 2, right 11, bottom 3, left 7: A 70, B 286, C 165, D 273; "70 + 286 + 165 + 273 = 794".
  - E 828 (L5–6): 11 on AC, 13 on BD, sides top 2, right 7, bottom 5, left 3 (2 across from 5): A 66, B 182, C 385, D 195; "13 × 29 + 11 × 41 = 377 + 451 = 828".
- **variant** (L0–1): prompt card "Four different positive **odd** integers … smallest sum?" + empty link square. No answer.
- **try2**: pause card, `seconds={5}`.
- **variant-answer** (L0–3): L0 tray 3, 5, 7, 11, 13, 17 (2 crossed out). L1 17 on BD, 13 on AC, sides top 3, right 11, bottom 5, left 7. L2 pair-sums "3·11 + 5·7 = 68", "3·7 + 5·11 = 76", "3·5 + 7·11 = 92". L3 "17 × 68 + 13 × 76 = 1156 + 988 = 2144", success badge, chime at end. (Boxes may fill as B 561, D 595, A 273, C 715: those numbers are NOT spoken, so keep them off screen or very small; safest: leave the boxes as products only.)
- **recap** (L0–2): L0 mini link square, six links each with a different prime. L1 13 and 11 on the diagonals with a "keep apart" double arrow. L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; hook **"Smallest Sum?"** at 96 px; the link square big (four "?" boxes, six links, bridged diagonals) with the six prime chips
2, 3, 5, 7, 11, 13 floating beside it, NOT placed on links (no arrangement, no 718, no choice row).
