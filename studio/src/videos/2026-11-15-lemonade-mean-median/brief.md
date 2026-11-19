# Builder brief: 2026-11-15-lemonade-mean-median

Question `amc_practice_amc8_mixed_template:c1-255` (AMC 8-style, difficulty 5). Answer **D = 32** (Saturday = 7 or 25).
Variant (Wednesday 12 instead of 11) answer **48** (Saturday = 6, 18 or 24).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 59 lines.

Choices (letters fixed): A 7, B 17, C 25, D 32, E 42.

## Global rules
- TTS notes: "Jo" may transcribe as "Joe" in `--check` (same sound; if it flags, reword, e.g. "she"). "fourteen and a half" /
  "seventeen and a half" may transcribe as 14.5 / 17.5, which is the on-screen form.
- Never show 32 before `answer` L2. Never show 48 before `variant-answer` L5. The answer-scene checks (L0, L1) may show 7 and 25
  (they're already found by then). No slider/readout that sweeps through 7, 17, 25, 32, 42 before they are reached in the narration.
- Spoken "fourteen and a half" = `14.5` on screen; "eighty plus s, over six" = `\dfrac{80+s}{6}`; "s plus fifteen, over two" =
  `\dfrac{s+15}{2}`; "one sixth" = `\tfrac16` → use `\dfrac{1}{6}` (≥ 48 px). "ninety-seven over six" = `\dfrac{97}{6}`.
  Variable is lowercase `s` (KaTeX `s`), Saturday's cups, everywhere.
- Colours: **mean = green `#0cc281`**, **median = purple `#7b61ff`** (same in Solution 1 chips and the Solution 2 graph; keep
  them consistent). Saturday's bar / tile `s` = amber/orange accent (e.g. `#f59e0b`) so it stands out from the grey weekday bars.
  Error red `#ef4343` for traps/"no answer", success `#21c45d` for check marks.
- Stage above y ≈ 860, maths ≥ 48 px, one idea per KaTeX row, rows end before x ≈ 1880.

## Base figure: the bar graph (from the bank SVG)
Bank SVG viewBox 348×208: baseline y=180, 6.4 px per cup (20 cups → y=52), gridlines at 5/10/15/20/25, bars 30 wide at
x=74 (Mon 14), 128 (Tue 20), 182 (Wed 11), 236 (Thu 20), 290 (Fri 15); value labels above each bar; "Cups" axis label.
Redraw it in our style (not grey `#d0d0d0` on black: use soft grey bars, Nunito labels ≥ 48 px at final scale) at ~2.6× scale
(≈ 900×540 on screen). Keep the exact proportions (bar heights 14, 20, 11, 20, 15 on a 0–25 axis). For the question scene add a
6th slot "Sat" with a dashed-outline bar labelled "?" (amber), height unknown.

## Number-line tile row (Solution 1 + variant)
The central object for Solution 1: a sorted row of number tiles, 6 slots, tile ~140×120, gap 20, centred at y ≈ 330.
Weekday tiles grey with white or dark number; the `s` tile amber. Under slots 3 and 4 (1-indexed) a purple bracket "middle pair"
and a purple chip "median = …". Above the row, a green chip "mean = \dfrac{80+s}{6}" (stays from `setup` L1 on).
The `s` tile moves between positions STEP BY STEP (gap to gap, ease between discrete spots), never tweened through the other tiles.

## intro (2 lines, 17 words, ≤ 8 s) — chapter "The question" at 0:00
- Frame 0: the bar graph (Mon–Fri + dashed "Sat ?" bar), title chip "AMC 8-style". Two chips top-right: green "mean" and purple "median" with an "=" between.
- L0: badge "2 Saturdays ✓" (green) pops in beside the dashed Sat bar. No ghost bars on the axis, no numbers (7 and 25 are choices).
- L1: second badge "½ cup? ✗" (red) under it. Don't show 17.5.

## question (5 lines) — poster/frame-grab fallback ≈ 1 s into L4 (full prompt + graph + choices)
- Layout: bar graph left (x ≈ 60–960), prompt card right (x ≈ 1000–1860), choices row under the prompt.
- L0: the FULL prompt text and the choices row A 7, B 17, C 25, D 32, E 42 appear together at the start of L0 (the whole question
  must be on screen by ~8 s). L1–L4 only highlight parts of what is already there.
- L1: bar value labels pulse in order on each spoken number: Mon 14, Tue 20, Wed 11, Thu 20, Fri 15.
- L2: Sat bar outline pulses; Mark-sweep "whole number of cups on Saturday".
- L3: Mark-sweep "mean = median" (for the six days).
- L4: Mark-sweep "sum of all possible Saturday numbers"; the choices row pulses once.

## asked (3 lines)
- L0: (name line) keep the graph + prompt; no extra visual needed (soft focus on the prompt card is fine).
- L1: label the Sat bar "s" (amber). Chip: "s = whole number, unknown".
- L2: goal card: "Find every s with mean = median, then add them." with a "Σ ?" badge.

## try1 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, graph + prompt + choices visible.

## setup — Solution 1: split into cases (4 lines)
- L0: the five bars "fall" into the tile row, sorted: 11, 14, 15, 20, 20 (each bar becomes a tile; animate the reorder so Wed 11
  moves to the front). Time each tile on its spoken number.
- L1: sum row `11+14+15+20+20 = 80`; then green chip `\text{mean} = \dfrac{80+s}{6}` above the row (stays for the whole chapter).
- L2: 6 slots, purple bracket under slots 3–4: "median = halfway between 3rd and 4th".
- L3: amber `s` tile appears with a "?" and hops between three gaps (low end, middle, top) in discrete steps; three case tabs
  appear: "s ≤ 14" | "14 ≤ s ≤ 20" | "s ≥ 20". Keep the tabs at the top; highlight the active one in each case scene.

## case-small (4 lines) — tab "s ≤ 14" active
- L0: `s` tile hops to the low end: row `s, 11, 14, 15, 20, 20` (also show it may sit between 11 and 14: a faint ghost there; the
  middle pair is 14, 15 either way).
- L1: purple bracket on 14, 15; purple chip `\text{median} = \dfrac{14+15}{2} = 14.5`.
- L2: equation row 1: `\dfrac{80+s}{6} = 14.5`.
- L3: row 2: `80 + s = 87` (show "× 6" travelling); row 3: `s = 7` boxed green, then a check chip `7 \le 14\ ✓`.
  Keep a small "found: 7" chip in a corner for the rest of the chapter.

## case-mid (7 lines) — tab "14 ≤ s ≤ 20" active
- L0: `s` tile hops to the middle: row `11, 14, s, 15, 20, 20` → then `11, 14, 15, s, 20, 20` (two discrete spots; both give the
  same middle pair {s, 15}).
- L1: purple bracket on `s` and 15.
- L2: purple chip `\text{median} = \dfrac{s+15}{2}`; a tiny up-arrow on the chip ("moves with s").
- L3: equation row 1: `\dfrac{80+s}{6} = \dfrac{s+15}{2}`.
- L4: row 2: `80 + s = 3s + 45` (×6 on both sides; show `6·\dfrac{s+15}{2} = 3(s+15)` as a small side note if space).
- L5: row 3: `35 = 2s` (the `s` and `45` crossing over, struck through).
- L6: row 4: `s = 17.5` in RED with a red ✗ "half a cup?"; a small half-filled cup icon. Tab gets a red "no answer" tag.

## case-big (4 lines) — tab "s ≥ 20" active
- L0: `s` tile hops to the top: row `11, 14, 15, 20, 20, s`.
- L1: purple bracket on 15, 20; chip `\text{median} = \dfrac{15+20}{2} = 17.5`.
- L2: rows: `6 \times 17.5 = 105`, `80 + s = 105`.
- L3: `s = 25` boxed green, check chip `25 \ge 20\ ✓`; "found: 7, 25".

## answer (3 lines)
- L0: check card 1: sorted row `7, 11, 14, 15, 20, 20`, total `87`, `87 ÷ 6 = 14.5`, median `14.5` ✓ (green mean chip = purple median chip).
- L1: check card 2: `11, 14, 15, 20, 20, 25`, total `105`, `105 ÷ 6 = 17.5`, median `17.5` ✓.
- L2: `7 + 25 = 32`, `Answer` reveal (chime at the END of the line) on choice D; choice row with D highlighted.

## graph — Solution 2: draw the graph (8 lines). Key visual: a maths plot, y up.
Axes: x = s from 0 to 30 (ticks every 5, labels ≥ 48 px), y = cups per day from 12 to 20 (ticks 12, 14, 16, 18, 20; plus labelled
gridlines at 14.5 and 17.5). Plot area ≈ x 200–1500, y 140–800 (1300 px wide → 43.3 px per cup; 660 px tall → 82.5 px per cup).
Right panel x ≈ 1540–1880 for chips.
- Mean line (green): y = (80+s)/6 from (0, 13.33) to (30, 18.33). It's a straight line.
- Median path (purple): flat y = 14.5 for 0 ≤ s ≤ 14, then straight up to (20, 17.5) (slope 1/2), then flat y = 17.5 to s = 30.
- Crossings: (7, 14.5), (17.5, 16.25), (25, 17.5). The middle one is at s = 17.5 — label only "17.5" on the x-axis (don't speak/show 16.25).
- Sanity of the picture (don't mislead): mean is BELOW median at s=0 (13.33 vs 14.5), ABOVE at s=14 (15.67 vs 14.5),
  BELOW at s=20 (16.67 vs 17.5), ABOVE at s=30 (18.33 vs 17.5). Draw to scale so the three crossings are visible.
- L0: empty axes fade in.
- L1: axis labels "s (Saturday cups)" and "cups per day" highlight in turn.
- L2: green mean line draws left to right; a small step triangle: run 1 → rise `\dfrac{1}{6}` (green); chip `\text{mean} = \dfrac{80+s}{6}`.
- L3: purple median path draws the first flat piece to s = 14; label `14.5`.
- L4: the climbing piece (step triangle: run 1 → rise `\dfrac{1}{2}`), then the flat piece at `17.5` to the right edge.
- L5: crossing dots pulse (all three), no x-values yet.
- L6: drop dashed lines to the x-axis on each word: `7` (green dot ✓), `17.5` (red ✗, dot hollow), `25` (green dot ✓).
- L7: chip "pick it when: you fear missing a case".

## traps — Common traps (6 lines). Trap cards with red border + ✗.
- L0: card A `7` — "only the small case" (mini tab "s ≤ 14" lit, the other two greyed).
- L1: card C `25` — "only the big case" (tab "s ≥ 20" lit).
- L2: card B `17` — "only the middle case" (tab "14 ≤ s ≤ 20" lit) + `17.5 \to 17` "rounded down".
- L3: under card B, check row: `11, 14, 15, 17, 20, 20`: median `16`, mean `\dfrac{97}{6}` — `\dfrac{97}{6} \ne 16` ✗.
- L4: card E `42` — `17 + 25 = 42`, with a faded `7` struck "missed".
- L5: habit banner: "Unknown can move the median → try every place it can land."

## variant — Your turn: a variant (2 lines)
- L0: the bar graph again, Wed bar grows from 11 to 12 (label changes 11 → 12, amber highlight on that bar).
- L1: question card: "Sum of all possible Saturday numbers?" + "?" badge. No choices needed.

## try2 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, the variant graph + question visible.

## variant-answer — Variant: the answer (6 lines)
- Reuse the tile row + three case tabs. Mean chip now `\dfrac{81+s}{6}`.
- L0: sorted row `12, 14, 15, 20, 20`, sum `= 81`.
- L1: tab "s ≤ 14": median `14.5`, row `87 - 81 = 6` → `s = 6` ✓.
- L2: tab "s ≥ 20": median `17.5`, row `105 - 81 = 24` → `s = 24` ✓.
- L3: tab "14 ≤ s ≤ 20": rows `81 + s = 3s + 45`, `2s = 36`.
- L4: `s = 18` green ✓ with `14 \le 18 \le 20`; the middle tab gets a green "counts!" tag (contrast with the red one earlier).
- L5: `6 + 18 + 24 = 48` reveal (chime at END of line).

## recap (3 lines)
- L0: big card: "When the unknown moves, the median can move with it." (mini tile row with the amber `s` hopping).
- L1: three tabs again with steps: "1. split by where s lands → 2. solve each → 3. check it lands there".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (export `Thumb` via `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 8 Practice". Hook (96 px): **"Mean = Median?"** (alt: "Half a Cup Problem").
- Figure: the bar graph big (Mon–Fri bars 14, 20, 11, 20, 15) plus the amber dashed Saturday bar with a big "?" on it.
  Its height must not read as 7, 17.5 or 25: draw it at about 18 cups (between gridlines), or full-height dashed with no fill.
  Optional small green "mean" / purple "median" chips with "=" between. Never 7, 25, 17.5 or 32. No choices, no captions.

## meta.json (step 7)
- **title** (69 chars): `AMC 8 Practice: Mean and Median from a Bar Graph — The Half-Cup Twist`
- **description** line 1: `AMC 8 practice problem on mean and median with one unknown value, read from a bar graph and solved by splitting into cases. (Level 5 of 5)`
  then:
  ```
  Jo sold 14, 20, 11, 20 and 15 cups of lemonade from Monday to Friday. How many could she sell on Saturday so the mean equals the median?
  Vantee splits it into three cases, draws the mean and the median as a graph, and shows why one case needs half a cup.
  Then try a variant on your own!

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Jo's Mon–Fri lemonade sales are 14, 20, 11, 20 and 15 cups. On Saturday she sells a whole number of cups, and the mean of the six days equals the median. What is the sum of all possible Saturday numbers? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_mixed_template:c1-255"`, `"created": "2026-11-15"`, `"posts": []`.
