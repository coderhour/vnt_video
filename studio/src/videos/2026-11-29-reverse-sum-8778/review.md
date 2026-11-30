# Review: 2026-11-29-reverse-sum-8778 (independent, 2026-11-30)

**Verdict: FIXES, 5 MUST + 8 NICE.** The math is correct. Packaging is fine. The MUST items are a name clash,
visual collisions in the try2 and question transitions, red-on-red strikes in the traps, and one number spoken but not shown.

## Checks that passed
- **Math**: I solved it blind. a+d ≡ 8 (mod 10), and 18 is impossible (≥ 18018), so a+d = 8. Then
  8778 − 8008 = 770 = 110 × 7, so b+c = 7. That gives 7 × 8 = **56 (C)**. `verify.py` passes. sol1's carry argument is right as
  spoken (17 + 1 = 18 puts 8 in the hundreds place). The variant (6325) gives a+d = 5 and b+c = 12, so 4 × 7 = **28**. Every trap story is
  true as spoken: 64 = 8 × 8 with an 8·0 outer pair, 49 = 7 × 7 without inner 0·7, 48 = 6 × 8 without 4·4, 63 = 7 × 9.
  1077 and 4074 are real solutions.
- **No leak**: 56, ✓, "7 pairs" and "8 pairs" appear only on their own lines. The variant's 5 / 12 / 4 / 7 / 28 never appear before
  variant-answer. No figure is drawn, so there is no off-scale risk.
- **Packaging**: the intro is 7.6 s. The card and choices are up at 7.6 s. The title is 60 chars, starts with the hook, ends "| AMC 8 Number
  Theory" and gives no answer. The thumb "Forwards + Backwards?" shares no word with the title, reads at phone size and shows no
  answer. The description has line 1 / link / blank / "(Level 5 of 5)". Each chapter matches timeline.json and runs ≥ 10 s (the shortest is 4:26→4:49 = 23 s).
  pinned_comment is present. Duration is 5:50. Every caption fits in ≤ 2 lines.
- **Near-twin (2026-11-18-reverse-difference)**: there is little overlap. It uses letters and N − R / divisibility, and its
  thumb is "Flip It. Subtract." This video uses a column board, pairs and counting. The only shared word is "flip" in the sign-offs (see 11).

## Fixes

1. **MUST: intro L1 name** (orchestrator). The builder renamed "Arjun" to "Sam", but "Sam" is already the hook name of
   `2026-11-29-skipped-zero-counts` in this batch. "Owen" appears nowhere in the scratchpad `hooks.txt` and TTS reads it cleanly.
   - `narration.json` intro L1 → `"Owen's number plus its reverse: eight thousand seven hundred seventy-eight. How many?"`
     Re-voice this line only (tts.py + `--check`), then update `words.json` / timeline.
   - Make the same change in `videos/<slug>/script.md` line 5.
   - In the scratchpad `hooks.txt` row 97 (`2026-11-29-reverse-sum-8778`), the hook column still says **"Arjun's …"**. Change it to
     `Owen's number plus its reverse: eight thousand seven hundred seventy-eight. How many?`.

2. **MUST: try2 is not continuous with variant, and its labels collide** (the try2 board-shift edit was never re-stilled).
   At the variant→try2 cut (frames 8411→8414):
   - the board jumps about 200 px left (variant `cx=900` vs Pause2 `cx=700`);
   - "ones digit ≠ 0" jumps from (≈1241, 248) to (1060, 230);
   - the "How many?" pill jumps from (1241, 542, 80 px) to (1060, 312, 64 px).
   Inside try2, three things touch: the "ones digit ≠ 0" chip touches the "How many?" pill, and the pill's bottom (≈ y 410)
   touches the Countdown's "Pause & try it!" header (≈ x 1380–1820, y 400–470).
   Fix: give **both** `Variant` and `Pause2` the same layout:
   - `<Board cx={760} y={230} sc={0.9} …>`, with the right edge at ≈1041;
   - the "ones digit ≠ 0" chip at `x=1100, y=180` (size 52, soft);
   - the "How many?" pill at `left 1100, top 270`, fontSize 64, padding '4px 36px' (bottom ≈ 365, clear of the countdown header);
   - "Your turn!" stays at (60, 175).
   In `Variant` update `VG = geo(760, 230, 0.9)` and drop the `VG.right + 60` offsets. Re-still frames 8411, 8414 and 8500.

3. **MUST: question scene, the first ~0.8 s.** The board flies from its intro spot (cx 760 → 1560) *over* the question card and the
   choice row:
   - at frame 232 the "?" tiles cover the prompt text and "8778" sits on the C/D/E chips;
   - at frame 244 the card covers the board's first column.
   Fix in `Question`: finish the board move before the card arrives. Use `k = ease(f, 0, 16)`, and fade the card and chips in after it:
   `<QCard … />` wrapped (or given) a start of frame 14 (`fadeUp(f, 14, 8)`), and `<ChoiceRow … start={14} />`. Both are still fully up by
   ≈ 8.1 s.

4. **MUST: traps, red strikes on red chips turn digits into garbage.** The `Strike` is drawn in `RED` across red-filled chips:
   - the E card's "8 + 0" chip reads "e : c";
   - the struck "B 49" and "A 48" heads read as broken glyphs.
   Fix: add a `color` prop to `Strike` (default `RED`) and pass `color={C.ink}` for strikes that sit on red-filled chips. These are
   the `TrapHead` strike and the E card's `Strike x={E[0]+350}`. Alternatively, render the "8 + 0" chip `soft` (white with a red
   border) so the red strike reads.

5. **MUST: traps L7, "as if it added to eight": the 8 is never on screen.** Change the D card's chip text from `9 options` to
   `adds to 8: 9 options`. The longer red chip (≈ 470 px) would hit the green "7 → 8 options" chip at `x = D[0]+400`. Move the green chip down beside the
`7 × 9 = 63` row: `x = D[0]+400, y = D[1]+195`. The row ends at ≈ D[0]+290, and the chip ends at ≈ D[0]+750, inside the card.
   Widen the `Strike` under it so the strike at "not nine" covers the whole chip. The chip is ≈ 550 px at 48 px, so use `w ≈ 560` and check it against the rendered chip.

6. NICE: **traps consistency.**
   - B and A get a struck head, but E and D don't. Add `strike={zero}` to the E `TrapHead` and `strike={wf(scene, 7, 'not nine')}` to D.
   - The brief also strikes `8 × 8 = 64` and `7 × 9 = 63`. Add `<Strike>` over each row at the same frames.
   - Separately, the rows `8 × 8 = 64`, `7 × 7 = 49`, `1077 + 7701 = 8778` and `4074 + 4704 = 8778` sit about 10 px from the cards' bottom
     border. Use `CH = 300` (cards at y 150/470 still clear each other: 150 + 300 = 450 < 470).

7. NICE: **sol1-outer L1 and asked L2, the reverse-row flight smears.** Mid-flight (frames 1906 and 1330), the four tiles slide sideways
   *while still on top of the top row*. They pass through each other into a coloured blur, so the "mirror" isn't readable. In `Board`, do
   it in two steps: drop first, then swap.
   `const drop = ease(f, revAt, 12), swap = ease(f, revAt + 10, 16); top = ROWP * drop; left = i*PITCH + (toCol - i)*PITCH*swap;`
   Also, asked's board is `plain`, so the reversed row looks identical to the top row (green-purple-purple-green is a palindrome) and the
   flight shows nothing. Drop `plain` in `Asked` so the 1–4 pips show the order flipping.
   The same blur shows in **variant L1** (frame 8006): `Variant`'s Board has `start={0} revAt={4}`, so the reverse row flies while the top
   row is still popping in. Use `revAt={wf(scene, 0, 'its reverse')}`, or at least `revAt={16}`.

8. NICE: **sol2 L6 dangling colon.** The label reads "A number meets its own reverse:" with nothing after it. Change it to
   `A number meets its own reverse` (no colon). The top half of the screen is empty here, so also move the pill and label up to y 560 / 650.

9. NICE: **sol2 L5 green box clips "inner total = 7".** The text's first letter sits on the box's left border and its baseline on the bottom border.
   Use `<Box x={76} y={704} w={670} h={112} …>`.

10. NICE: **sol2 L4 doesn't say why it isn't eighteen** (a kid who skipped Solution 1 misses it). Reword to
    "One hundred ten times anything ends in zero. So the outer total ends in eight. Eighteen is too big, so it's eight."
    Caption: "110 times anything ends in 0. So the outer total ends in 8. 18 is too big, so it's 8." Add a small
    `18 → too big` red row (as in variant-answer L1) at "eighteen". Re-voice this line only.

11. NICE: **sign-off overlap.** "Have fun flipping!" is almost the same as `2026-11-29-no-three-heads` ("Happy flipping!") in this
    batch, and the near-twin reverse-difference also ends on "go flip some numbers". Change recap L3 to
    `"Read your house number backward, then add the two. Happy reversing!"` and set `SignOff text="Happy reversing!"`. "Happy reversing"
    has 0 hits in hooks.txt. "next puzzle" already has 3, so don't use it.
    Then update the hooks.txt row's sign-off column and script.md.

12. NICE: **traps L5, "4 + 4" shows before "four and four" is said.** The faded 4 + 4 chip appears at "different" (L5), but "four and
    four" is only spoken in L6. Start it at `wf(scene, 5, 'four and four')`, or keep it on L5 but without digits (an empty faded chip).

13. NICE: **sol2 "× 1000" chip touches the chapter pill.** At `S2G.top(0) − 84` ≈ y 106 it sits flush against the "Solution 2: place value"
    pill (bottom ≈ y 110). Set `S2Y` 190 → 220. The scene has room, but check that the `sum = …` row at y 520 still clears the board's sum row.

## Frames rendered
- Line stills: `/tmp/claude-1000/-home-brad-code-vnt-video/0bca150f-c9e0-4002-847d-c3cb9cbdcbe8/scratchpad/stills/2026-11-29-reverse-sum-8778/lines/` (12 sheets) and `thumb/thumb.jpg`.
- Mid-animation stills at frames 232, 244, 1180, 1250, 1324–1344, 1898–1922, 7999, 8006, 8411, 8414:
  `/tmp/claude-1000/-home-brad-code-vnt-video/0bca150f-c9e0-4002-847d-c3cb9cbdcbe8/scratchpad/stills/2026-11-29-reverse-sum-8778/at/`.

## Fixed
1. done: intro name "Owen" (re-voiced, words.json, script.md, hooks.txt row).
2. done: Variant and Pause2 share the layout (board cx 760, chip 1100/180, pill 1100/270, 64 px).
3. done: Question board move ends by frame 16; card and choices start at 14.
4. done: Strike gets a `color` prop; ink strikes on the red chips and heads.
5. done: D chip "adds to 8: 9 options", strike w 560, green chip moved to y+195.
6. done: struck heads on E and D, row strikes on 8x8=64 and 7x9=63, CH 300.
7. done: two-step reverse flight (drop, then swap); asked board not plain; variant revAt on "its reverse".
8. done: no colon; pill and label moved to 560 / 650.
9. done: Box 76/704, 670x112.
10. done: sol2 L4 reworded and re-voiced; red "18 -> too big" chip at "eighteen".
11. done: recap L3 and SignOff "Happy reversing!".
12. done: 4 + 4 chip starts at "four and four" (L6).
13. done: S2Y 220.
Duration 5:50 (10518 frames); chapters in meta.json re-copied; verify.py passes; all 48 stills read, no FAILED.
