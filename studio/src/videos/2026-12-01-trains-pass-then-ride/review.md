# Review: 2026-12-01-trains-pass-then-ride

Verdict: **FIXES 3 MUST + 8 NICE**. The math is correct. I re-solved it blind: t/4 = 9/t gives t = 6, so the train from X
takes 10 h at 30 km/h, and the train from Y takes 15 h at 20 km/h. Variant: t² = 1·4 gives t = 2, so the train from Y takes
6 h at 40 km/h. verify.py passes. Every trap story is true as spoken: A is 300/15 = 20, B is 300/6 = 50 then 50/2 = 25,
D is 4·9 = 36, E is 180/4 = 45. Nothing leaks before the pauses: M is drawn at 45 %, so the "+4 h" arrow implies
165/4 ≈ 41 (nearest 45) and the green part implies 135/9 = 15. The variant's midpoint implies 30 and 120, never 40.
Packaging passes: the intro is 6.5 s, the card and choices are up by about 7 s, the title is 59 chars, every chapter is
at least 10 s, the duration is 5:12, and pinned_comment is present.

## MUST

1. **recap L1 nearly copies the twin's recap** (`2026-11-19-trail-walkers-pass` recap: "time to meet, times itself, equals the
   two after-pass times multiplied."). Ours: "The big idea: the meeting time, times itself, equals the two after meeting times
   multiplied." Re-voice it as:
   "The big idea: square the meeting time, and you get the two leftover times multiplied."
   Change the card row 1 to `(\text{meeting time})^2` and row 2 to `=\,(\text{leftover time 1}) \times (\text{leftover time 2})`.
   Re-key the `wf` cues: row 1 on 'square', row 2 on 'leftover', and the `6 × 6 = 4 × 9` row on 'multiplied' as now.
   This also fixes the missing hyphen in "after meeting times".

2. **sol1-answer L1: the cross-multiply arrows cross right on the "=" sign.** The two orange lines meet at about (965, 482),
   exactly where the 110 px "=" sits, and in the still it reads as "≠" at the key step. Draw the "=" after the `<svg>`,
   at the same place, with `background: C.bg, padding: '0 10px', borderRadius: 12`, so the arrows pass behind a clean "=".
   Or shorten the lines to stop 40 px before the centre: x2 = 1110 → 1080 and start at x1 = 850.

3. **Thumb: the two "trains" are plain rounded rectangles** (no windows, no wheels, no nose). At feed size they read as
   buttons, not trains, and the trains are the whole hook. In `Thumb`, give `body()` the same windows as `Train`: three white
   rounded rects of 0.18·w by 0.34·h, an amber nose on the travelling side, and two dark wheels. Better: render the shared
   `Train` component, `w={170}`, Hana `lane="up"` with `dir={1}`, the other `lane="down"` with `dir={-1}`, fronts at M.
   Also move the "300 km" pill up 20 px: it now sits about 10 px above the frame's bottom edge (top y + 280 → y + 260).
   The final thumb is otherwise fine: no answer, no choices, M off-scale, and "How Fast?" shares no word with the title.

## NICE

4. **sol1-answer L2:** `6 × 6 =` and `= 36` pop on the "six" inside "thirty-six?", before Vantee says "Six." Use
   `wf(scene, 1, 'six', 0, 0, 1)` (the spoken "Six.") for `6 × 6 =` and `+12` for `36`. Keep `t =` on 'so', but key its `6`
   to the third "six" ("after six hours": `nth = 2`) or leave it on nth 1.

5. **Name clash across batches:** "Hana" is also the hook name of `2026-11-29-round-trip-roads` ("Hana's round trip…"). Rename
   her to **Mira**: hook, asked L1, the "Hana" tags and labels in Composition.tsx, the `Chip` "Hana = train from X", and
   "speed of Hana's train" in hooks.txt. "Mira" isn't used in hooks.txt.

6. **traps L3 "closing speed" is unexplained jargon.** Reword it as: "That's what you'd get if you split their combined
   speed, fifty, evenly between the trains." The `300 ÷ 6 = 50` row already shows where the 50 comes from.

7. **sol1-ratio L2, kid jump:** "green over purple" means lengths, but the table holds times. Reword it as:
   "Same train, same speed, so the parts compare like the times. Green over purple is t over four."
   This is about 15 words. If you would rather not re-voice it, add a small grey note under the table instead:
   "same speed → lengths compare like times".

8. **variant-answer L2: the route is bare grey,** with no train, no M and no colors, so "2 h + 4 h = 6 h" isn't "under the Y
   train". This is after the pause, so draw the true M at 2/3 from X (x ≈ 1193) with green and purple parts, and slide the
   slate train from Y: Y → M on 'two', then M → X on 'four'.

9. **sol1-answer L5:** the confetti, at (cx, 650), bursts over the "30 ✓" chip at the line end and hides its text. Move it
   to y = 720, under the chip row. Also turn on `letters` for this `ChoiceRow`, because the line says "Choice C." and the
   chips show only numbers.

10. **traps E row:** `180 \div` and `4 =` are separate parts, so the row renders as "180÷ 4 = 45" with uneven spacing. Use
    the parts `[T`180 \div 4 =`, 'one']` and `[T`45`, 'hours']`, or put `\,` before the closing backtick of the first part.

11. **Twin overlap (wording and layout):** sol1-parts L4 "After the meeting, they swap." echoes the twin's "After they pass,
    they swap!", and the twin used the same 260–1660 track with two colored parts and the walkers swapping. The ratio
    table and test-a-choice scenes are new, so this is acceptable. If you re-voice anyway, use "After the meeting, each
    train takes the other's part. Her train drives purple in four hours." Also, description line 1 ("one needs 4 more
    hours and the other 9. How fast is the train from X?") doesn't say which train is X. Use: "After they meet, the
    train from X needs 4 more hours and the one from Y needs 9. How fast is the train from X?"

## Fixed
1. done: recap L1 re-voiced ("square the meeting time ... leftover times multiplied"), card rows and wf cues re-keyed.
2. done: "=" redrawn after the arrows svg on a bg pad, so the arrows pass behind it.
3. done: Thumb uses the shared Train (windows, nose, wheels) for both trains; "300 km" pill moved up 20 px.
4. done: `6 × 6 =` / `36` keyed to the spoken "Six." (nth 1), `t = 6` to "six hours" (nth 2).
5. skipped: rename to Mira (kept Hana, the bank's name).
6. done: traps L3 now "split their combined speed, fifty, evenly"; B card cue re-keyed to 'combined'.
7. done: sol1-ratio L2 re-voiced ("so the parts compare like the times").
8. done: variant-answer route has true M at 2/3, green and purple parts, slate train sliding Y -> M -> X.
9. done: confetti moved to y=720 under the chips; ChoiceRow letters on (row moved to x=860 so E fits).
10. done: E row is one part `180 \div 4 =` then `45`.
11. done: description line 1 says which train is X; sol1-parts L4 wording kept (acceptable per review).
Chapter lines re-copied into meta.json; words.json regenerated; no text under 48 px.
