# Review: 2026-12-15-keep-flip-or-reroll (Opus reviewer)

Verdict: **FIXES 3 MUST + 6 NICE**. Math is correct.

**Math** (re-solved blind, verify.py OK): Bob table 0 0 0 2/9 5/9 1, fresh roll worth 8/27, Alice turns over 1/2, rolls again on 3/4, keeps
5/6: (2 + 10/9 + 16/27)/6 = 50/81 (E). The traps check out as spoken: A = 1 − 50/81; B (never turns over) = 37/81; C (never rolls again) = 16/27;
D (turns a 3 over to a 4, so row 3 is worth 2/9) = 49/81. Variant (Bob only keeps or turns over): 0 0 0 2/6 4/6 1, a fresh roll is worth 2/6, and
(1/3)(6/6 + 4/6 + 2/6) = 2/3. No leaks: the E ✓ turns green and the chime plays at the end of sol1-total L3, and 2/3 appears only on variant-answer L6.
**Packaging**: OK. Title 57 chars. Thumb "Flip It or Roll It?" shares no key word with the title and shows no answer. Intro 5.8 s, and the card and choices are up by about 8 s.
Chapters (0:50, 2:54, 3:37, 4:03, 4:19, 5:00) match timeline.json, and each lasts at least 10 s. The description has "(Level 5 of 5)", and pinned_comment is present. Duration 5:13.
**Builder deviations**: transposed Alice table, OK (see NICE 6). Question L2 chips dropped, OK: the card highlights use the intro chips' colours. Bob table
not held alone for 2 s, OK: it stays on screen the whole time as the top strip. try1 countdown at half size with no heading: see NICE 5.
**Twins**: no copied scenes. one-reroll-twenty uses a 6×6 grid and six-card-gamble a card grid, while this video uses the dice and the table strip. Only the sign-off is close to six-card-gamble's (NICE 9).
(The "late" items in --lines stills at 0.93 are pops still finishing; checked at 0.97 and in the hold: +1, = 50, Choice E ✓ and Bob wins anyway are all in place.)

## Fixes

1. **MUST: table cells (sol1-four-five, sol1-alice, sol1-total, variant-answer).** In `BobTable` (Tex size 48, cell height 120) and `AliceTable`
   (Tex size 48), the `\dfrac` values are below the 56 px KaTeX minimum and overflow their cells: 8/27, 5/9 and 2/9 run through the top and bottom borders
   (e.g. Turn over 5/9, the Roll again 8/27 column). Fix: Tex `size={56}` in both tables. Cell `height: 140`: BobTable cell `top: y + 58`
   now spans 186–326, with its label `lineHeight: '140px'`. `ARY = (r) => 334 + r * 146` (rows 334/480/626, so the table ends at 766). Row labels go to `height: 140`. Glow rect
   `top: 328, height: 444`. Bracket path at y 330. The rows below the table then no longer fit, so move them:
   sol1-alice `16/9 ÷ 6 = 8/27` to x 1320, y 420 (the "Roll again = ?" chip is gone by L2), and `2/9 = 6/27` / `6/27 < 8/27` to
   x 1320, y 420 / 560 (size 64). In sol1-total, fade the BobTable out at L1 start (its values already sit in the Alice rows). Pass a
   `yShift = -146` to AliceTable there (rows 188/334/480, ending at 620). The sum row goes to `EqSplit x={100} y={650}`, `= 100/27` to x 1080, y 650, and the ÷ 6 chip to y 670.
   variant-answer L6: move the `2/3` EqSplit from y 130 to y 380. As it stands, its pop overshoot already touches the 2/6 and 4/6 cells.
2. **MUST: sol2 pair cards, L3–L4.** The "chance 1/3" row (top PCY+282) overlaps the tag above it (PCY+224) and the "wins" fraction
   below (PCY+404). The 3 of 1/3 sits on the 27, 15 and 8 numerators. A 52 px `\dfrac` is about 120 px tall, so the rows need about 150 px pitch. Fix in `PairCard`: card
   `height: 600`, tag `y={PCY + 180}`, chance row `top: PCY + 250`, wins row `top: PCY + 410`. Move the `27 + 15 + 8 = 50` EqSplit from y 720
   to y 760 (size 64, so it ends at about 830).
3. **MUST: sol1-alice L1–L2, the 16/9 has no source.** L1 says "Average her six chances", then L2 says "Sixteen ninths" with only `16/9 ÷ 6` on screen.
   The kid never sees where 16/9 comes from. Fix (the brief's original row): at `wd(scene,0,'average')`, show the numerator
   `0+0+0+\dfrac29+\dfrac59+1` (size 56, x 1320, y 330, from the averaged strip's values, so nothing new). Then at `'sixteen'` append `= \dfrac{16}{9}`,
   and below it (y 470) `\dfrac{16}{9} \div 6 = \dfrac{8}{27}` with 8/27 at `'eight'`. No narration change.
4. **NICE: captions mix "one" and digits.** sol1-four-five L1 "a one or a 2" and L4 "turning over a one"; sol1-alice L4 "A one or a 2?";
   variant-answer L3 "only a one or a 6"; sol1-total L1 "and one."; sol2 L2 "One or 6 both…". Set the caption overrides to "a 1 or a 2",
   "a 1", "A 1 or a 2?", "only a 1 or a 6", "and 1.", "1 or 6 both end on 6."
5. **NICE: try1 pause card.** The countdown is half size with no heading, unlike try2 ("Pause & try it!" and the large countdown). Match try2:
   a "Pause & try it!" Label (56 px) at x 1460, y 610, and the countdown circle at full try2 size centred at (1460, 760), in the free area right of the choice row, ending at about 850.
6. **NICE: sol1-alice / sol1-total header.** The header "Alice's number" means "ends on" for the Bob row but "first roll" for the three move rows.
   Relabel it "Alice's roll", and change the Bob row label "Alice's chance" to "Ends on it", so each column reads "roll n → keep / turn over / roll again".
7. **NICE: recap L1 arrow.** "Bob's best moves ← Alice's choice" points from Alice to Bob, but you solve Bob first and Alice second. Use "→",
   drawn at 64 px or more (or an SVG arrow 8 px thick), so it reads "Bob's best moves → Alice's choice", the order the brief asked for.
8. **NICE: asked scene.** The bottom of the "Bob moves last and sees Alice's number" chip (about y 676) almost touches the choice row (about y 680). Raise both chips
   and the two dice by 40 px.
9. **NICE: sign-off.** "Challenge someone at home to this dice game tonight…" echoes six-card-gamble ("Grab a deck tonight and play Gwen's game
   with your family"). Optional new line (re-TTS recap L2 + SignOff text): "Next time dice come out, ask what Bob would do. Roll well!"

## Fixed
1. done: tables Tex 56, cells 140 high, ARY pitch 146 (BobTable moved to y 120 so the Alice label clears it), glow/bracket, 16/9 and 6/27<8/27 at x 1320, sol1-total Alice rows shifted -146 with own column header, 2/3 to y 380 (variant L5 dice/equations also moved down 35-40 to clear the table).
2. done: PairCard height 600, tag/chance/wins rows re-spaced, 27+15+8 at y 760.
3. done: sol1-alice shows 0+0+0+2/9+5/9+1, = 16/9, 16/9 / 6 = 8/27 (no narration change).
4. done: caption overrides for the "one" lines in narration.json (`captions`).
5. done (adapted): try1 has a 64px "Pause & try it!" label and a 0.7-scale countdown right of the choice row (full size does not fit between the card and the captions).
6. done: header "Alice's roll", row label "Ends on it" (alice/total only).
7. done: recap arrow now "→".
8. done: asked dice, eye and both chips raised 40.
9. done: recap L2 now "Next time dice come out, ask what Bob would do. Roll well!" (re-TTS, words.json rerun, SignOff text updated); duration 312.7 s, chapters unchanged.
