# Builder brief: 2026-12-01-seven-in-a-circle-drops

Question `amc_practice_amc10_mock_test_template:c2-136` (AMC 10, level 5). Answer **D = 151/360** (302/720). Variant: 6 people, exactly 3 drops = **11/20** (66/120).
`verify.py` asserts everything below (incl. the example circle, the cut line, line count 60, caption lengths). Hook pattern: trap-first.
Thumb hook: **"Exactly 3 Drops?"** (title: "Think It's 1 in 6? Seven in a Circle | AMC 10 Probability").

## Core figure (reuse everywhere)
Seven people = round tokens (r ≈ 44, number 48 px+) with a small height bar above or inside each (bar height ∝ number, so 7 is visibly tallest; NO person drawings needed).
Circle centre (560, 450), radius 260, positions clockwise from the top (screen angle −90° + k·360/7):
| k | person | x | y |
|---|---|---|---|
| 0 | 3 | 560 | 190 |
| 1 | 6 | 763 | 288 |
| 2 | 2 | 813 | 508 |
| 3 | 7 | 673 | 684 |
| 4 | 1 | 447 | 684 |
| 5 | 5 | 307 | 508 |
| 6 | 4 | 357 | 288 |
Clockwise arc arrows between neighbours. Steps: 3→6 rise, 6→2 DROP, 2→7 rise, 7→1 DROP, 1→5 rise, 5→4 DROP, 4→3 DROP = **4 drops** (red `#ef4343` arrows with a small "↓"); rises grey/green. Bottom of figure at y ≈ 730 < 860. Right panel x ≥ 1000 for text/tables.

## Scenes
- **intro** (L0–1): figure on screen from frame 0 (no drop colours yet, just grey arrows). L0: big red "1/6?" chip with a strike-through appearing on "It's wrong". L1: arrows tick around once clockwise.
- **question** (L0–7): full prompt card on right (KaTeX), figure stays left. L2 "a drop": flash one red step (6→2) as example. Choice row A–E (`\dfrac`, ≥48 px) appears on L4–L7, each chip highlighted as read: A 19/240, B 1/6, C 397/1680, D 151/360, E 151/315. Do not mark D.
- **asked** (L0–1): L0 numbers 1–7 on tokens pop in (already numbered is fine; pulse them), height bars grow; arrows recolour one by one clockwise, red for drops. L1: counter "drops: 4" builds as each red arrow lights (1,2,3,4); then goal pill "P(exactly 3 drops) = ?".
- **try1**: pause card, `<Countdown seconds={5}>`, question visible.
- **sol1-cut** (L0–4): L0 a scissors/cut mark on the arc right AFTER 7 (between 7 and 1). L1 the circle unrolls into a line (animate tokens to a row y ≈ 420, x = 200…1100 step 150): **1 5 4 3 6 2 | 7**, with 7 at the right end set apart. L2 the step 2→7 green "never a drop"; a dashed curved arrow from 7 back to 1 in red "always a drop". L3 equation row: "circle drops = line drops + 1" (here 3 + 1 = 4; line drops 5→4, 4→3, 6→2 red). L4 row: "3 = 2 + 1" → goal "line of six with exactly 2 drops".
- **sol1-count** (L0–1): L1 slots "6 × 5 × 4 × 3 × 2 × 1 = 720" filling as spoken.
- **sol1-grow** (L0–5): line of five **2 5 1 4 3** (drops 5→1, 4→3 red). L1 six slot markers (front, 2|5, 5|1, 1|4, 4|3, end). L2 a "6" token drops into 5|1 → 2 5 6 1 4 3 (still 2 drops, the drop moved to 6→1). L3 6 at end → still 2. L4 6 in a rise (e.g. 2|5) and at front → 3 drops, new red arrow. L5 colour the slots: 3 green "keep" (5|1, 4|3, end), 3 orange "add" (front, 2|5, 1|4). Rule card: "k drops → k + 1 spots keep, the rest add one".
- **sol1-table** (L0–5): triangle table on the right, rows n = 1…6 by drops 0…5:
  1 / 1 1 / 1 4 1 / 1 11 11 1 / 1 26 66 26 1 / 1 57 302 302 57 1. L0 rows 1–5 fill in (row 6 hidden). L1 highlight 66 with "× 3 keep". L2 highlight 26 with "× 4 add" (show "6 spots − 2 keep = 4"). L3 "3 × 66 + 4 × 26 = 198 + 104 = 302" and 302 fills into row 6 (only 302 in the 2-drop column; others may fill after). L4 "302/720". L5 "= 151/360", answer badge **D**, chime at END of line.
- **sol2-mirror** (L0–2): line **1 5 4 3 6 2** reversed to **2 6 3 4 5 1** with arrows recolouring (3 drops ↔ 2 drops). Show "5 steps: 2 drops ↔ 3 drops". L2: row 6 of the table with paired arrows 0↔5, 1↔4, 2↔3.
- **sol2-ends** (L0–7): L0 "0 drops: 1 2 3 4 5 6" and "5 drops: 6 5 4 3 2 1". L1 example split: first group {2, 5} → "2 5 | 1 3 4 6" (one drop 5→1). L2 "2⁶ = 64". L3 list the 7 bad picks: {}, {1}, {1,2}, …, {1,…,6} (all give 1 2 3 4 5 6). L4 "64 − 7 = 57", mirror → 57. L5 "720 − 1 − 57 − 57 − 1 = 604". L6 "604 ÷ 2 = 302" → 151/360 ✓. L7 tip card.
- **traps** (L0–5), one red trap card each:
  - B 1/6: "drops 1…6 equally likely? No" + mini bar row 1, 57, 302, 302, 57, 1 (out of 720) with "1 drop: 1/720".
  - A 19/240: both steps by 7 counted as drops → "line needs 1 drop: 57/720 = 19/240".
  - C 397/1680: cut anywhere, assume step back always a drop → "line of 7 with 2 drops: 1191/5040 = 397/1680".
  - E 151/315: line of 7, no step back → "3 drops: 2416/5040 = 151/315".
  (D is the answer; all four wrong choices are covered.)
- **variant** (L0–1): six-token circle (radius 230, same centre; any order, e.g. 2 5 1 6 3 4 clockwise from top) + prompt card. Don't reveal answer.
- **try2**: pause card, `seconds={5}`.
- **variant-sol** (L0–4): L0 cut after 6 → line of five. L1 "120 lines: 0 drops 1, 4 drops 1". L2 "1 drop: 2⁵ − 6 = 26; 3 drops: 26". L3 "120 − 1 − 1 − 26 − 26 = 66". L4 "66/120 = 11/20" success badge, chime at end.
- **recap** (L0–2): L0 scissors cut after tallest, circle → line (mini). L1 two icons: "grow" (table) and "mirror". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; hook "Exactly 3 Drops?" at 96 px; the 7-token circle big (order 3 6 2 7 1 5 4 clockwise from top, height bars) with all clockwise arrows grey and ONE example drop (6→2) in red with "↓", so no total is implied. Never 151/360, no choice row.
