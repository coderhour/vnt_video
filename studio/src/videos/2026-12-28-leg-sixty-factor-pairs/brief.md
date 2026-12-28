# Build brief: 2026-12-28-leg-sixty-factor-pairs (parent `2026-12-15-side-sixty-triangles`)

Question `amc_practice_amc10_mixed_template:c4-061` (AMC 10, level 4). Answer **13** (choice B, index 1). Variant (leg of 28) answer **4**.
Prompt (verbatim): "How many right triangles with whole-number side lengths have a leg of length \(60\)? (Congruent triangles count once.)"
Choices: A \(12\), B \(13\), C \(14\), D \(22\), E \(27\). The bank has no figure.
`narration.json` and `verify.py` are the contract: 56 lines, L1 = first line of a scene. 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

## What differs from the parent
- 60 is always a LEG. Drop the parent's scenes hyp-threes and hyp-twos, its chapter "Case 2", its `13 + 1 = 14` sum and the "60 = hypotenuse" picture in `asked`.
- Parent answer 14 (A); here 14 is a WRONG choice (C) and 13 is the answer (B). The parent's choices 15, 26 and 28 don't exist here.
  27 was choice D there, it is E here with another story.
- `leg-list` ends on the 30 × 30 line (no "thirteen pairs" line or counter). New `answer`, `traps`, `variant`, `variant-sol`; new sign-off.
- intro, try1, leg-parity, leg-check, sol2 and try2 are word for word the parent's; so is leg-setup from L2, leg-list L1–L6 and recap L1.

The 13 triangles (u × v = 900 → b = v − u, c = u + v):
1·900 → 899, 901 | 2·450 → 448, 452 | 3·300 → 297, 303 | 4·225 → 221, 229 | 5·180 → 175, 185 | 6·150 → 144, 156 | 9·100 → 91, 109 |
10·90 → 80, 100 | 12·75 → 63, 87 | 15·60 → 45, 75 | 18·50 → 32, 68 | 20·45 → 25, 65 | 25·36 → 11, 61.

## Not on screen too early
- 13 as a count, a ✓ or green on B: not before answer L2 (B itself on L3). No row numbers and no running counter on the pair list.
- 3600: leg-setup L3. 900: leg-parity L5. 27 divisors: sol2 L4. Triangle 36-48-60: traps L2.
- Variant: 784, 196, the pairs and the count 4 only in variant-sol; 4 on L6 (L5 ends on "= ?").
- Exception: the choice chips 12, 13, 14, 22, 27 in `question`, none highlighted.

## Scenes
- **intro** (parent): triangle 60-899-901 to scale, 1.6 px per unit: right angle (180, 620), top (180, 524), far corner (1618, 620) (1438 px = 899).
  Labels "60" left, "899" below, "901" above the long side, small right-angle mark.
- **question**: L1 card, figure shrinks to a corner, "a leg of length 60" highlighted; full card by ~8 s. L2 chips A 12 · B 13 · C 14 · D 22 · E 27. L3 name line.
- **asked** (parent's left triangle only): L1 generic triangle, right-angle mark, legs "60" and "b" glow, the longest side greyed. L2 a flipped copy lands on it, "= same".
- **try1**: as parent.
- **leg-setup**: generic triangle left, labels 60 / b / c only; rows right. L1 labels b and c. L2 `60² + b² = c²`. L3 `c² − b² = 60² = 3600`.
  L4 `c² − b² = (c − b)(c + b)`. L5 `(c − b)(c + b) = 3600`, both factors boxed.
- **leg-parity**: L1 `(c + b) − (c − b) = 2b`, tag "even". L2 "both even" stays, "both odd" struck (product 3600 is even).
  L3 red card `9 × 400 = 3600`, `c = \dfrac{9 + 400}{2} = 204.5` ✗. L4 `c − b = 2u`, `c + b = 2v`. L5 `4uv = 3600`, `uv = 900`. L6 `u < v`.
- **leg-list**: table u | v, two blocks (6 + 7 rows), rows land on their words. L2 1·900, 2·450, 3·300. L3 4·225, 5·180, 6·150.
  L4 9·100, 10·90, 12·75, 15·60. L5 18·50, 20·45, 25·36. L6 30·30 struck red, tag "b = 0".
- **leg-check**: L1 `c = u + v`, `b = v − u`. L2 row 1·900 → `900 − 1 = 899`, `900 + 1 = 901`, intro sliver small. L3 row 25·36 → `36 − 25 = 11`,
  `25 + 36 = 61`, triangle to scale at 4 px per unit: right angle (1400, 700), top (1400, 460), foot (1444, 700).
- **answer**: L1 a ✓ lands on each of the 13 rows (no numbers). L2 "13 triangles" green, the one strong motion beat, chime at line end. L3 chip B ✓.
- **sol2** (parent): L2 `900 = 2² · 3² · 5²`. L3 three pick columns {2⁰, 2¹, 2²}, {3⁰, 3¹, 3²}, {5⁰, 5¹, 5²}. L4 `3 × 3 × 3 = 27`.
  L5 27 dots pair up, 30 alone, `\dfrac{27 − 1}{2} = 13`. L6 tag "too many to list".
- **traps** (red cards, chip lit):
  - L1 C 14: `13 + 1`, the +1 = 30·30, "b = 0". L2 C again: triangle 36-48-60 to scale, `13 + 1 = 14`. L3 its 60 glows on the longest side, "not a leg".
  - L4 D 22: "both even" rule struck. L5 `3600 = 2⁴ · 3² · 5²`, `5 × 3 × 3 = 45`. L6 60·60 set aside, `\dfrac{45 − 1}{2} = 22`.
  - L7 the nine mixed pairs struck: 1·3600, 3·1200, 5·720, 9·400, 15·240, 25·144, 45·80, 48·75, 16·225; `22 − 9 = 13`.
  - L8 E 27: 27 dots, each counted alone; two dots joined = one triangle. L9 A 12: the table with row 25·36 missing, `13 − 1 = 12`.
- **variant** / **try2**: card "How many right triangles with whole-number sides have a leg of length 28?".
- **variant-sol**: L1 `28² = 784 = (c − b)(c + b)`. L2 `4uv = 784`, `uv = 196`. L3 rows 1·196, 2·98. L4 rows 4·49, 7·28. L5 14·14 struck, "b = 0", then `= ?`.
  L6 "4 triangles" green, chime at line end; the triangles 28-195-197, 28-96-100, 28-45-53, 21-28-35 may join the rows here.
- **recap**: L1 rule card `leg² = (c − b)(c + b)`, "both even or both odd". L2 a generic pair list, the equal pair struck, "b = 0". L3 `<SignOff text="Keep that pencil moving!" />`.

## Figures
- The generic triangle is NOT one of the 13: draw legs 240 px (60) and 360 px (b would be 90; 60² + 90² = 11700 is no square). Labels only 60, b, c.
- 36-48-60 in traps, 5 px per unit: right angle (1300, 700), top (1300, 520), foot (1540, 700).
- Never draw all 13 triangles, or a countable fan of them, before answer L2.

## Traps in one line each
A 12: one pair missed (our "what you'd get if", no bank note) · C 14: 30·30 kept (bank), or 36-48-60 added · D 22: pairs of 3600 without the parity rule (bank) ·
E 27: divisors of 900, not pairs (bank).

## Thumb
Chip "AMC 10 Practice", hook **"Find Them All"** ("All" red). Shares no key word with the title. Figure: shared vertical leg "60", 5 px per unit, right angle (300, 600),
top (300, 300), THREE feet at b = 11 → (355, 600), 45 → (525, 600), 80 → (700, 600), sides alternating green / purple, a "?" on the open floor. No count, no choices.

## Packaging (title / thumb hook)
1. "Leg of 60: Count the Right Triangles | AMC 10 Number Theory" / "Find Them All" <- chosen
2. "How Many Right Triangles Have a Leg of 60? | AMC 10 Math" / "Spot Them All"
3. "13 or 14 Right Triangles? | AMC 10 Number Theory" / "Leg of 60"
4. "One Leg Is 60: How Many Triangles? | AMC 10 Number Theory" / "Keep Counting"
5. "A Right Triangle With Sides 60, 899, 901? | AMC 10" / "Any More?"
1 beats 2: the object comes first and the end keeps the topic words. 5 is too close to the parent's title.
