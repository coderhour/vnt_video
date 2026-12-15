# Review: 2026-12-14-digits-add-ten (Opus reviewer, 2026-12-14)

Verdict: **FIXES 0 MUST + 3 NICE**. The math is right: I re-solved it blind (C(12,2) − 3 = 63, variant C(13,2) − 3 − 6 = 69), and verify.py passes.

Checked:
- **No leaks.** No 63, ✓, "54 + 9 =", jars, "zeros in front" or 66 count shows before its line. The variant card has no choices.
- **sol1-total bars drawn from frame 0 (builder note).** This is fine. They continue the fully grown bars from the end of sol1-rows, whose rows were already shown there. Labels 8 to 3 appear only as "all the way down to two" is said. No new count leaks.
- **Timing and packaging.**
  - The question card and choices are up at 7.7 s, and the intro lasts 7.7 s.
  - Chapters are all ≥ 18 s, and the total is 5:10.
  - The title is 50 chars, and the thumb shares no key word with it. The thumb reads at phone size and shows no answer.
  - The hook is unique in hooks.txt.
  - pinned_comment is present, and "(Level 5 of 5)" is in the description.
- **Near-twin `2026-11-29-even-digit-sum-nine`.** It shares only the stock lines (greeting and pause prompts). Its visuals are a bar chart and jars, which are distinct.
- **Visuals.** Nothing sits below y ≈ 860, nothing is clipped, every caption fits in 2 lines, and all text is ≥ 48 px. The asked-scene chain 3 completes, and the stills only caught the fade-out.

## Fixes

1. **NICE: traps L4–L5 (Choice B, 55).** "a hundreds digit of ten … That row gives one thousand" is true, but a kid will notice that 1000's digits add to 1, not 10. A more natural story is the same arithmetic as a staircase slip.
   - New L4: "Choice B, fifty-five, is what you'd get if you ran the rows all the way down to one: ten, nine, and so on, to one."
   - New L5: "But hundreds digit nine still leaves two ways, not one. And the two-digit ones are still missing."
   - Visual: keep the extra red bar of height 1 at the end of the chart, labelled "1 way?". Replace the `1000` / "past 999" chips with a red "not a real row" chip. Keep the "2 digits: still missing" chip.
   - If you keep the current wording, add a small tag "10 | 0 | 0" next to `1000` so that the "hundreds digit of ten" reading is visible.
2. **NICE: sol1-rows L2, the pairs row.** The "9 0" chip at x = 560 starts 10 px after the "…" chip ends (x 440 + ~110). Change the "…" chip to x = 430 and the "9 0" chip to x = 580, giving a gap of ≥ 30 px.
3. **NICE: traps L6 (Choice E).** `= 72` fades in only after "added the nine two-digit numbers again" ends, which is near the line end. 72 was already spoken at the start of the line, so show the full `63 + 9 = 72` row from `wd(traps, 5, 'again')` minus 10 frames. That way it is fully visible during the line's last word and does not pop in during the gap before the next line.

## Fixed
1. Done: traps L4/L5 reworded (staircase slip, "1 way?" red bar + "not a real row" chip, 2-digits chip kept); tts check, name_check, words.json rerun; meta chapter times updated.
2. Done: sol1-rows chips moved ("..." x=430, "9 0" x=580).
3. Done: `63 + 9 = 72` now fully shown from 'again' minus 10 frames.
