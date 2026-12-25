# Builder brief: 2026-12-24-clock-angles-in-sevens

Question `amc_practice_amc10_algebra_template:c7-012` (AMC 10, level 4). Answer **C, 50**. Choices A 25, B 26, C 50, D 51, E 100.
Variant (multiples of 9, same times): **39**. 55 lines. `verify.py` asserts every number. Hook: trap-first (as assigned). Sign-off: "Keep exploring!".
Lines below are 0-based (L0 = first line of the scene), matching `at(scene, i, t)`. `caption_digits` is on; three lines have a `captions` override: if TTS forces a reword, update that key too.
Near-twins, keep the look different: `2026-10-30-clock-whole-angles` (AMC 8, only "even minutes", 1:00–1:59), `2026-12-21-hands-almost-touch`
(meetings + leftovers), `2026-11-29-clock-camera-snaps` (tick counting). This video's own visuals: **the 360-spot lead ring** and **the mirror**.

## Figures (both to scale; angles measured clockwise from the top; x = cx + R sin a, y = cy − R cos a)
- **Clock**: minute hand green #0cc281 (0.82 R, thin), hour hand violet #7b61ff (0.55 R, thick). t minutes after noon: hour = t/2°, minute = 6t° (mod 360).
  12 hour marks; numbers 1–12 on the dial except in the mirror scene. Never tween the hands through times nobody names: cut or fade.
- **Lead ring** (a separate object, NOT a clock: no hands, no 1–12): 360 tiny grey spots, spot a at angle a. Label 0 at top, 90, 180, 270 outside.
  Suggested centre (560, 430), R 310. Coloured spots r ≈ 7. The marker hops 11 spots per jump. Title "lead (degrees)".
- Times and exact hands: 10:08 → hour 304, minute 48 (angle 104, not a multiple of 7: neutral). 4:22 → hour 131, minute 132.
  5:40 → hour 170, minute 240 (angle 70). 6:20 → hour 190, minute 120 (angle 70). 6:34 → hour 197, minute 204 (lead 7). 5:26 → hour 163, minute 156 (lead 353, angle 7). 6:00 → hour 180, minute 0.

## Global rules
- Never show 50 as a result, or highlight C, before sol1-count L4. The choice row stays neutral until then. No running "hits" counter that reaches 50/51.
- No ring, "lead", "11", "5½", or "two spots" before the try1 pause. The intro mirror is a hint only: draw the empty mirror frame, no reflected time, no "×2".
- 39, the word "once" for 180, and 6:00 do not appear before variant-answer.
- "Lead" = how far the minute hand is AHEAD (clockwise), 0 to 359. "Angle" = the smaller one, 0 to 180. Never swap the words on screen.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. Answer chimes at the END of the line.

## Scenes
**intro** (chapter "The question"): frame 0: clock at 10:08, centre (620, 430), R 300; an empty mirror frame to its right. On "twenty-five" a red chip "25?" pops, on "wrong" it is struck.

**question**: clock moves left (centre (330, 400), R 210). Full prompt card on the right visible at L0 (so by ~8 s), choice row under it from L1.
L1 highlight "between noon and midnight" + "not counting noon and midnight"; L2 highlight "smaller angle", "whole number of degrees", "multiple of 7"; L3 each chip pulses as said.
Card text: "At how many whole-minute times between 12:00 noon and 12:00 midnight (not counting noon or midnight) is the smaller angle between the hour hand and the minute hand a whole number of degrees that is a multiple of 7?"

**asked**: L0 row "7°, 14°, 21°, …" in green and "10½° ✗" in red (do not say or imply it is a clock time). L1 straight-line sketch labelled 180°, "smaller angle ≤ 180°".

**try1**: question card + choices + `<Countdown seconds={5}>`.

**sol1-lead** (chapter "Solution 1: jumps around a ring"): clock left, rows right.
L0 "minute hand: 6° per minute", "hour hand: ½° per minute" (hand colours). L1 `6 - \dfrac12 = 5\dfrac12` "lead per minute"; clock shows a small green arc from hour hand to minute hand labelled "lead".
L2 `5\dfrac12 \times \text{odd} = \ldots\dfrac12` with red ✗; examples 1 → 5½, 3 → 16½. L3 `2 \times 5\dfrac12 = 11` → pill "+11° every 2 minutes".

**sol1-ring**: L0 ring draws, "360 spots". L1 marker at 0 (12:00), hops to 11 (12:02), 22 (12:04), 33 (12:06), leaving green dots; then hop faster through the rest of lap one, last stop 352.
L2 row `33 \times 11 = 363 = 360 + 3`; the marker hops 352 → 3 across the top (zoom inset of spots 0–12 so 3 vs 0 vs 11 is readable). L3 pulse spot 3 "new!", then "same spot twice?" in violet.

**sol1-once**: ring stays left, right panel builds.
L0 "same spot twice → jumps × 11 = full laps = multiple of 360". L1 `360 = 2\cdot2\cdot2\cdot3\cdot3\cdot5`, "no 11 inside" → "jumps = multiple of 360".
L2 `360 \times 2 \text{ min} = 720 \text{ min} = 12 \text{ h}` → "midnight ✗ (not counted)". L3 stamp "no repeats", spot 0 greyed out. L4 "359 times ↔ 359 spots (1 to 359)"; the whole ring (except 0) fills green, pill "each spot once".

**sol1-count** (hold 1.2): ring back to grey, all spots.
L0 spot 7 lights, mini clock 6:34 with "7° ahead". L1 spot 353 lights, mini clock 5:26 with "7° behind", row `360 - 353 = 7`.
L2 row `7, 14, 21, …, 175`, `175 = 25 \times 7`, "25 angles"; right-half spots 7, 14, …, 175 light. L3 mirrored left-half spots 353, 346, …, 185 light in violet; one faint horizontal link between a pair (e.g. 70 and 290).
L4 `25 \times 2 = 50`, choice C turns green, Answer badge, chime at end.
Careful: left-half lit spots are 360 − 7k, NOT multiples of 7.

**sol2-hop** (chapter "Solution 2: one degree at a time"): no ring; clock + rows.
L0 "goal: lead = 1°". L1 `11 \times 131`. L2 `= 1441 = 4 \times 360 + 1`. L3 `131 \times 2 = 262 \text{ min} = 4{:}22`. L4 clock at 4:22, hour 131°, minute 132°, zoom inset of the hand directions to show the 1° gap (hands are nearly on top of each other), "lead 1° ✓".

**sol2-all**: L0 pill "wait 262 min → lead +1°". L1 small loop icon "12 h later: same clock face". L2 a staircase / chain 1 → 2 → 3 → … → 359, each arrow "+262 min".
L3 two rows matched one to one: "360 leads (0 to 359)" ↔ "360 even minutes (720 ÷ 2)".

**sol2-mirror** (hold 1): two clocks with hour MARKS ONLY (no numerals, so the reflection is honest), centres (560, 420) and (1360, 420), R 260, vertical mirror line at x = 960.
L0 left 5:40, then the exact reflection fades in on the right, label 6:20. (Real reflection x → 1920 − x: hour 170 → 190, minute 240 → 120.) L1 both arcs labelled 70°, "minute hand ahead" / "hour hand ahead". L2 row `25 \times 2 = 50` and pill "use it to find the times".

**traps** (chapter "Common traps"): red-edged cards, two at most on screen at once.
L0 A 25: "5:40 ✓, 6:20 forgotten". L1 B 26: `25 + 1 = 26`, "0° only at noon and midnight". L2 D 51: `50 + 1 = 51`, "noon is not counted".
L3 D 51 again: mini ring with 7, 14, …, 357 lit all the way round, `357 = 51 \times 7`. L4 spot 357: `360 - 357 = 3`, "3° is not a multiple of 7 ✗".
L5 E 100: `50 + 50 = 100`, "24 hours, not 12".

**variant** (chapter "Your turn: multiples of nine"): question card only, "9" big; L1 "a twist?" No choices, no ring.
**try2**: same card + `<Countdown seconds={5}>`.
**variant-answer**: L0 ring, "leads 1 to 359: once each". L1 `9, 18, …, 180`, `180 = 20 \times 9`, "20 angles". L2 "9 to 171: 19 angles × 2 spots", both halves light. L3 spot 180 at the bottom lights alone (amber), mini clock 6:00, "1 spot".
L4 `19 \times 2 + 1 = 39`, badge, chime at end.
**recap** (chapter "Recap"): L0 full green ring, "11 and 360: no common factor → every spot, no repeats". L1 "count spots: most angles have 2" with the linked pair 70 / 290. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Think it's 25?"**, 25 in red. Figure: the big clock at 5:40 (numerals on), the 70° wedge between the hands shaded and labelled "70°". No mirror, no 50, no "×2", no choice row.

Title: "Clock Angles in 7s: How Many? | AMC 10 Clock Problem" (52 chars). Pairs considered:
1. that title + "Think it's 25?": chosen, because the title holds the searched words and the thumb adds the trap without repeating any of them.
2. "Noon to Midnight in 7° Steps | AMC 10 Clock Problem" + "Not 25!" (runner-up; "steps" suggests the hands move by 7°).
3. "Hold This Clock Up to a Mirror | AMC 10 Clock Angles" + "25 or 26?" (gives away solution 2).
4. "5:40 and 6:20 Share a Secret | AMC 10 Clock Angles" + "Same angle?" (hides the question).
5. "359 Clock Angles, No Repeats | AMC 10 Clock Problem" + "How many 7s?" (gives away solution 1).
