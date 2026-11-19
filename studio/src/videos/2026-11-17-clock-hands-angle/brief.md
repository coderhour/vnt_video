# Builder brief: 2026-11-17-clock-hands-angle

Question `amc_practice_amc8_geometry_template:c1-175` (AMC 8-style, difficulty 5). Answer **165** (choice D, index 3).
`narration.json` and `verify.py` are the contract (`python3 verify.py` must print "all checks pass"). The bank has **no
figure**: draw the clock yourself from the geometry below.

## Clock geometry (use everywhere)

- One reusable `<Clock>` component: face, 12 hour ticks + numerals 1–12 (≥ 48 px), center dot.
  Suggested: center (560, 450), radius 330 (stays above y ≈ 860; right panel x ≈ 1000–1880 is free for text/equations).
- Angles θ are degrees **clockwise from 12**. Screen point: `x = cx + r·sin θ`, `y = cy − r·cos θ` (screen y down).
- At m minutes after h:00: hour hand θ = 30h + m/2, minute hand θ = 6m. **Always draw the hour hand with this drift**,
  never exactly on the 7 or 8.
- Answer time m* = 90/11 ≈ 8.18 min:
  - hour hand at 7:m* = 214.09°, hour hand at 8:m* = 244.09° (exactly 30° apart)
  - mirror line: near end 229.09° (between the 7 and the 8), far end 49.09° (between the 1 and the 2)
  - minute hand = 49.09° = the far end
  - angle from minute hand to each hour hand = 165° (7:m* clockwise gap 165; 8:m* clockwise gap 195 = 360 − 165)
- Trap A config: m = 450/11 ≈ 40.9 min (about 7:41): minute hand at 245.45°, hour hands 230.45° / 260.45°, angle 15.
- Variant (5:m and 8:m) m = 30/11 ≈ 2.73: hour hands 151.36° and 241.36° (90 apart), near end 196.36° (between 6 and 7),
  far end 16.36° (between 12 and 1) = minute hand; angle 135. **Nothing about 135 / 90 / 45 on screen before `try2` ends.**

Colors: hour hand at 7:m = primary `#0cc281`, hour hand at 8:m = secondary `#7b61ff` (keep these two colors for "7" and "8"
everywhere: hands, equation rows, labels), minute hand = text `#333333`, mirror line dashed grey/amber, the answer arc
success `#21c45d`, traps red `#ef4343`.

**Never show the minute hand at its true position before `sol1-end` line 2** (it leaks the far-end insight). Before that,
show a faint dashed minute hand with a "?" or none.

## Scenes (line numbers are 0-based; list = what the screen must show)

### intro (1 line) — hook, real-world setup
- Frame 0: two clocks side by side (small, e.g. radius 200), left labelled "just after 7:00", right "one hour later".
  Hour hands drawn at 214.09° / 244.09°; minute hands **hidden or "?"** (see rule above). No numbers besides clock numerals.

### question (5 lines)
- Full question card by ~8 s (line 0 start): prompt text with KaTeX `m`, plus the choice row
  (A) 15 (B) 30 (C) 150 (D) 165 (E) 180. Keep the two small clocks (minute hand "?").
- L0: highlight "m is between 0 and 30". L1: highlight "m minutes after 7:00". L2: "m minutes after 8:00", "the same".
  L3: "What is that angle, in degrees?". L4: pulse each choice as it's read (15, 30, 150, 165, 180).

### name (1 line): "Hi, I'm Vantee." — keep question card up.

### asked (2 lines)
- L0: on both clocks, a ghost minute hand with "?" in the SAME direction on both (same m → same minute hand). Text: "same m → same minute hand".
- L1: arrow/label on hour hands "a bit past 7" → "a bit past 8". Goal pill: "Find the angle both times share".

### try1 (pause, hold 5): `<Countdown seconds={5}>`, question + choices still visible.

### sol1-facts (3 lines) — chapter "Solution 1: The mirror line"
- One big clock. L0: show "360° ÷ 12 = 30°", highlight one 30° wedge between two marks.
- L1: hour hand sweeps one mark; label "1 hour → 30°".
- L2: text "8:m hour hand = 7:m hour hand + 30°".

### sol1-overlay (4 lines) — the key visual
- L0: draw BOTH hour hands on one clock (green at 214.09°, purple at 244.09°) + dashed "?" minute hand. Labels "7:m", "8:m".
- L1: two equal-length "?" arcs from the "?" minute hand to each hour hand, text "equally far from both".
- L2: dashed mirror line through the center at 229.09° ↔ 49.09° (full diameter). Mark the 30° wedge between hour hands
  split into "15°" and "15°" (both labels shown).
- L3: text "equally far ⇔ on the mirror line".

### sol1-end (3 lines)
- L0: dot/label "near end" at 229.09° (between 7 and 8); tint the left half of the dial (6→12 through 9) lightly; "left half".
- L1: tint the right half (12→6 through 3) and label "0–30 min: minute hand here"; the near end gets a red ✗.
- L2: the minute hand swings in solid at 49.09° on the "far end" (between 1 and 2). Label "far end".

### sol1-answer (5 lines) — the aha
- L0: highlight the diameter far end → near end, label "180°".
- L1: arc 15° between the near end and the 7:m (green) hand, label "15°".
- L2: row "180° − 15° = 165°", then the 165° arc (success green) from the minute hand to the 7:m hand; Answer chip "165°" at the END of the line (chime after the spoken number).
- L3: mirror: 15° past the near end to the 8:m (purple) hand; the 165° arc from the minute hand to the 8:m hand the other way; "Choice D" check.
- L4: text "We never needed m!"

### sol2-rates (3 lines) — chapter "Solution 2: Chase the hands"
Clock small on the left, equation rows on the right (one idea per row, ≤ x 1880, `\dfrac`):
- L0: "measure clockwise from 12" (arrow on the dial).
- L1: `360° ÷ 60 = 6° \text{ per min}` (minute hand).
- L2: `30° ÷ 60 = \tfrac12° \text{ per min}` (hour hand). (Use `\dfrac{1}{2}` so it stays ≥ 48 px.)

### sol2-gaps (5 lines)
- L0: row (green) `7 × 30 = 210`, then `\text{hour} = 210 + \dfrac{1}{2}m`.
- L1: row `\text{minute} = 6m`, then `\text{gap}_7 = 210 - 5\tfrac12 m` (show the subtraction row
  `210 + \tfrac12 m - 6m = 210 - 5\tfrac12 m` first).
- L2: row (purple) `8 × 30 = 240`, `\text{gap}_8 = 240 - 5\tfrac12 m`.
- L3: brace between the two gap rows: "always differ by 30".
- L4: on the dial: one gap drawn clockwise, the same angle the other way round (two arcs, one dashed), text "measured the other way round".

### sol2-solve (7 lines)
- L0: text "both ways round = 360°", row `(210 - 5\tfrac12 m) + (240 - 5\tfrac12 m) = 360`.
- L1: row `210 + 240 = 450`.
- L2: rows `5\tfrac12 m + 5\tfrac12 m = 11m`, `450 - 11m = 360`.
- L3: rows `11m = 90`, `m = \dfrac{90}{11} \approx 8.2` and a check "0 ≤ m ≤ 30 ✓". (The voice says "just over eight"; screen may show ≈ 8.2.)
- L4: row `5\tfrac12 m = \dfrac{1}{2}(11m) = \dfrac{1}{2}(90) = 45`.
- L5: row `210 - 45 = 165` + Answer chip "165°" (chime at end of line). Optional small check `240 − 45 = 195 = 360 − 165` (not spoken; OK to omit).
- L6: text "Pick it when you need the time".

### traps (6 lines) — chapter "Common traps", red cards, one per choice, each card shows the number + its source
- L0: card A "15": mini dial with mirror line and hour hand, the 15° wedge highlighted; "a step, not the answer".
- L1: mini dial at ≈ 7:41 (trap A config above): minute hand on the near end, hour hands 15° either side; label "after half past ✗". (No "41" needed on screen since it isn't spoken; a label "past :30" is fine.)
- L2: card B "30": the 30° wedge between the two hour hands; "how far the hour hand moved".
- L3: card C "150": clock at exactly 7:00 (hour hand ON 7, minute ON 12), 5 marks highlighted, `5 × 30 = 150`.
- L4: clock at exactly 8:00, 4 marks, `4 × 30 = 120`, `150 ≠ 120 → m ≠ 0`.
- L5: card E "180": the full diameter through the minute hand, the forgotten 15° circled; `180 − 15 = 165`.
  (Strike only the "180" chip, not a true equation.)

### variant (2 lines) — chapter "Your turn"
- Card: "m minutes after 5:00 and after 8:00, 0 < m < 30, same smaller angle. What is it?" Clock with hour hands at
  151.36° (5:m, green) and 241.36° (8:m, purple), minute hand "?". Do NOT draw the mirror line or any angle label yet.

### try2 (pause, hold 5): `<Countdown seconds={5}>`, variant card visible.

### variant-sol (4 lines)
- L0: `3 × 30 = 90`, the 90° wedge between the hour hands.
- L1: mirror line at 196.36° ↔ 16.36°, "45°" and "45°".
- L2: near end (between 6 and 7) on the left half ✗; minute hand swings in at 16.36° (far end, between 12 and 1).
- L3: row `180° − 45° = 135°`, Answer chip "135°" (chime at end of line).

### recap (3 lines) — chapter "Recap"
- L0: card "Same minutes, same angle → minute hand equally far from both hour hands".
- L1: clock with both hour hands + mirror line; "pick the end, measure from there".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Same angle twice?"**
- Figure: two big clocks side by side, "7:??" and "8:??" under them, both with drifted hour hands (214° / 244°) and a
  "?" angle arc; minute hands shown as "?" or the same dashed direction on both. No 165, no mirror line, no choices.

## meta.json

- title: `AMC 8 Practice: Clock Hands Angle Problem — Same Angle Twice?`
- description:
  ```
  AMC 8 practice problem on the angle between clock hands, solved with a mirror line and with hand speeds. (Level 5 of 5)
  At m minutes after 7:00 and m minutes after 8:00, the hands make the same angle. What is it?
  See a picture trick that skips the algebra, then the equation way, the four tempting wrong answers, and a variant to try yourself.

  <chapter lines from tts.py>
  ```
- pinned_comment: `The hands of a clock make the same smaller angle at m minutes after 7:00 and at m minutes after 8:00 (m between 0 and 30). What is that angle? Comment your answer before you watch the solution!`
- created `2026-11-17`, question_id `amc_practice_amc8_geometry_template:c1-175`, posts `[]`.
