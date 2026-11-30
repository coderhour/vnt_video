# Review: 2026-11-29-faster-slower-trip (5:34, app-first)

Verdict: **FIXES: 2 MUST + 8 NICE**. The math is right. I solved it blind and got speed 50, 6 h, 300 km. `verify.py` passes, and
the variant checks out: speed 30, 4 h, 120 km (40 km/h takes 3 h, 20 km/h takes 6 h). The strip areas are exactly right
(fast: lose 1·v, gain 10·(t−1); slow: lose 10·t, gain 1.5·(v−10)). All four wrong-choice stories are true as spoken
(50×5, 40×6, 25×6, and 200 passes clue 1 but gives 1⅔ h).
Nothing leaks before the pause: before try1 there are no rectangles, and the road has no ruler. The 300 chip turns green
only at the end of sol1-solve L6, and 120 shows only on variant-answer L5. The full card and choices are up at 7.2 s.
The intro is 7.2 s, every chapter is ≥ 10 s, the title is 60 chars, the thumb hook "Road Trip Length?" shares no key word
with the title, and the thumb shows no answer.

## MUST

1. **sol2 L2: the caption wraps to 3 lines** (it grows up to y ≈ 770). It also never says where the 40 comes from. Split it
   into two lines, then re-run tts for `sol2`:
   - L2a: "Start with two hundred. We need a speed where ten faster saves exactly one hour."
   - L2b: "Forty takes five hours, and fifty takes four. That works!"
   - Update `captions`. The old key goes; the new captions are "Start with 200. We need a speed where 10 faster saves
     exactly 1 hour." and "40 takes 5 hours, and 50 takes 4. That works!"
   - In `Sol2`, every later line index goes up by one:
     - `L5 = at(scene, 5)` and `L7 = at(scene, 7)`;
     - `fail200 = w(4,'fails')` and `ok300 = w(6,'too')`;
     - the 200 rows: `200 ÷ 40` takes `w(2,'forty')` and `5 h` takes `w(2,'five')`; `200 ÷ 50` takes `w(2,'fifty')` and
       `4 h` takes `w(2,'four')`;
     - the old line-2 anchors move to 3, line-3 anchors to 4, and so on;
     - `lift200` stays at `at(scene,1)`.
   - Then copy the new chapter times from tts.py into the `meta.json` description.

2. **sol1-solve (and sol1-slow / variant-answer): the Clue 2 pill runs past the x ≈ 1880 limit.** It ends at about
   x 1896, 24 px from the frame edge. In `CluePill`, change `left: 740` to `left: 680`. Both pills then end by about
   x 1836. Nothing else sits at y 130–335, so this causes no new overlap.

## NICE

3. **traps 250 / 240 / 150: each equation shows its second factor before it's spoken.** The card shows `50 × 5 = 250` on
   "fifty", one beat before "five", and `40 × 6 = 240` before "six". Split the parts:
   - 250: `[T\`50 \times\`, w(1,'fifty',1)], [T\`5 = 250\`, w(1,'five')]`
   - 240: `[T\`40 \times\`, w(2,'forty',1)], [T\`6 = 240\`, w(2,'six')]`
   - 150, row 1: `[T\`0.5 \times \text{speed} =\`, w(3,'half')], [T\`25\`, w(3,'twenty-five')]`

4. **trap 150: the "stopped here" flag sits beside the wrong row.** It is at y 215, next to `25 × 6 = 150`, but the mistake
   is stopping at row 1 (`0.5 × speed = 25`). Change it to `<In y={110} x={590} start={w(3,'stopped')} color={AMB}>stopped!</In>`.
   That puts it beside row 1, which ends at about card-x 560 (the card is 880 wide).

5. **sol1-solve "0.5 ×" vs the spoken "half the speed": keep it.** The row above shows `1.5 × speed`, so a kid sees
   1.5 − 1 = 0.5 directly. A `\dfrac12` would break that, and with rows 90 px apart it would also crash into the row
   below. The voice correctly says "half" and never says a decimal. The kid-friendliness is fine. No change needed.

6. **sol1-solve L1: the Clue 2 pill glows while the voice quotes clue 1.** Give the Clue 2 pill
   `hot={[w(1,'one'), w(1,'equals')]}`, so it glows on L2, where clue 2 is used. Clue 1 keeps `[w(0,'ten'), w(0,'speed')]`.

7. **variant-answer L3 skips a step on screen**: from `2 × speed − 20 = speed + 10` it jumps straight to
   `speed = 30`. Change the last row (y 730) to
   `[[T\`\text{speed} = 10 + 20 =\`, w(2,'speed',1)], [T\`30 \text{ km/h}\`, w(2,'thirty')]]`. Optionally, label the red
   strip `10 × hours` (Label x 320, y 345, size 48, colour RED) so that "it must match ten times the hours" points at
   something.

8. **recap: the "gain" strip is too short.** It is drawn x 160→480, but the faster trip's rectangle ends where the red
   "lose" strip starts (x 540). That leaves a 60 px gap, which contradicts the sol1-fast picture. In `Recap`, change the
   green Box to `x1={540}` and move the "gain" Label to `x={350}`.

9. **try2: the two variant badges touch.** The green one ends at about y 694 and the amber one starts at 690. Move them to
   `y={590}` and `y={700}` in `Pause` (variant branch).

10. **Packaging and the near-relative (2026-11-18-slower-arrives-late, c1-445).** The content doesn't overlap: that one is a
    different question (slow down partway, two lateness plans) with a different method (road chunks, letters), a different
    hook and a different variant. But both are road trips, and both titles end "…: How Far? | AMC 8 Rate Problem".
    - Publish them at least a few days apart.
    - Optionally retitle this one: "10 km/h Faster Saves 1 Hour: Trip Length? | AMC 8 Rate Problem" is too long and would
      clash with the thumb, so keep the current title and just space the two out.
    - The `narration.json` and `script.md` titles still read "…| AMC 8-Style Level 5". They are stale, but nothing publishes
      them. You can sync them to the `meta.json` title.

## Fixed
1. MUST sol2 L2: done. Split into two lines ("...ten kilometers per hour faster saves exactly one hour." / "Forty takes five hours, and fifty takes four. That works!"; "kilometers per hour" kept so the voice check passes), captions updated, Sol2 indices shifted, 200-row cues on forty/five/fifty/four, chapters re-copied to meta.json. "Clue two passes too!" became "passes as well!" (TTS heard "two"); cue `w(6,'well')`.
2. MUST Clue 2 pill: done (left 740 -> 680).
3. NICE trap equations split by spoken word: done.
4. NICE "stopped!" flag beside row 1 (y 110, x 590): done.
5. NICE keep "0.5 ×": kept as recommended.
6. NICE Clue 2 pill glows on sol1-solve L2 (`w(1,'one'), w(1,'equals')`): done.
7. NICE variant-answer: row "speed = 10 + 20 = 30 km/h" and red "10 × hours" label: done.
8. NICE recap gain strip x1=540, label x=350: done.
9. NICE try2 badges y 590 / 700: done.
10. NICE packaging: space this and 2026-11-18-slower-arrives-late when publishing (noted); narration.json title synced to the meta.json title.
Duration 337.2 s (5:37). words.json regenerated (49 lines); verify.py passes; all 13 still sheets read, no FAILED.
