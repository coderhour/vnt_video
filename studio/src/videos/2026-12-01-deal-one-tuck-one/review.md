# Review: 2026-12-01-deal-one-tuck-one

Verdict: **FIXES 0 MUST + 6 NICE**. The math is correct, nothing leaks, and the packaging passes.

## Checks done
- **Math**: re-solved blind by following the positions. Landing order of spots: 1, 3, 5, 7, 9, 2, 6, 10, 8, 4, so spot 2 lands
  6th and holds **card 6** (choice C). Starting pile: 1, 6, 2, 10, 3, 7, 4, 9, 5, 8. Variant: 8 spots land 1, 3, 5, 7, 2, 6, 4, 8,
  so spot 4 lands 7th and holds **card 7**. `verify.py` passes, including the brute force over all 10! piles. Every trap story
  is true as spoken ("what you'd get if…"): the plain pile lands 1, 3; the 2nd landing comes from spot 3; spot 4, not spot 2, lands
  last; a reverse stack 10, 8, 6, 4, 2 would put spot 2 8th.
- **Leaks**: checked at every line end. No 6 appears before sol1-turns L5. Slot 6 has a blank label and a "?" in L4. Spot 2's ghost
  box stays empty or "?". The starting pile appears only in sol1-finish L3. The 7 and "turn 7" appear only at variant-answer L6.
  The pre-pause scenes show face-down cards only. There are no lengths, so nothing is off-scale.
- **Packaging**: the intro is 6.5 s with 1 line. The full question card and choice chips are up at about 6.7 s. Total length is 5:38.
  Chapters are 0:00, 1:03, 2:48, 3:15, 4:16, 4:37 and 5:19, and each lasts at least 10 s. The title has 60 chars, puts the hook
  first, ends "| AMC 8 Logic Puzzle" and gives no answer. The thumb "Stacked How?" shares no word with the title, reads at 320 px
  and shows no answer. The description follows §7 and ends "(Level 5 of 5)". `pinned_comment` is present. `"mp4": "pending"` is correct.
- **Visual**: every caption fits in 2 lines. Nothing sits below y ≈ 860. All text is at least 48 px. There are no overlaps when
  each line ends (exceptions below).

## Fix list
1. **NICE** sol1-turns L2 (`Turns`, `Fly`): the green numbers 1–5 fly from under the slots to the ghost grid in straight lines. They
   cross other boxes on the way: at the line's 90 % mark a green "4" sits over the **spot 2** box and a "3" over spot 4, which
   looks like a wrong value in the answer box. Fix: use an arc for each flight. For example, add `- 120 * Math.sin(Math.PI * p)`
   to `top` in `Fly`, so the numbers pass above the grid's top row (y < 528) and drop straight into their boxes. Or start the
   flights 20 frames earlier (`flyStart = greenAt[j] + 8` → `nums[j] + 10`, landing on each spoken spot number), so they are
   all settled well before L3.
2. **NICE** sol1-turns L1: at "the card dealt on turn 3 is card 3", slot 3 shows the purple spot tag **5**. A kid sees "card 3" next
   to a card marked 5. Fix: at `wd(scene, 0, 'three')`, put a small grey "spot 5" note (48 px) under slot 3 next to the
   "turn 3 → card 3" label. Or change the label to `turn 3 → card 3 (from spot 5)` at x 560, y 560, so the reader can tell the
   purple tag (spot) from the green number (card).
3. **NICE** sol1-spots L4 (`Spots`, evs for spots 5–10): the moves run on a fixed 30-frame beat (deal 5, tuck 6, … tuck 10). The
   voice instead says "5, 7 and 9 land" and then "6, 8 and 10 go under". So spot 9 lands about 2 s after "nine", and spot 6 is
   tucked before "six" is said. Keep the move order, and add a tag pulse on each spot as its number is spoken:
   `glow: pulse(fr, wd(scene, 3, <'five'|'seven'|'nine'|'six'|'eight'|'ten'>))` for spots 5–10. Then the spoken numbers light up
   on screen even while the cards are moving in deal/tuck order.
4. **NICE** traps L8 (`Strike`, rot 55): the red diagonal strike runs through the "6" of the reverse pile and makes it unreadable.
   Fix: use a flatter strike, `Strike x={575} y={210} w={240} rot={0}` repeated per card, or simply fade the red pile to opacity
   0.35 at `wd(scene, 7, 'but')`. Optional: show why the reverse stack gives 8th, with a small grey row
   `10 → 6th, 6 → 7th, 2 → 8th` under "spot 2 → turn 8" (x 860, y 300, 48 px), since the voice states it without showing the work.
5. **NICE** try1 / try2 (`Countdown x={1680}` / `x={1690}`): the "Pause & try it!" title ends at about x = 1905–1910, only 10–15 px
   from the frame edge. Move them to `x={1640}` (try1) and `x={1650}` (try2). The question cards end at 1440 / 1420, so this still clears them.
6. **NICE** recap L3 sign-off "Happy dealing!" (narration + `SignOff text`) is the same sign-off as
   `2026-12-01-nine-cards-two-piles` in this batch ("…Happy dealing!"). Change this video's line to
   "Grab a deck, deal one and tuck one, and test it yourself. Have fun with the cards!" and set `SignOff text="Have fun with the cards!"`.
   This needs a TTS re-roll of that one line. Also update the hooks.txt row: it says "So how was his pile stacked?", but the narration says
   "So how did he stack his pile?".

## Fixed
1. done: Fly arcs 120 px above the grid; green numbers and flights now keyed to the spoken spot numbers, settled before the line ends.
2. done: label now "turn 3 → card 3 (from spot 5)".
3. done: spots 5-10 pulse on their spoken numbers (line 4 words); move order unchanged.
4. done: reverse pile struck with flat per-card strikes (rot 0) instead of one diagonal; optional 10/6/2 row skipped.
5. done: Countdown x 1640 (try1) / 1650 (try2).
6. done: sign-off "Have fun with the cards!" (narration, SignOff, hooks.txt row also corrected to "So how did he stack his pile?"); TTS re-rolled, voice check passes; chapters unchanged (same minute marks), duration 5:38.
