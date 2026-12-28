# Brief: 2026-12-24-girls-between-43-44
Question `amc_practice_amc8_mock_test_template:c2-885`, AMC 8-style, no bank figure. Answer **16 = choice B (index 1)**, 7 girls. Variant **13** (6 players).
Parent: `2026-11-16-rounded-41-percent` (number-line window, walker table, mixing cards). `narration.json` + `verify.py` are the contract. Lines are 1-based per scene.

Prompt (verbatim): "In a class, the girls make up more than 43% but less than 44% of the students. What is the smallest possible number of students
in the class?"  Choices: A 7, B 16, C 23, D 25, E 100.

## Changes everywhere
- walkers → **girls** (green `#0cc281`), other students grey. Nothing is rounded here: drop every "rounded" stamp, `≈ 41%` and survey card.
- Window = purple band `#7b61ff` from **43 to 44 with HOLLOW dots at BOTH ends** (strict). Number line 42% → 51% (whole-percent ticks).
- Exact percents are mixed numbers (`42\tfrac67\%` drawn with `\dfrac`), never decimals. Shown == said.
- Class strip (pre-pause): 20 icons, 9 green, right end fading out + `?` badge (20 is nearer 23 than 16; asserted). It must not read as an exact class.

## Must not be on screen before
- 16 only as choice B until `smallest` L4 (no `7/16`, no 43 ¾ before L4–L5). In `landmark`/`table` never list a seven-girl row.
- Variant: 13 only from `variant-answer` L6 (13 in `table` L7 is a main-question class size, fine).

## Scenes
- **intro**: class strip + band stub "one tiny percent window", no numbers but `?`.
- **question** (parent card, new text): L2 mark `more than 43%`, `less than 44%`; L3 mark `smallest possible number of students`; L4 choice row lights.
- **asked**: L1 goal card girls/students → between 43% and 44%; L2 number line 43–44 with two hollow dots, `edges: out`. **try1** parent pause card.
- **landmark** (parent landmark): L1 7 icons, 3 green, `3/7`; L2 `100 ÷ 7 = 14 2/7`, `3 × 14 2/7 = 42 6/7 %`; L3 dot at 42 6/7 just left of the band, arrow →;
  L4 `7 ÷ 3 = 2 1/3`, rule `class < 2 1/3 × girls`; L5–L6 parent's "same walkers, bigger class" demo and chip, relabelled girls.
- **table** (parent table; columns girls | class under | biggest class | percent), one row per line L2–L7, all ✗:
  1 | 2 1/3 | 2 | 50% · 2 | 4 2/3 | 4 | 50% · 3 | 7 | 6 | 50% · 4 | 9 1/3 | 9 | 44 4/9% "so close" · 5 | 11 2/3 | 11 | > 45% · 6 | 14 | 13 | > 46%.
  Dots on the number line: 44 4/9, 45 5/11 (unlabelled), 46 2/13 (unlabelled), 50.
- **smallest** (parent smallest): L1 `7/15 > 46%` ✗; L2 table rows 1–6 flash red (fewer girls: ruled out), "class ≤ 15: none"; L3 15 icons + 1 more sliding in, no count label;
  L4 **16 students** + choice B green, chime; L5 `100 ÷ 16 = 6 1/4`, `7 × 6 1/4 = 43 3/4 %`, green dot inside the band.
- **mix** (parent mix, ONE merge only): L2 card 3 of 7 (dot left of band); L3 card 4 of 9 (dot right of band); L4 icons merge → `(3+4)/(7+9) = 7/16`;
  L5 dot lands inside; L6 pill "pick mixing to find one fast; the table proves it's the smallest".
- **traps** (parent cards). **variant**: band 46–47 (hollow ends), soccer-ball icons for players. **try2** pause card over it.
- **variant-answer** (parent compact table, number line 32% → 51%): L1 rule `class = 2 × players + 1`; L2 `1/3 ≈ 33%`, `2/5 = 40%`;
  L3 `3/7 ≈ 43%`, `4/9 ≈ 44%`; L4 `5/11 = 45 5/11 %` ✗, tag `bigger class → lower`; L5 show only `6/?`; L6 **13 students**, chime; L7 `6/13 = 46 2/13 %` in the band; `6/12 = 50%`.
- **recap**: L1 band + "one more person → check both edges"; L2 `<SignOff text="Happy hunting!" />`.

## Traps
- A 7: 3/7 = 42 6/7 % rounds to 43 but is below it; 4/7 is over half. C 23: 10/23 (about 43½%, dot inside the band, show `10/23` only) works, not the smallest (amber "works, but…").
- D 25: 11/25 = 44% exactly, on the edge. E 100: a percent needs no class of 100; no whole number between 43 and 44.

## Thumb
Chip "AMC 8 Practice". Hook: **"Squeezed In!"** (red). Figure: the purple band with hollow ends `43%` and `44%` and the fading class strip with a big `?`.
No class sizes, no 7/16, no other choice value, no choice row.

## Built differently
- `asked`, `mix`, `traps` use a zoomed line (42% → 45% / 46%); `variant` 45% → 48%; `variant-answer` 40% → 50%, so 1/3 has no dot;
  it zooms to 45% → 47% from L5. `landmark` is 42% → 46%; `smallest` zooms to 42% → 45% when the table leaves.
- `smallest`: the table leaves after L2; L3–L5 show the class, the badge and the choices. `landmark` demo: `2/3 > 2/4 > 2/5`.
- No chip row for "strictly"; red tags "43%: out", "44%: out". Trap C adds `16 < 23`. Thumb strip: 10 fading icons (nearest choice 7).
