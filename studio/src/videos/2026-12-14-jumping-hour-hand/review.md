# Review: 2026-12-14-jumping-hour-hand (Opus, independent)

**Math: OK.** Re-solved blind: hour h, hour hand fixed at 30h°, minute hand sweeps [0°, 360°) once, two targets 30h ± 90°
→ 2 per hour, 12 hours → **24 (D)**; boundaries are half-open, and 12:00 is 0°, so nothing is double-counted or lost.
Variant (opposite): one target 30h + 180° → **12**. `verify.py` passes (same 24-time list as sol2 L7). Trap stories are
true as spoken: normal clock = 11 overtakes in 12 h → 22; 11×1 = 11; 24−1 = 23 (12:00 is 0°, so there is nothing to
remove); normal clock for a whole day = 44. The hook is true (2:59 ≈ 66°, 3:00 = 90°).
**No leak:** 24 first appears at sol1-count L5 (L4 shows only `12 × 2`), no spots or ✓ before the pause, the variant
card shows only the hour hand on 2, 12 first shows at variant-answer L5. There are no lengths, so there is nothing
off-scale. Intro 6.7 s, question card + chips at ~7 s, total 4:48, chapters match the timeline (each ≥ 10 s), title is
60 chars, and the thumb hook shares no word with the title. meta.json is valid; pinned_comment is present.
Builder's unchecked items: I checked them. The sol2 L7 chips (3:00 / 3:30 / "half an hour apart" / "2 per hour" / "24 in all") are clear
of the table rows and don't overlap. The thumb is fine except for item 4.

## Fixes

1. **MUST: sol1-hour L4–L5, the two right-angle markers merge into one smudge.** `RightMark a1=90 a2=0` and
   `a1=90 a2=180` (m=40) sit at the hub on both sides of the hour hand and read as one 40×80 amber box straddling it
   (frames ~2515–2740). They also stay on during the L5 replay while the minute hand is at non-right angles (e.g.
   3:10), so the picture "says" right angle when there isn't one. Fix in `SolHour`:
   - L4: keep both markers but give them `end={L5}`, and draw them where they read: `m={56}` for the 12-side one, and
     the 6-side one only from `wf(scene, 3, 'six', 0, 4)` (already so). If they still touch, keep only the dashed arcs
     + rim spots in L4 and drop the hub marks.
   - L5: show each mark only while the hand is on it: `<RightMark a1={90} a2={0} start={wf(scene, 4, 'at three')} end={L5 + 105} m={56} />`
     and `<RightMark a1={90} a2={180} start={t30} end={t30 + 40} m={56} />`, so each square corner appears with its
     ✓ chip and disappears when the minute hand moves on.

2. **NICE: traps B·22 (L1–L3) and E·44 (L8), the "normal clock" has no minute hand.** `<Clock … smooth hour=…>` gets no
   `minute`, so the viewer sees only the hour hand creeping, plus green flashes at the 11 overtakes. The line says
   "the minute hand laps it", but there's no hand to watch. Fix B: add `minute={kf([[S, 0], [E, 4320]])}` (12× the hour
   hand's 360°, so it overtakes exactly 11 times; the flashes stay). Fix E: the 720° hour spin with no minute hand is
   pure decoration, so drop the spin (`hour={[[0, 0]]}`, `minute={kf([[0, 0]])}`) and keep the "normal clock: a whole
   day" label, or add `minute` at 12× the hour hand's angle the same way.

3. **NICE: sol2 L3 label wraps, leaving "mark" alone on line 2** (x 880, w 980, 50 px). Shorten it to
   `4 o'clock: hour hand on the 20 mark` (same size), or set `w={1000}` and check that it fits on one line before x ≈ 1880.

4. **NICE: thumb, the minute hand is ~2° off the 12** while the amber square claims an exact 90°. Set the thumb's minute angle to
   exactly 0° (the square and the 3:00 reading then agree). The hook "Stuck on the 3?" reads well at phone size; there's
   no answer, counter or times on it.

5. **NICE: recap L3 sign-off is close to the twins.** "…catch a square corner yourself" echoes clock-camera-snaps ("catch
   that right angle yourself") and clock-right-angles ("hunt for a square corner"). Suggested line (needs TTS):
   "Find a clock with a jumpy hand, and count its corners in an hour. Happy clock spotting!"

6. **NICE (publishing note, no edit): space this video away from `2026-11-29-clock-right-angles`.** Both hooks open on
   "at three (o'clock) … right angle / square corner", and that video lists 24 as a wrong choice while 24 is the right
   answer here. A viewer who watches both back to back may be confused. No copied scenes or wording from
   hands-55-twice / hands-wider-seventy / clock-right-angles (they use catch-up rates and 5½°/min; this one uses
   the frozen hand + one lap).

## Fixed
1. done: sol1-hour L4 marks m=56, end at L5; L5 marks shown only while the hand is on 12 / 6 (hand now holds at 3:00 and 3:30 so each mark + chip is visible).
2. done: B·22 normal clock has a minute hand (12x hour); E·44 normal clock gets a minute hand at 12x as well.
3. done: sol2 L3 label shortened to "4 o'clock: hour hand on the 20 mark".
4. done: thumb minute hand at exactly 0 degrees.
5. done: recap L3 reworded ("count its corners in an hour"); tts check, name_check, words.json rerun; durations/chapters unchanged.
6. skipped: publishing note only (space away from clock-right-angles).
