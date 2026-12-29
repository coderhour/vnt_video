# Build brief: 2026-12-24-marked-teeth-reunion
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-370` (level 4). Answer **80** (choice C, index 2). Variant (15 and 24 teeth, 6 turns a minute) answer **50 seconds**.
Nearest: `2026-12-01-three-gears-marks-home`: NEAR (three gears; here two, and the speed is given for the big one). Reuse its gear drawing and tooth counter.
Siblings: `2026-12-24-marked-teeth-two-minutes`, `2026-12-24-marked-teeth-hundred-turns` (how MANY meetings; here when is the first).
Prompt (verbatim): "Gear A has \(16\) teeth and gear B has \(28\) teeth, and they touch. A marked tooth on each gear is touching the other marked tooth now. Gear B makes \(3\) full
turns every minute. How many seconds pass before the marked teeth touch again?" Choices A–E: 20, 40, 80, 140, 160. No bank figure.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene. Px on 1920×1080, y down, stage above y ≈ 860. Shown == said:
no extra numbers. Choice row and prompt card on by ~8 s. try1 / try2: PauseCard, `<Countdown seconds={5}>`, question and figure stay.

## Figure
Two meshing gears side by side: A pitch radius 160 px (16 teeth, violet `#7b61ff`), B 280 px (28 teeth, green `#0cc281`), same tooth size, exact tooth counts, letters A and B in the hubs.
They turn in OPPOSITE directions. Marked teeth orange with a dot; meeting spot = a thin ring between the gears. After n teeth A has turned n/16, B n/28.
The marks are together only at n = 0, 112, 224. Variant: A 150 px (15 teeth), B 240 px (24 teeth); together at 0, 120.

## Not on screen before
- Pre-pause: at most half a turn of B in all, no clock, no tooth counter, never a second meeting.
- `sol1-multiple` L2: 112. `sol1-multiple` L3: "4 turns of B". `sol1-time` L3: 80 as the answer, ✓ on C. `variant-answer` L1: 120 last in the list. `variant-answer` L4: 50.

## Scenes
- **intro**: marks touching at frame 0, then they part.
- **question**: back at the start. L2 labels 16, 28. L3 marks pulse. L4 "3 turns every minute" on B. L5 "seconds" highlighted. L6 chips pulse in order.
- **asked**: L1 ring at the spot. L2 "turns per minute" → "seconds".
- **sol1-teeth**: L1 zoom on the spot, teeth pass in pairs. L2 one shared counter bar. L3 chips "A: every 16", "B: every 28". L4 "smallest multiple of both".
- **sol1-multiple**: L1 row 28, 56, 84, each ✗ (B's mark at the spot, A's not). L2 112 ✓, `7 × 16`. L3 `4 × 28`, four turn icons of B.
- **sol1-time**: L1 `60 ÷ 3 = 20` s per turn. L2 `4 × 20 =`. L3 `= 80 s`, C green ✓, chime at line end; the marks touch.
- **sol2**: a table "turns of B | turns of A". L1 gears stop after one turn of B. L2 B's mark away from the spot, greyed. L3 `28 = 16 + 12`. L4 `12/16 = ¾`, row 1 → 1¾.
  L5 rows 2 → 3½, 3 → 5¼. L6 row 4 → 7, green, marks at the spot. L7 `4 × 20 = 80`. L8 tip pill. Gear A's drawn mark must match each row.
- **traps**: L1 A 20: gears after 1 turn of B, A's mark ¼ turn short of the spot. L2 B 40: A's mark on the far side. L3–L4 D 140: `7 × 20 = 140`, the 20 s tag belongs to B.
  L5 E 160: time strip 0–160 s, meetings at 80 and 160, the first ringed.
- **variant-answer**: L1 row 24, 48, 72, 96, 120. L2 120 ✓ "multiple of 15"; `5 × 24 = 120`. L3 `60 ÷ 6 = 10`, `5 × 10 =`. L4 `= 50 s` green.
- **recap**: L1 "smallest common multiple of the teeth". L2 teeth → turns → seconds, all for one gear. L3 `<SignOff text="Keep those wheels turning!" />`.

## Traps
140 = A's turns at B's time (bank note). 160 = second meeting (bank note). 20 = one turn of B. 40 = two turns of B.

## Thumb
Hook **"Next High Five?"** (last word red). The two gears with the marked teeth a little apart, "16" and "28". No 112, no seconds, no turns.

## As built (Composition.tsx)
Own gear drawing (`GearBodies`/`Gears`, n = teeth passed; A turns n/16, B n/28 opposite ways; marked tooth = amber tooth + dot, bigger when the figure is small). Meeting spot ring appears from `asked` L1.
sol1-multiple: gears step to 28/56/84 (✗ each), 112 (✓, green ring); 4 turn icons. sol2: table is horizontal (turns of B / turns of A, 4 columns) because `\dfrac` mixed numbers are tall; the two gear layers cross-fade at L3.
traps: figure on the right at n = 28 / 56 / 0→112; E = time strip 0, 80, 160. Variant: text rows + gears (15, 24), no chips. Thumb "Next High Five?" (A, B, hubs 16 / 28, marks apart).
Review changes: sol1-time turns B four full turns (0→112) up to "eighty"; each full-turn step takes 36 frames, ✗ when the gears stop; traps D starts from the marks together (a cut, no backward spin); turn icons are anticlockwise like B.
