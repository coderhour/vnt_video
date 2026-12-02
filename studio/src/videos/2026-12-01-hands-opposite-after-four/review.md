# Review: 2026-12-01-hands-opposite-after-four

Verdict: **FIXES: 7 MUST + 7 NICE**. Math correct. All fixes are on screen only (Composition.tsx), except NICE 12 and 14, which change narration.

## Checks that passed
- **Math**: solved it myself. The gap is 120 − 11t/2, and the hands are opposite when it reaches −180, so t = 600/11 ≈ 54.5 (choice D).
  `verify.py`: all checks passed. Variant: the gap is 60 − 11t/2, it reaches −90 at t = 300/11 ≈ 27.3. ✓
  Trap stories are true as spoken: B = 180 ÷ 11/2, A = 120 ÷ 11/2 (the hands overlap there), C = 300 ÷ 13/2, E = 360 ÷ 13/2 ("what you'd get if…"). 720/13 ≈ 55.4 > 55 ✓.
- **No answer leak before the reveal**: before the pause the clock shows only 4:00. The intro's half-turn arc is outside the rim and doesn't show a hand position.
  The D chip turns green on "eleven" in sol1-solve L6, and the chime plays at line end. Nothing near 54 or 55 shows before L6.
- **Packaging**:
  - The intro is 6.7 s. The question card and all 5 choices are up at 6.7 s.
  - The hook names Tariq's trap (B), which isn't next to D in value, and doesn't name the method. Its wording differs from the other hooks in `hooks.txt`.
  - Title: 57 chars, hook first, ends "| AMC 8 Clock Angles", no answer.
  - Thumb: "Just Half a Turn?" shares no word with the title, reads at phone size, shows no answer.
  - Description: the chapters match timeline.json (0:00 / 0:54 / 2:17 / 3:09 / 4:05 / 4:24 / 4:52, each ≥ 10 s), and it has "(Level 5 of 5)". The pinned comment is present.
  - Duration is 5:12.

## Fixes

1. **MUST: traps, every card header overlaps the card.** (Composition.tsx `Traps`)
   - The red header fraction at `CARD_Y + 8` sits on the card's top border.
   - Its denominator collides with the next item: B "11" with the Tariq chip, A "11" with the `120 ÷ 11/2` row, C "13" with the `6 + 1/2` row, E "13" with the "too late" chip.

   Fix:
   - In `head()`, set the header EqSplit to `y={CARD_Y + 20}`.
   - Move the content below it:
     - **A**: row 135 → 170, mini-clock cy `CARD_Y + 340` → `CARD_Y + 365`, note 432 → 470.
     - **B**: move the Tariq chip beside the header, at `x={x0('B') + 250} y={CARD_Y + 45}`. Row 212 → 170, "+ 120 ?" chip 355 → 320, note 440 → 420.
     - **C**: see item 2.
     - **E**: chip 150 → 170, note 240 → 265, row 380 → 390.
2. **MUST: traps card C, its two rows overlap.** The `6 + 1/2 = 13/2` row (+135) and the `300 ÷ 13/2` row (+255) are each about 130 px tall, so the "13/2"s overlap each other.
   Fix: row 1 → `CARD_Y + 170`, row 2 → `CARD_Y + 320`, note 395 → 470. Keep the mini clock at `CX_.C + 440`, `CARD_Y + 250`.
3. **MUST: traps L6, the card note states a false rule.** "same direction → subtract the speeds" isn't true in general. In the sibling video
   `mirror-hands-after-two`, both hands also turn clockwise, but the speeds ADD (its answer 600/13 is our trap C, and our answer 600/11 is its trap D).
   A kid who watches both gets contradicting rules. The narration says it right ("One chases the other, so subtract").
   Fix: change the note text to `one chases the other → subtract the speeds`.
4. **MUST: sol1-solve, the rows collide and the answer box is clipped.**
   - In L4 the three rows (y 110 / 245 / 375) touch, fraction against fraction.
   - In L6 the box (y 535, h 140) cuts through the "11t/2" of row 3 and through the "× 2/11 both sides" chip.
   - The `t = 600/11` fraction crosses the box border: "600" touches the top and "11" falls below it.

   Fix:
   - Rows at size 56, y 95 / 235 / 375.
   - The "× 2/11" chip at `x={1250} y={395}`, with `end={w(5, 'six')}`.
   - `Box x={RX - 30} y={515} w={690} h={160}` (bottom 675, above the choice row at 688), and the `t = 600/11` EqSplit at `y={522}`.
5. **MUST: sol2 L5, a number is shown but never said.** The bar's end label "300°" fades in on "one hundred eighty", but 300 isn't said in sol2.
   Fix: drop the `300°` label and put `+180°` (green, 48 px) centred under the green segment at `barPx(210) - 60`. Same trigger.
6. **MUST: sol1-check L1, a number is said but never shown.** "fifty-four minutes and a bit" is spoken, but 54 never appears on screen.
   Fix: change the chip text to `54 minutes and a bit: just under 55`. It is still triggered on "fifty-five". If it's too wide for the right column, use size 48.
7. **MUST: recap, the word "gain" means two things, and the fraction overlaps its label.**
   - Card 1 says "gain = head start + gap", where gain is the total degrees.
   - Card 2 says "time = gain ÷ 11/2", while the voice says "divide by its gain, 11/2" (gain as the rate), and sol2's card says "gap ÷ gain" (gain as the rate). So card 2 reads as "gain ÷ gain".
   - The `11/2` (size 80) runs into "degrees per minute" (the "2" sits on "minute").

   Fix:
   - Card 1 line: `degrees to gain = head start + gap`.
   - Card 2: `time = degrees to gain ÷ 11/2`.
   - Move the "degrees per minute" label from y 640 to y 690.

   No re-voice is needed.
8. **NICE: sol2 L3–L6, the time chip is wrong while the clock moves.** The "4:00" chip stays while the clock runs to about 4:22 and then 4:55. Fix: in `Sol2`, give the chip `end={at(scene, 2)}`.
9. **NICE: unary-plus spacing.** Separate KaTeX parts render tight ("+180", "+90") next to a spaced "120 +".
   Fix: use T`{}+ 180` in sol1-solve L3 and T`{}+ 90` in variant-answer L2 (same for `{}+ \dfrac{t}{2}` and `{}= 150`).
10. **NICE: the minute hand runs through the numerals.** The hand (255) runs through the numerals (r 232): the 12 reads "1|2" in every scene and in the thumb, and the 11 at the answer.
    Fix: minute hand length 205, hour hand 140 in `ClockG` (the check line in `SolCheck` uses `pt(255, …)` and can stay).
11. **NICE: variant-answer L4, the clock lands on the answer early.** The hands land on the answer position (minute hand about 27 min) and the green right-angle marker shows during the `<short pause>`, about 0.8 s before "three hundred over eleven" is said.
    Fix: start the tween at `ans - 60` instead of `L4 + 6`, so it lands as the answer is spoken.
12. **NICE: traps L9 suggests E is a later opposite time.** "So it can't be the first time!" suggests 720/13 is a later moment when the hands are opposite. It isn't one at all: the hands are about 185° apart then.
    Suggested reword (needs TTS): "It's a bit over fifty-five minutes, but our answer comes before fifty-five. E is just too late!"
13. **NICE: mixed words and digits in captions.** `caption_digits` leaves "one over 2" (sol1-hands L3, sol2 L2) and "Stage one" next to "Stage 2". This is a tool-level fix: convert "one over N" and "Stage one" too.
14. **NICE: shared wording with the sibling videos.** The sign-offs of all three 12-01 clock videos follow one pattern: "Next time you glance at a clock…", "Next time you see a clock…", and ours, "Next time the clock says four…". The 11-29 clock-right-angles video also has "Next time you check the time…".
    Suggested (needs TTS): "Catch a real clock at four today, and watch the hands race apart. Enjoy the chase!"

    The visuals don't copy the siblings: hands-race-to-twelve and mirror-hands-after-two have their own chapters and methods.

    Publishing note: space this video apart from mirror-hands-after-two. Each one's answer is the other's trap (600/11 vs 600/13).

## Fixed
1. done (header y+20, rows/chips/notes moved; note: card A/C notes at 440).
2. done (card C rows 170/320).
3. done (note now "chasing → subtract the speeds", shortened to fit 2 lines).
4. done (rows 56 at 95/235/375, chip hides on "six", box y522 h156, fraction size 56).
5. done (+180° label under the green segment).
6. done (chip "54 minutes and a bit: just under 55").
7. done ("degrees to gain" in both cards, label moved to y690, box h340).
8. done (4:00 chip ends at sol2 L3).
9. done (`{}+ 180`, `{}+ 90`, `{}= 150`).
10. done (minute hand 205, hour hand 140).
11. done (clock tween ends as "three hundred" is said; green marker on the same word).
12. done (re-voiced: "...our answer comes before fifty-five. E is just too late!").
13. skipped (tool-level caption_digits fix, outside this slug).
14. done (sign-off re-voiced: "Catch a real clock at four today, and watch the hands race apart. Enjoy the chase!"; hooks.txt row updated).
