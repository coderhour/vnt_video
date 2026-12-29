# Builder brief: 2026-12-24-minute-hand-fifty-ahead
Question `amc_practice_amc8_mixed_template:c1-651`. Badge "AMC 8-style · Level 4". Parent (NEAR, layout ideas only): `2026-12-01-mirror-hands-after-two`.
**Answer: 20 minutes (choice C, index 2). Variant answer: 40 minutes.** `verify.py` recomputes every number below. Lines are counted from 0 (L0).

Prompt (verbatim): At some time between 2:00 and 3:00, the minute hand of a clock is exactly \(50^\circ\) ahead of the hour hand, measured clockwise. How many minutes after 2:00 is it?
Choices: A \(15\), B \(18\), C \(20\), D \(22\), E \(25\) (correct_index 2)

Clock colors: minute hand green #0cc281, hour hand violet #7b61ff. Angles clockwise from the 12: minute hand 6t; hour hand 60 + t/2 (from 2:00), 150 + t/2 (from 5:00).

## Scenes
- **intro**: a bare clock ring WITHOUT numerals or ticks, OFF-scale: hands drawn 80 degrees apart (hour hand at 100, minute hand at 180), arc labelled 50°. "Off-scale" note not needed.
- **question**: card + the same bare sketch. L1 chip "between 2:00 and 3:00"; L2 clockwise arrow from violet to green, "50° ahead"; L3 "? minutes after 2:00"; L4 choice row.
- **asked**: L0 the clockwise arc from hour hand to minute hand; L1 both hands creep a little.
- **try1**: `<Countdown seconds={5}>`, card visible.
- **sol1-speeds** (same idea as the parent's sol1-speeds): L0 `360° ÷ 60 = 6°` per minute; L1 `30° ÷ 60 = ½°` per minute; L2 `6° − ½° = 5½°` gained per minute.
- **sol1-gain**: true clock with numerals at 2:00. L0 hands at 12 and 2; L1 gap 60° "behind"; L2 bar 60° + 50° = 110°; L3 `110 ÷ 5½ = 220 ÷ 11`; L4 badge **20 minutes (C)**;
  L5 the clock runs to 2:20, minute hand at 120°; L6 hour hand 60° → 70°, `120° − 70° = 50°`.
- **sol2**: a lead number line from −60 to 50 ("behind" / "ahead") beside a small clock. L1 `60° − 5° = 55°` per jump; L2 −60 → −5; L3 −5 → 0 → 50; L4 `2 × 10 = 20`; L5 "when to pick" chip.
- **traps**: small clock at each choice's time with its lead (see below).
- **variant**: card "between 5:00 and 6:00, 70° ahead"; no clock at the answer. **try2**: countdown.
- **variant-answer**: L0 5:00 clock, 5 numbers = 150° behind; L1 `150° + 70° = 220°`; L2 `220 ÷ 5½ = 440 ÷ 11`; L3 badge **40 minutes**; L4 number line −150, −95, −40, 15, 70 with 4 jumps.
- **recap**: L0 `5½°` per minute card; L1 `(catch up + lead) ÷ 5½`; L2 SignOff "Bye for now!".

## Traps
- L0: the lead only grows from 2:00 to 3:00 (−60° to 270°), so 50° happens once.
- A 15: no natural slip; hands at 90° and 67½°, lead 22½°, too early (L1–L2).
- B 18: hour hand frozen at 60°, 110 ÷ 6 ≈ 18⅓; real lead at 2:18 is 39° (L3–L4).
- D 22: hour hand moving 1° a minute, 110 ÷ 5; it moves ½° (L5–L6). Lead at 2:22 is 61° (may be shown on the card at L6).
- E 25: no natural slip; lead 77½°, too late (L7).

## Not on screen early
No clock at 2:20, no 110°, no starting gap of 60° before sol1; 20 only at sol1-gain L4; no 5:40 clock, 220° or 40 before variant-answer.

## Thumb
Chip "AMC 8 Practice". Hook: **"Race the Hour Hand"** Figure: the bare off-scale clock with a 50° arc. No numerals, no time.

## As built
- Pre-pause scenes (intro, question, asked, try1) use a bare off-scale ring (hands 100 deg / 180 deg, arc labelled 50 deg); question/asked/try1 show card + choices + sketch.
- sol1-speeds uses a generic clock at 12:00 (no 2:00 head start). sol1-gain: 60 + 50 bar, `110 ÷ 5½ = 220/11`, answer row + green choice C, then the 2:20 check (minute 120, hour 60 -> 70).
- sol2: number line -60 .. 50 with two +55 jumps and a small clock below (no 10-minute-clock card); traps: L0 lead-line from 2:00 to 3:00, then A/B/D/E cards with mini clocks (2:15, 110/60 frozen-hour sketch, 2:18, 2:25).
- variant-answer L4: number line -150, -95, -40, 15, 70 (4 jumps). Thumb: "Race the Hour Hand", bare clock + 50 deg arc.
- After review: try1 clock is larger with the 50 deg arc; sol1-speeds L2 runs both hands with the gap shaded; "time = 20 minutes" stays until 120 - 70; trap D has a 2:22 clock (hour hand 82 deg wrong, then 71 deg real); variant-answer L4 chip carries "40 minutes"; recap formula starts with "minutes =".
