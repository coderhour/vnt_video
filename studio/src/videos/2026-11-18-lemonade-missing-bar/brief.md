# Builder brief: 2026-11-18-lemonade-missing-bar

Question `amc_practice_amc8_mock_test_template:c2-708` (bank figure: bar graph). Answer **E = 48**
(bars Mon 14, Tue 22, Wed 18, Thu 10, total 64; Friday x: median 14 → x = 6, median x → x = 16, median 18 → x = 26;
6 + 16 + 26 = 48). Variant answer **37** (4 + 14 + 19).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 48 lines. Hook pattern: real-world setup.
`caption_digits: true` is set (captions show 14, 64, 26…). Fix odd captions with a `captions` override, never by changing
the spoken line (e.g. "64 + Friday = 5 Fridays" is fine as is).

Choices (letters fixed): A `16`, B `26`, C `32`, D `42`, E `48`.
Prompt on screen: "The bar graph shows how many cups of lemonade Zoe sold from Monday to Thursday. On Friday she sold some
more cups, but that bar is missing. For the five days, the mean number of cups sold equals the median number. What is the
sum of all possible numbers of cups sold on Friday?"

## Global rules
- **Never show 48 or "E" as a result before `sol1-high` L2.** Never show 6 before `sol1-low` L2, 16 before `sol1-mid` L2,
  26 before `sol1-high` L1. No sliding Friday bar or readout that sweeps through 6 / 16 / 26 before those lines. In `sol2`
  everything is already revealed, so the Friday slider there may sweep freely 0 → 30.
- Never show 37, 4, 14 (as a Friday value) or 19 before `variant-answer` lines 1–4 (37 only at L4).
- **Central object: the bar chart** (redraw the bank SVG with our helpers, scaled up; same geometry). Bank viewBox
  360×260: baseline y = 210, **7.7 px per cup** (gridline every 2 cups = 15.4 px), y axis x = 60, bar width 34.2:
  Mon x = 71.4 (top 102.1 → 14), Tue x = 128.4 (top 40.4 → 22), Wed x = 185.4 (top 71.2 → 18), Thu x = 242.4
  (top 132.9 → 10), **Fri slot x = 299.4: dashed empty outline + "?"**, no height until a line gives one.
  Axis label "Cups sold"; day labels Mon–Fri. **The bank axis stops at 24; extend it to 28** wherever Friday = 26 is
  drawn (sol1-high, traps), or the bar pokes out of the chart. Add value labels on top of the four bars from `asked` L1 on.
  Bars: light grey fill; Friday ghost bar amber (dashed until it gets a value, solid when it fits).
- **Sorted row** (sol1, variant answer): five slots in a row, the four known counts as grey number tokens 10 · 14 · 18 · 22,
  and an amber "F" token for Friday that hops between three zones drawn under the row: "low: F ≤ 14", "middle: 14 ≤ F ≤ 18",
  "high: F ≥ 18". The middle (third) slot has a green outline labelled "median". Step the F token zone to zone, don't tween
  it through numbers.
- Variable: on screen write Friday as `F` (label "F = Friday's cups" once in sol1-sort L2). KaTeX ≥ 48 px, `\dfrac`.
- Colors, used consistently: **mean = green `#0cc281`**, **median = purple `#7b61ff`**, **Friday (F token, ghost bar,
  slider) = amber `#f5a524`**. Trap red `#ef4343` only on trap cards and strikes; success `#21c45d` for "it fits" checks.
  Text `#333`.
- No jargon on screen: no Σ, no "x̄", no "data set". Words "mean", "median", "total".
- Equation rows in a right panel, one idea per row, every row ends before x ≈ 1880. Stage above y ≈ 860.
- Every on-screen equation stays true after any strike (strike the result too).
- Shown == said: the numbers listed per line must be on screen during that line, nothing extra.

## intro (1 line, chapter "The question")
- L0 (frame 0): the bar chart (Mon–Thu bars) with the Friday bar tipping over and falling off the chart, leaving the
  dashed empty "?" slot. A small lemonade-cup icon by the title is fine. No numbers said; no value labels yet.

## question (4 lines), full prompt + choices on screen by ~8 s
- L0: prompt card appears in full at the START of L0 (right side), chart moves left. Mark-sweep "Monday to Thursday".
- L1: mark-sweep "that bar is missing"; the "?" slot pulses once.
- L2: mark-sweep "the mean number of cups sold equals the median number".
- L3: mark-sweep "the sum of all possible numbers". **At the END of L3 the choices row pops in** (A 16, B 26, C 32,
  D 42, E 48); the narration does not read them. Poster fallback: ~0.5 s after the choices appear.

## asked (4 lines)
- L0: name line (shared clip). Prompt card shrinks to the top.
- L1: value labels pop on top of each bar as said: Mon 14, Tue 22, Wed 18, Thu 10. Shown: 14, 22, 18, 10.
- L2: two chips: green "mean = total ÷ 5", purple "median = middle number, after sorting". Shown: 5.
- L3: goal chip "find every possible F, then add them". A few "?" marks on the Friday slot. No numbers.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, chart + prompt + choices visible.

## sol1-sort, Solution 1: try every spot (4 lines)
- L0: the four tokens fly from the bars into the sorted row: 10, 14, 18, 22 (empty fifth slot for F). Shown: 10, 14, 18, 22.
- L1: rows `10 + 18 = 28`, `14 + 22 = 36`, `28 + 36 = 64` (pair the tokens with arcs). Shown: 10, 18, 28, 14, 22, 36, 64.
- L2: rows `\text{total} = 64 + F`, `\text{mean} = \dfrac{64 + F}{5}`; label "F = Friday's cups". Shown: 64, 5.
- L3: the three zones appear under the row (low F ≤ 14 / middle 14 ≤ F ≤ 18 / high F ≥ 18), the green "median" outline on
  the third slot. Shown: 14, 18 (in the zone labels).

## sol1-low (3 lines)
- L0: F token hops to the left end (zone "low"): row reads F, 10, 14, 18, 22 with F marked "≤ 14"; 14 lands in the median
  slot, chip "median = 14". Shown: 14.
- L1: rows `\text{mean} = 14`, `\text{total} = 5 \times 14 = 70`. Shown: 14, 5, 70.
- L2: `F = 70 - 64 = 6`; check `6 \le 14` with a green ✓; Friday ghost bar rises to 6 on the chart, chip "F = 6".
  Shown: 70, 64, 6, 14.

## sol1-mid (4 lines)
- L0: F token hops to the middle slot: 10, 14, F, 18, 22; chip "median = F". Shown: 14, 18.
- L1: rows `\text{mean} = F`, `64 + F = 5F`. Shown: 64, 5.
- L2: show the in-between step: one F fades from each side → `64 = 4F`, then `F = 64 \div 4 = 16`; check
  `14 \le 16 \le 18` ✓; ghost bar at 16 (keep 6 as a faint ghost), chip "F = 16". Shown: 64, 4, 16, 14, 18.
- L3: check card: `64 + 16 = 80`, `80 \div 5 = 16` (mean), sorted row 10, 14, **16**, 18, 22 with 16 in the median slot ✓.
  Shown: 64, 16, 80, 5.

## sol1-high (3 lines)
- L0: F token hops to the right end: 10, 14, 18, 22, F; 18 in the median slot, chip "median = 18". Shown: 18.
- L1: rows `5 \times 18 = 90`, `F = 90 - 64 = 26`, check `26 \ge 18` ✓; ghost bar at 26 (axis extended to 28), chip "F = 26".
  Shown: 5, 18, 90, 64, 26.
- L2: the three chips 6, 16, 26 slide together: `6 + 16 + 26 = 48` (48 after the short pause), answer badge **E · 48**,
  chime at the END of the line. The one strong motion beat. Shown: 6, 16, 26, 48, E.

## sol2, Solution 2: two lines race (7 lines). Key visual: a line graph.
- Graph: x axis "Friday's cups" 0 → 30 (ticks every 2, labels every 6 or so incl. 6, 16, 26 only from L4), y axis "cups"
  10 → 22. **Mean line (green)**: straight, from (0, 12.8) to (30, 18.8), slope one fifth. **Median line (purple)**:
  flat at 14 from x = 0 to 14, then the diagonal from (14, 14) to (18, 18) (slope 1, steep), then flat at 18 to x = 30.
  The slope contrast (one fifth vs one) is the whole "exactly three" argument: make the steep median part visibly steep.
  Draw it with the bank chart's figure shrunk in a corner (Friday bar driven by the slider).
- L0: a Friday slider (amber dot on the x axis) starts at 0 and moves right; the small corner chart's Friday bar grows with it.
  Shown: 0.
- L1: draw the mean line; little step marks "+1 cup → +1/5" (`\dfrac{1}{5}`). Shown: 5, one fifth.
- L2: point (0, 12.8) highlighted: `\dfrac{64}{5} = 12.8`, `12.8 < 14`. (Say "a bit under thirteen"; 12.8 on screen.)
  Shown: 64, 5, 12.8 (≈ 13), 14.
- L3: draw the median line in three parts as said: flat 14 → diagonal → flat 18 (labels 14 and 18 on the y axis).
  Shown: 14, 18.
- L4: three crossing dots pop in at (6, 14), (16, 16), (26, 18), each with its x label 6, 16, 26 (a tiny "same as
  Solution 1" tag). Shown: 6, 16, 26.
- L5: slider runs past 26 to 30: the mean line keeps rising above the flat 18; a "no more meetings" note. Shown: 26, 18.
- L6: tag "sure you found every answer". No new numbers.

## traps (6 lines, chapter "Common traps"). Red trap cards, one per choice.
- L0: card A `16`: "only tried Friday in the middle"; the low and high zones greyed. Shown: A, 16.
- L1: card B `26`: a day strip Mon Tue **Wed** Thu Fri with Wed circled ("middle DAY"), Wed's bar 18 highlighted on the
  chart; note "unsorted!". Shown: B, 26, 18.
- L2: on card B: `5 \times 18 = 90`, `90 - 64 = 26`; small "works, but only one" tag (not a red strike on 26, since 26 is a
  real answer; strike only the claim "26 = the sum"). Shown: 5, 18, 90, 64, 26.
- L3: card C `32`: `6 + 26 = 32`, the missing middle zone (F = 16) flashes. Shown: C, 32, 6, 26.
- L4: card D `42`: `16 + 26 = 42`, the missing low zone (F = 6) flashes. Shown: D, 42, 16, 26, 6.
- L5: habit card "Sort first. Try every spot." with the three zones icon. No numbers.

## variant (2 lines, chapter "Your turn: cookie sales")
- L0: a new bar chart, same style (title "Ben's cookies"), bars Mon 12, Tue 20, Wed 15, Thu 9 with value labels, Friday slot
  dashed "?". Same 7.7 px/cup scale works (axis 0–24). Shown: 12, 20, 15, 9.
- L1: card "mean = median for the five days. Sum of all possible Friday numbers?" Shown: none besides "five days".

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant chart + card visible.

## variant-answer (5 lines, chapter "Cookie sales: the answer")
- L0: sorted row 9 · 12 · 15 · 20; `9 + 12 + 15 + 20 = 56`. Shown: 9, 12, 15, 20, 56.
- L1: low zone (F ≤ 12): "median = 12", `5 \times 12 = 60`, `60 - 56 = 4`, `4 \le 12` ✓. Shown: 12, 5, 60, 56, 4.
- L2: middle zone: `56 = 4F`, `F = 14`, `12 \le 14 \le 15` ✓. Shown: 56, 4, 14, 12, 15.
- L3: high zone (F ≥ 15): "median = 15", `5 \times 15 = 75`, `75 - 56 = 19`, `19 \ge 15` ✓. Shown: 15, 5, 75, 56, 19.
- L4: `4 + 14 + 19 = 37` (37 after the short pause), green badge **37**, chime at the END of the line. Shown: 4, 14, 19, 37.

## recap (3 lines, chapter "Recap")
- L0: card "Missing number? Try every spot in the sorted list." with the mini sorted row and three zones.
- L1: card "Each spot: mean = median there. Then check it lands in that spot." with a green ✓.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep every bar!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Friday's Bar Is Missing!"** (alt: "Mean = Median?").
- Figure: the bar chart, big, Mon–Thu bars with labels 14, 22, 18, 10, and the Friday slot as a dashed outline with a large
  amber "?". A small chip "mean = median". Never 48, 6, 16 or 26, no choice row, no captions.

## meta.json text
- **title** (58 chars): `Friday's Bar Is Missing! Mean = Median | AMC 8 Statistics`
- **description**:
  ```
  Zoe's lemonade chart lost Friday's bar, and the mean equals the median. What could Friday be? Add up every possibility.
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on mean and median with a missing value from a bar graph, solved by trying each spot in the sorted list and with a mean-vs-median graph. (Level 5 of 5)
  Vantee solves it two ways, explains every wrong choice, and gives you a cookie-sales variant to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `The bar graph shows Zoe's lemonade sales: Monday 14 cups, Tuesday 22, Wednesday 18, Thursday 10. Friday's bar is missing. For the five days, the mean number of cups sold equals the median. What is the sum of all possible numbers of cups sold on Friday? Comment your answer before you watch the solution!`
