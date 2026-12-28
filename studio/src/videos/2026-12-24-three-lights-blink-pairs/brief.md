# Build brief: 2026-12-24-three-lights-blink-pairs (parent `2026-12-01-buses-leave-in-pairs`, TWIN)

Question `amc_practice_amc8_number_theory_template:c1-369`. Answer **70** (choice C, index 2). Variant answer **27**.
Prompt (verbatim): "Three lights blink every \(4\), \(5\) and \(6\) seconds, and all blink at time \(0\). From \(1\) second to \(600\) seconds,
at how many moments do exactly two of the lights blink?"
Choices A–E: 10, 60, 70, 90, 100.
Reuse the parent's Composition scene by scene; lines below are 1-based. **Key differences from the parent:** lights, not buses (no clock times);
the window starts at 1, so time 0 is NOT counted and pair counts have no "+ 1"; block = 60 seconds, 10 blocks.

## Look
The parent's schedule board becomes a light board: three bulbs, "every 4 s" teal #0cc281, "every 5 s" violet #7b61ff, "every 6 s" amber #f59e0b.
A blink = bulb glows. Voice says "the four-second light" (later just "four and five"), so label each bulb "4 s", "5 s", "6 s".
Pair moment = two stacked dots in the two colours; all-three moment = tall gold marker with three dots.

## Not on screen before
- 60 (outside its chip): sol1-lcm L2. 10 blocks: sol1-lcm L4. 20, 40: sol1-lcm L2. 12, 24, 36, 48: sol1-block L3–L4. 30: L5. 7: L7.
- 70 as the answer, ✓ on C: sol1-block L8. 50, 100 (outside its chip): sol2 L2, L3.
- Pre-pause: no timeline, no ticks, no live second counter (a real-time blink loop would give away the pattern).
- Variant: 120, 24, 30, 40, 9, 27, 36 only in variant-answer.

## Scenes
- **intro** (parent intro): frame 0 = the light board; two bulbs flash, the third stays dark, on "Blink, blink, dark!". Pill "2 of 3?".
- **question**: board left, prompt card right, chips A 10 · B 60 · C 70 · D 90 · E 100, up by frame 240. L2 rows 4, 5, 6 pulse, "all blink at time 0";
  L3 highlight "1 second to 600 seconds", "exactly two"; L4 chips pulse.
- **asked**: L1 icon row two lit bulbs + one dark; L2 chip "time 0" crossed off, chip "we count: 1 s … 600 s". The question, choices and board stay on screen.
- **try1**: as parent.
- **sol1-lcm** (instead of the parent's prime factors): L1 light board (all three blink), then chips 4, 5, 6 "all divide ?"; L2 row 20, 40, 60 with ticks for 4 and 5, then 6: ✗ ✗ ✓;
  L3 chip "every 60 seconds"; L4 long timeline 0 → 600, all-three markers every 60, `600 ÷ 60 = 10`, "10 blocks". Marker at 0 is faded (not counted).
- **sol1-block** (parent sol1-block, timeline 0 → 60): L1 chip `LCM(4, 5) = 20`; L2 pair markers 20, 40, "× 2"; L3 chip `LCM(4, 6) = 12`;
  L4 markers 12, 24, 36, 48, "× 4"; L5 marker 30, chip `LCM(5, 6) = 30`, "× 1"; L6 gold end markers, every pair marker ✓;
  L7 `2 + 4 + 1 = 7 per block`, `7 × 10 = ?`; L8 `70` green, chip C ✓, chime at line end.
- **sol2** (three pair-list columns): L1 `600 ÷ 20 = 30`; L2 `600 ÷ 12 = 50`, `600 ÷ 30 = 20`; L3 `30 + 50 + 20 = 100`, all-three moments flash gold in
  every column; L4 `600 ÷ 60 = 10`, one gold marker with three arrows into the columns; L5 `3 × 10 = 30`; L6 `100 − 30 = 70`; L7 parent's "when to use it" pill.
- **traps** (red cards, trap chip lit): L1 E `30 + 50 + 20 = 100`. L2 D `100 − 10 = 90`. L3 gold marker with three arrows, "in 3 lists → take away 3 times".
  L4 B `100 − 40 = 60`, "one time too many". L5 A three lit bulbs, "10 moments: all three".
- **variant** / **try2**: new board "every 6 s / 8 s / 10 s", chip "1 to 360 seconds", pill "exactly two: how many moments?".
- **variant-answer**: L1 `LCM(6, 8, 10) = 120`, `360 ÷ 120 = 3 blocks`; L2 timeline 0 → 120, chip "24", four markers (24, 48, 72, 96), end marker gold;
  L3 chips "every 30 s" × 3 (30, 60, 90), "every 40 s" × 2 (40, 80); L4 `4 + 3 + 2 = 9`, `9 × 3 =` blank; L5 `27` green, chime at line end;
  L6 `15 + 12 + 9 = 36`, `3 × 3 = 9`, `36 − 9 = 27`.
- **recap**: L1 card "Two lights meet at every common multiple."; L2 card "All-three moments sit in 3 pair lists → take away 3 times.";
  L3 SignOff text "Keep your eyes open!".

## Traps in one line each
A 10: only the all-three moments (bank note) · B 60: 100 − 40, taken away four times (our story, "what you'd get if") · D 90: all-three moments
taken away once (bank note) · E 100: nothing taken away (bank note).

## Off-scale
Nothing is measured before the pause; timelines (to scale) appear only from sol1-lcm L4 on.

## Thumb
Chip "AMC 8 Practice", hook **"Blink, Blink, Dark?"**. Figure: the three bulbs with labels "4 s", "5 s", "6 s", two glowing, one dark.
No 60, no 70, no timeline, no choices.
