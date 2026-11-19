# Build brief: 2026-11-18-two-clocks-drift

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-545` (difficulty 5). Answer **10 days, choice A**.
Variant answer **6 days** (never shown or said before `variant-answer` L3).
`narration.json` (49 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS,
and list every reworded line. `caption_digits` is on, and four clock-time lines have caption overrides in `narration.json`
`captions` (clock times like `9:36`, and lines where a lone "one" would otherwise stay a word). Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860.
Hook pattern: **real-world setup** (two old clocks on one wall, both reading noon, one fast, one slow).

**Sister video:** `2026-11-15-gaining-losing-clocks` is the same kind of problem (per day, rates 2 and 3). Copy its `ClockFace`,
clock-hand maths and colour scheme from its `Composition.tsx` (rename freely, all in this video's own folder). Don't reuse
its scene layouts one to one; this one is per HOUR and the twist is converting hours to days.

The bank has **no figure**. Choices (letters fixed): **A 10, B 15, C 20, D 30, E 240**.
Question card text: "Two clocks with ordinary 12-hour faces are set to the correct time at noon. One clock gains 2 minutes every hour.
The other loses 1 minute every hour. After how many days will the two clocks next show the same time?"

## Colours (one meaning each, whole video, shapes AND KaTeX)
- **fast clock** (+2 min/hour) = violet `#7b61ff`: rim, hands, `+2 min/h` tag, its rows/terms.
- **slow clock** (−1 min/hour) = orange `#f59e0b`: same for `−1 min/h`.
- **gap** = primary green `#0cc281` (gap numbers, the arc between the two markers on a shared dial).
- **hours vs days**: a neutral grey `h` chip vs a dark `days` chip, so the unit switch is visible (sol1-match L4–L5, traps).
- Answer = success `#21c45d`. Traps = error `#ef4343` card border + ✗. Text `#333333`.

## Shared pieces
- `ClockFace` (12-hour analog, `minutes` since 12:00 mod 720; hour hand = (m mod 720)/720·360°, minute hand = (m mod 60)/60·360°,
  clockwise from 12; numerals ≥ 48 px) + optional digital readout chip (≥ 56 px) in the face's colour.
- `GapDial`: one dial (r ≈ 200) with a violet marker at +gap_fast and an orange marker at −gap_slow, green arc between them through 12.
  A full turn of the dial = 720 minutes = 12 hours. Markers step in discrete jumps, never a smooth sweep through a match.
- Never show 10 (as days), 8:00 readings, or a "day 10" counter before `sol1-match` L5. "240" may appear from `sol1-match` L4
  (as hours, with an `h` unit), never earlier.
- Number at every "where from": each spoken number below is listed as on-screen for its line. Shown == said.

## Scenes

**intro** (chapter "The question"; 1 line, 15 words, ≤ 6 s; figure from frame 0)
- Frame 0: a simple wall (light warm grey band) with two big faces side by side, violet at (620, 420) and orange at (1300, 420),
  r = 230, both reading 12:00. On "One runs fast": a violet ↻ arrow + tag `fast` over the left face; on "one runs slow": an orange ↺
  arrow + `slow` over the right. No numbers yet besides the face numerals.

**question** (no chapter; full question on screen by ~7 s)
- L1 faces shrink to a left column (centres (300, 320) and (300, 640), r = 130, both 12:00), question card on the right
  (x 600–1840, ≥ 48 px). Shown: `12-hour`, `noon`.
- L2 Mark-sweep `gains 2 minutes every hour` (violet) and `loses 1 minute every hour` (orange); tags `+2 min/h` / `−1 min/h` appear by
  the faces. Shown: 2, 1.
- L3 Mark-sweep `how many days` and `next show the same time`.
- L4 choice row `(A) 10  (B) 15  (C) 20  (D) 30  (E) 240` (≥ 56 px), each chip lighting as it's read.
- L5 name line; nothing new.

**asked** (no chapter, 2 lines)
- L1 the small faces tick forward 3 hours, one jump per hour (violet 12:00 → 1:02 → 2:04 → 3:06; orange 12:00 → 12:59 → 1:58 → 2:57)
  with an `hour 1 / 2 / 3` counter. These are the true-time-plus-drift readings.
- L2 goal card (green outline): "first time both faces show the same time". Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row visible.

**sol1** (chapter "Solution 1: track the gap"; key visual: a gap table + GapDial on the right)
- L1 chip "track the gap". Table at left (x 120–1000), columns `hours` | `fast` (violet) | `slow` (orange) | `gap` (green), ≥ 52 px.
  GapDial on the right at (1450, 430), r = 200, both markers at 12.
- L2 row `1 | +2 min | −1 min |` (gap empty). Violet marker steps to +2, orange to −1. Shown: 1, 2, 1.
- L3 gap cell `2 + 1 = 3 min`, green arc appears between the markers. Shown: 2, 1, 3.
- L4 green badge `+3 min every hour` beside the gap column (strong motion beat #1). Then rows `2 | +4 | −2 | 6 min` on "After two
  hours, six" and `3 | +6 | −3 | 9 min` on "After three, nine", the arc growing a step with each. Shown: 3, 2, 6, 3, 9.

**sol1-match** (no chapter)
- L1 a single face with a tiny sun at 12 (top) and a moon tag beside it: "5 in the morning" and "5 in the evening" both point the hour hand
  at the 5 (one face, the two labels). Shown: 12, 5.
- L2 GapDial: the arc sweeps in discrete steps to a FULL turn; the violet and orange markers land on the same spot (both at 12 on the gap
  dial; this is the gap dial, not a reading). Label `gap = 12 hours → match` (green). Small note under it: `gap < 12 h → different times`.
- L3 equation row 1: `12 \times 60 = 720` min. Shown: 12, 60, 720.
- L4 row 2: `720 \div 3 = 240` (the 3 labelled `min/h`) with a grey **`h`** unit chip on 240; a "hours, not days!" tag pops beside it (red-orange outline,
  not a trap ✗). Shown: 720, 3, 240.
- L5 row 3: `240 \text{ h} \div 24 = 10 \text{ days}`, `10 days` in success green, choice A chip lights green (strong motion beat #2,
  chime at the END of the line). Shown: 240, 24, 10, A.

**sol2** (chapter "Solution 2: think in days")
- L1 chip "work in days". A `per day` header on a right panel.
- L2 row `2 \times 24 = 48` min (violet), label "fast, per day". Shown: 2, 24, 48.
- L3 row `1 \times 24 = 24` min (orange), "slow, per day". Shown: 1, 24, 24.
- L4 row `48 + 24 = 72` min/day (green). Shown: 48, 24, 72.
- L5 `gap needed: 720 min`, then row `720 \div 72 = 10` days, green check. Shown: 720, 72, 10.
- L6 side note "pick this when the question asks in days: no converting at the end". No numbers.

**check** (chapter "Check the clocks"; the two faces big again, true time chip `day 10 · noon` at top)
- L1 chip `10 days = 10 \times 24 = 240 h`. Shown: 10, 24, 240.
- L2 under the violet face: `2 \times 240 = 480` min. Shown: 2, 240, 480.
- L3 `480 min = 8 h`; violet face jumps from 12:00 to **8:00**, readout `8:00`. Shown: 8.
- L4 under the orange face: `240 min = 4 h`, `12 − 4 = 8`; orange face jumps to **8:00**, readout `8:00`. A big `=` between faces.
  Shown: 240, 4, 12, 4, 8.
- L5 GapDial (small, between/below): `8 h + 4 h = 12 h` = one full turn (green arc closes). Shown: 8, 4, 12.

**traps** (chapter "Common traps"; one red-bordered trap card per choice, ✗ icon, the choice letter on the card)
- L1 card **B 15**: "fast clock alone": `720 \div 2 = 360` h. Shown: 15, 720, 2, 360.
- L2 same card: `360 \div 24 = 15` days; two mini faces at day 15 noon: violet **12:00** (right again), orange **6:00**
  (`lost 360 min = 6 h`), with a `≠` between them. Shown: 24, 15, 360, 6.
- L3 card **D 30**: "slow clock alone": `720 \div 1 = 720` h. Shown: 30, 720, 1, 720.
- L4 same card: `720 \div 24 = 30` days, and a second row `2 − 1 = 1` struck through with a red ✗ beside it (strike the WHOLE row,
  including the 1, so nothing false stands), note "opposite drifts → ADD: 2 + 1". Shown: 24, 30, 2, 1.
- L5 card **C 20**: "24-hour gap": `24 \times 60 = 1440` min. Shown: 20, 24, 60, 1440.
- L6 same card: `1440 \div 3 = 480` h, `480 \div 24 = 20` days; a mini timeline (days 0 → 30) with green ticks at days **10, 20, 30** labelled "match", and
  "first!" over 10. (Day 10 is no longer a secret here.) Shown: 3, 480, 20, 10, 20, 30.
- L7 card **E 240**: `240` with the grey `h` chip, arrow `\div 24` → `10 days`. Shown: 240, 24.
- L8 habit card (green outline): "1. Which way does each clock drift? 2. Finish in the units asked." No numbers.

**variant** (chapter "Your turn: a variant")
- L1 card "Your turn!" + `12-hour`, `noon`, two small faces at 12:00. Shown: 12.
- L2 tags `+4 min/h` (violet) and `−1 min/h` (orange) (line says "loses one", meaning one minute an hour), question "After how many days do they next match?". Shown: 4, 1.

**try2** pause card `<Countdown seconds={5}>`, variant card visible. No answer.

**variant-answer** (no chapter)
- L1 `4 + 1 = 5` min per hour (green). Shown: 4, 1, 5.
- L2 `gap needed: 720 min`, `720 \div 5 = 144` h. Shown: 720, 5, 144.
- L3 `144 \div 24 = 6` days, success green (chime at line end). Shown: 144, 24, 6.
- L4 under violet face: `4 \times 144 = 576` min. Shown: 4, 144, 576.
- L5 `576 min = 9 h 36 min`; under orange face: `144 min = 2 h 24 min`. Shown: 9 h 36 min, 144, 2 h 24 min.
- L6 `12{:}00 + 9 h 36 min = 9{:}36` and `12{:}00 − 2 h 24 min = 9{:}36`; both faces jump to 9:36, `=` between. Shown: 12:00, 9:36, 2:24.

**recap** (chapter "Recap")
- L1 card: "Opposite drifts → ADD the rates" (`2 + 1 = 3` min/h small under it).
- L2 card: "12-hour face → match when the gap = 12 hours", then "check your units: hours ÷ 24 = days".
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy clock watching!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"When do they match?"**
- Two big faces side by side, violet tagged `+2 min/h`, orange tagged `−1 min/h`, both reading 12:00 (the start), arrows ↻ / ↺.
  Never 8:00, never 10, no choice row, no captions.

## meta.json (step 7)
- **title**: `AMC 8 Practice: Two Clocks Drifting Apart — When Do They Match Again?` (69 chars)
- **description** (line 1, then 2–3 lines, then the chapter lines from `tts.py`):
  ```
  AMC 8 practice problem on a clock that gains time and a clock that loses time, solved with drift rates, a 12-hour cycle and converting hours to days. (Level 5 of 5)
  Two 12-hour clocks are set right at noon. One gains 2 minutes an hour, the other loses 1 minute an hour. When do they next show the same time?
  Vantee tracks the gap hour by hour, then solves it again in days, checks both clock faces, and explains every wrong choice.
  Then try the variant: a faster clock against the same slow one.
  ```
- **pinned_comment**: `Two 12-hour clocks are set right at noon. One gains 2 minutes every hour, the other loses 1 minute every hour. After how many days will they next show the same time? Comment your answer before you watch the solution!`
- `created`: 2026-11-18, `question_id`: `amc_practice_amc8_arithmetic_template:c1-545`, `posts`: [].
