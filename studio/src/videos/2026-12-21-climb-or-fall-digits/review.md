# Review: 2026-12-21-climb-or-fall-digits

Verdict: **FIXES: 6 MUST + 8 NICE**. The math is correct.

Checked:
- Math solved blind: climbing digits come from 1–9, C(9,3) = 84. Falling digits come from 0–9, C(10,3) = 120. Total 204 (D). Variant: 210 + 126 = 336. `verify.py` passes. Per-middle-digit counts (7…7 and 8…8) are right. Both trap stories are true as spoken: C has 84 falling numbers without 0, and E has 120 climbing digit strings if 0 may lead.
- No answer leak: 204, 84 + 120 and green D first appear at sol1-down L9/L10, and 336 first appears at variant-answer L5.
- No 0 before try1 except the 120/240 choice values.
- Packaging:
  - Question card and choices are up at 6.8 s, and the intro is 6.8 s.
  - The hook names Franklin, a name no other video in hooks.txt uses. It makes no size claim and names no method.
  - The title is 59 characters, leads with the hook and ends with "| AMC 8 Counting".
  - The thumb hook "Only Up or Down?" shares no word with the title. The thumb has no 0, no answer and reads at phone size.
  - Every chapter is at least 10 s (the variant chapter is 17 s). The description has "(Level 5 of 5)" and the pinned comment is present.
  - Duration is 5:32.
- Near-twins:
  - No other video in the batch uses the bar staircase.
  - Lionel's "uphill road" is a sloped road of fixed-rise tiles. That is close in spirit but not copied.

## Fix list

1. **MUST: sol1-down L5, the "9 1 0" staircase is unreadable and doesn't show the 0 well.** `Stair digits={[9,1,0]} scale={0.42}` gives digits about 30 px. The 0 tile is a speck next to the 1. The voice says "nine, then one, then zero", but the eye can't find it.
   - Fix: drop that `Stair`. Spell 9 1 0 in the purple Frame instead, which already shows the middle 1 at 80 px.
   - Give `Frame` optional `left`/`right` getters like `mid`: left slot shows `9` from `st910[0]`, right slot shows `0` from `st910[2]`. Clear both at `T5[0]` ("eight").
   - This puts every spoken digit at 80 px, in place.

2. **MUST: sol1-down L1–L3, the "9 6 0" staircase digits are about 45 px** (`scale={0.62}` × 72 px). Use `scale={0.7}` (50 px) and `base={820}`. The tallest bar's top then lands at y ≈ 498, clear of the `5 × 4 = 20` row, which ends at about 465.

3. **MUST: traps, E card, the 0 4 7 and 4 7 staircase digits are about 47 px** (`scale={0.65}`). This is the builder's note.
   - Use `scale={0.7}` (50 px) and move both Stairs from `cx={GX[1] + 230}` to `cx={GX[1] + 290}`.
   - At 0.7 the "7" tile rises to y ≈ 559. At the old cx it would hit the "E · 240" header, which runs to x ≈ 1256. At the new cx the 7 tile spans x 1327–1404, clear of the header and of the rows at x 1410.
   - Leave the ✗ `Tick` at `GX[1] + 80`.

4. **MUST: traps L3 (C), the "84 × 2 = 168" row only gets about 0.7 s at full opacity.**
   - `rowC` is the frame of "each", which is the last word of the line (traps frame 481). The strike comes at 495. Card C dims at 502, when the E line starts.
   - So the C derivation, and its strike, are seen almost only while dimmed. The kid never sees the 168 working while it is being explained.
   - Fix (code only, no re-voice): start the row at `wf(scene, 2, 'eighty-four')` (468) and the strike at `rowC + 14`. Also keep card C undimmed for 45 more frames: in `dimOf`, use `S[i + 1] + (i === 2 ? 45 : 0)`. The E header is said only from about 514–535 anyway.
   - Result: the full-opacity row is on screen for about 2.6 s.

5. **MUST: variant-answer L2, "twenty-four orders" has no "where from".**
   - sol2 earned its "six orders" by listing the 6 arrangements. The four-digit 24 just appears, and a kid at this level may not know that 4 digits have 4 × 3 × 2 × 1 orders. The script's own kid rule asks for a source for every count.
   - Fix: add one narration line before L2 (TTS one line): "Four digits line up in four times three times two times one, twenty-four orders."
   - On screen, show `4 \times 3 \times 2 \times 1 = 24` in amber at (790, 265) on that line, then let the `\dfrac` row replace it on L2. L2 can then keep "over twenty-four" and drop "orders" if you want it shorter.

6. **MUST: sol1-down header example `5 3 1` is never spoken.** The `Stair digits={[5,3,1]}` appears at "falling" on L1, and 531 is never said anywhere in the video. Swap it for `[9, 8, 7]`, the falling example already spoken in the hook and in asked. This mirrors sol1-up's `1 2 3` header.

7. **NICE: sol1-up L6, the sum row touches the column value labels.** At full scale, the bottom of `7 + 12 + … = 84` (EqSplit y=410) meets the top of the "16" label at y ≈ 486–490. Move the EqSplit to `y={370}` and the "84 climbing" Chip to `y={365}`. The Frame ends at y 335, so it still clears.
   - Same in sol1-down L7: `8 + 14 + … = 120` at y=395 sits about 15 px above the "20" labels. Move it to `y={365}`.

8. **NICE: sol1-down, the middle-digit range 1 to 8 isn't justified at the ends.**
   - sol1-up explained both ghost ends ("needs a 0 in front" / "nothing bigger"). sol1-down only says "a middle one works now". It never says why 9 and 0 drop out.
   - Fix: add grey ghost columns at x=0 and x=9, using the same `Col ghost` as sol1-up, with tags "nothing smaller after" at 0 and "nothing bigger in front" at 9. Re-voice L5's start: "The middle runs from one to eight: a middle nine has nothing bigger in front."

9. **NICE: variant-answer L1, the example `9 6 4 0` (lifted cards and staircase) is never spoken.** Either re-voice L1 as "Pick four different digits, like nine, six, four, zero. Each set falls in exactly one order, and zero sits at the end." Or leave the staircase as-is if a TTS change isn't worth it.

10. **NICE: variant-answer, the first `\dfrac` numerator nearly touches the 0–9 card row.** The gap is about 6 px, because cards end at y 245 and the numerator starts at y 250. Pass `y={110}` to `<Cards>` in `VarAnswer` (bottom at 220).

11. **NICE: traps E card, the rows sit low.** The struck "120 × 2 = 240" row nearly sits on the card's bottom border. Move the three E EqSplits up 20 px (y +80 / +150 / +230) and the E Strike to `GY[1] + 272`.

12. **NICE: question/asked header strip, the hook staircases shrink to `scale 0.38`.** Their digits are about 27 px, which is below 48 px.
    - They are a reminder of already-spoken numbers, so this is not blocking.
    - Either end the strip at question L1 (the card is the focus), or keep it at `scale 0.67` on a single row above the card, with the card moved down. The card can't move far because the chips sit at 640, so ending the strip is simpler.

13. **NICE: intro, frame 0 is blank.** The first tile pops at frame 20, so the thumbnail-to-video handoff shows an empty stage for 0.3–0.6 s. Show the three empty grey baselines and the "Franklin's list" header from frame 0 (`start={0}` on the Label, and the baselines without tiles). The digits keep appearing as they are spoken.

14. **NICE: near-twin wording.** sol2 L1 opens "Here's a faster way.", word for word the same as `2026-12-21-climbing-locker-code` sol2 L1. Both videos also teach "each set of digits makes exactly one climbing number". That part is the math, so keep it, but vary the wording. Reword L1 to: "Now a shortcut. Pick any three different digits, like two, five and eight." (one TTS line).
    - Also NICE: in sol2 L4, the KaTeX `10  × 9  × 8` has double gaps (EqSplit `gap: 14` plus `{}\times`). Use `gap: 6` for that row.

## Spot checks that passed
- Every chime is at the line end.
- Countdown seconds equal the hold (5 for both try1 and try2).
- Pause cards show the prompt and the choices. try2 has no choices.
- Captions are 2 lines or fewer.
- Nothing sits below y 860 except the captions.
- No leftover confetti dots after the reveal frames (checked frame 9319).
- 204 stays up for at least 2 s in both solutions. 336 stays up for about 4 s, from variant-answer L5 to the start of recap.

## Fixed
1. done: 9 1 0 now spelled in the purple Frame (left/right slots, cleared at "eight"); small Stair dropped.
2. done: 9 6 0 Stair scale 0.7, base 820.
3. done: E-card Stairs scale 0.7, cx GX[1]+290.
4. done: C row starts at "eighty-four", strike +14, card C stays undimmed 45 frames longer.
5. done: new variant-answer line "Four digits line up in four times three times two times one, twenty-four orders." with amber 4x3x2x1 = 24 row; L2 now says "over twenty-four" only.
6. done: header Stair is 9 8 7 (scale 0.7, base 520 so it fits).
7. done: sum rows and chip moved up (sol1-up y 370/365; sol1-down y 365).
8. done: ghost columns 0 and 9 with "nothing smaller after" / "nothing bigger in front", new line "But a middle nine has nothing bigger in front, and a middle zero has nothing smaller after." (chart shifted left 70 px so the 9 ghost fits).
9. done: variant-answer now says "Pick four different digits: nine, six, four and zero." then "Each set falls in exactly one order, and zero can sit at the end." (two lines).
10. done: Cards y=110 in VarAnswer.
11. done: E-card rows up 20 px.
12. done: hook strip ends at question L1.
13. done: intro shows baselines and the "Franklin's list" header from frame 0.
14. done: sol2 L1 "Now a shortcut. ..."; 10x9x8 row gap 9.
