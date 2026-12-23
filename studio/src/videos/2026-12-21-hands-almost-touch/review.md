# Review: 2026-12-21-hands-almost-touch

Verdict: FIXES (5 MUST + 4 NICE). The math is right. I solved it without looking first and got 7: the meetings are at 720k/11 min,
the leftovers are 5k mod 11 = 0,5,10,4,9,3,8,2,7,1,6, and a reading counts when its distance is < 4/11, i.e. leftover ≤ 3 or ≥ 8.
The variant is 15 (11 + leftovers 4–7). verify.py passes. Every trap story is true as spoken.

Checks that passed:
- Clock colours: minute hand green #0cc281 and hour hand violet #7b61ff in every scene and in the Thumb.
- Pre-pause: the clock is 10:08 everywhere and nothing leaks.
- Timing: the question card is up at 5.8 s and the choices at 7.1 s. The intro is 5.8 s.
- Chapters match timeline.json and each is ≥ 13 s. The total is 5:26.
- Packaging: the title is 59 characters. The thumb has no shared word, no answer, and reads at phone size.
- The hook and the name Calvin are unique in hooks.txt.
- No copied scenes or wording from the near-twins.

## Fixes

1. **MUST: sol2 L2–L3 rows say false rules.** As written, `60h - 11m < 4` is also "true" for h=1, m=11 (60 − 121 = −61), and
   `angle = 30h − 5½m` can be negative. The rule needs a size (the voice already says "gap").
   In `Sol2`, change these rows:
   - y=300: `angle = |30h - 5½m|`. Put `\left|` before `30h` and `\right|` after `m` in the same parts.
   - y=395: `doubled: |60h - 11m|`.
   - y=540: `|60h - 11m| < 4`.
   Keep the voice as it is.

2. **MUST: sol1-all L1, "It grows by five each hour" has no where-from.** The 5 comes from the 65 5/11 minutes between meetings.
   - New line: "Call the elevenths part the leftover. Meetings are sixty-five and five elevenths minutes apart, so it grows by five, rolling over past eleven."
   - Caption: "Call the elevenths part the leftover. Meetings are 65 5/11 minutes apart, so it grows by 5, rolling over past 11."
   - Visual: next to the `27 3/11` row, add `+65\dfrac{5}{11}` (72 px, x 160, y 230) at "sixty-five", with the `5` in the numerator coloured #0cc281.
   - Code: `wd(scene, 0, 'five')` must become `wd(scene, 0, 'five', 1)`, because the first "five" is now in "five elevenths".
   - Code: the "+5 each hour" text keys on `'each'`, which this line no longer has. Key it on `'grows'` and change the text to "+5 each meeting".
   - Move the "+5 …" text row from y 400 to y 360, so it no longer sits on the hour labels at y 465.

3. **MUST: variant-answer L3–L6, the minute ticks are 12 elevenths apart.** The near-minute tick at k = −5 (from L2) stays on screen
   while the far-minute tick is drawn at k = +7. One minute is 11 elevenths, and a leftover-4 meeting has its minutes at −4 and +7.
   In the `WL` `minutes` list:
   - Give `{ k: -5, … }` `end: L3`.
   - Add `{ k: -4, start: L3, color: HRC }`.
   - Optionally add a 52 px violet label "leftover 4" at (WLX − 4·U, WLY − 110), from L3 to L4 + 40.

4. **MUST: sol1-test L5, the red chips collide with the red 4/11.** The "not less than 2" chip (x 760, y 365) ends at y ≈ 465, right on
   the numerator of the red `4/11` (centred x ≈ 970, top ≈ 470).
   - The right side is empty on L5, because the rows end at L(4).
   - Move both chips to x 1180: "3:16: exactly 2° ✗" at y 265 and "not less than 2" at y 365.

5. **MUST: sol1-all L5, the D 7 ✓ chip is on screen for only ~1.5 s.** It turns green at `lineEnd` ≈ 35.8 s into the scene, and the scene ends at 37.33 s.
   - Raise the sol1-all `hold` from 0.6 to 1.2, so the ✓ result stays ≥ 2 s.
   - The badge (2.26 s) is fine already.

6. NICE: sol1-meet start (1:11.5), the clock blinks. `<Win from={0} to={L3}>` fades the dial and the 12:00 hands in from opacity 0, but
   the previous scene ends on the same clock in the same place. It disappears for ~3 frames, then fades back.
   - Use `<Win from={-20} to={L3}>`.

7. NICE: sol1-all L5, the big "7" badge at (1500, 340) sits directly above the dimmed red leftover-"7" chip (hour 8). Its bottom (y 460) touches the hour labels (y 465).
   - Move it to x 1560, y 190, size 220. That is clear of the choice row (ends x ≈ 900) and of the hour labels.
   - Move the Confetti with it.

8. NICE: sol1-meet L3, the "11" hour label (and later the dashed box) is red from the start of the line, before "except the eleven o'clock hour" is said.
   - Colour the label RED only from `wd(scene, 2, 'eleven')`, and INK before that.

9. NICE: stray 1-frame stubs at animation start.
   - `Arc` draws an 18 px round-cap dot at `f === start`, when the dash length is 0.
   - `Bracket` draws a 12 px border stub at width 0.
   - These are barely visible, but easy to remove: in `Arc`, `if (len < 1) return null;`. In `Bracket`, return null while `ease(f, start, 12) < 0.02`.
   - No other shape shows before its animation starts. I checked mid-frames of sol1-meet, sol1-test, sol1-all and variant-answer.

## Fixed
1. done: Sol2 rows now use |...| (plain bars) on angle, doubled and < 4 rows.
2. done: sol1-all L1 split into two lines ("Let's call the fraction part the leftover." / "Meetings are sixty-five and five elevenths minutes apart, so it grows by five, rolling over past eleven."), +65 5/11 shown beside 27 3/11 (x 400, y 125 to avoid the tall fraction), "+5 each meeting" at y 360, cues re-keyed (all later sol1-all line indexes +1).
3. done: variant-answer minute ticks: k=-5 ends at L3, k=-4 added, "leftover 4" label (below the line, y WLY+40).
4. done: sol1-test L5 chips moved to x 1180.
5. done: sol1-all hold 0.6 -> 1.2.
6. done: sol1-meet Win from -20.
7. done: badge/confetti moved to (1560, 250), size 220.
8. done: sol1-meet "11" label red only from "eleven".
9. done: Arc/Bracket stubs removed.
Narration: tts check passes, name_check ok, words.json rebuilt, meta chapters updated (+4/5 s from 2:58 on).
