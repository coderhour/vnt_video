# Review: 2026-12-15-five-gaps-add-21 (Opus, independent)

Math: re-solved blind. The top team sum is 38, so the only top teams are {4,7,8,9,10} and {5,6,8,9,10}, each with 3 × 4! = 72 matchings, giving 144 (A). Variant: the top sum is 24, so the teams are {3,6,7,8} and {4,5,7,8}, 2 × 6 each, giving 24. verify.py: OK. Every trap story checks out as spoken (192 = 2·4·24, 216 = 3·72, 240 = 2·5!, 288 = 2·144). The sol1-sets L4 claim ("every other way to drop two repeats a number, or lands on one of these") is true. The sol2 counts (3·4·3·2·1 and 4·3·3·2·1) are right.
No leaks: before the pause only the (1,2)…(9,10) example (total 5) shows. Chips appear at once at 5.2 s. Intro is 5.2 s. 144 first appears on sol1-total L2. The variant's 24 first appears on variant-answer L1 as the top sum. Off-scale does not apply. The title does not leak: 945 is the total, far from every choice. Duration 5:36. Chapters 0:00 / 0:59 / 3:02 / 3:49 / 4:25 / 5:20 are all ≥ 10 s. meta.json is valid, the title is 57 chars, the description has "(Level 5 of 5)", and pinned_comment is present.
Sync is OK on the mid-line frames I rendered at word + 10 f: "= 5 / too small", "= 38 ✓", the bottom 6 and 7 tokens, "3 choices", "= 72" in sol2, "Top = 24", the 4,5,7,8 row, and "= 12". The line-end contact stills only catch them mid-pop. Counter circles are 72 px with 48 px digits, and nothing is below y 860.
Near-twin 2026-12-14-card-pairs-odd-sums: different method, scenes and wording, nothing copied. No other 2026-12-14/15 video uses c3-005.

## Fixes

1. **MUST: Thumb / title share the key word "21".** The title is "945 Pairings, Gaps Sum to 21: How Many?" and the thumb hook is "Hit 21 Exactly?". The thumb also shows a "= 21" badge, so 21 appears twice on the thumb and once in the title. Fix in `Thumb` (Composition.tsx l.730): change `lines` to `['Hit It', <span key="u" style={{ color: RED }}>Exactly?</span>]`. Keep the orange "= 21" badge as the figure's number. The hook then shares no word with the title.
2. **NICE: Thumb token digits at phone size.** At 0.25 scale the 1–10 digits are about 8–9 px, a smear. The hook and the "= 21" badge read fine, and the figure still reads as "five pairs". If you want the digits to read, make the dashed arcs and "?" pills smaller (pill r ≈ 22) and use the freed height to grow the tokens to r ≈ 34 (row width stays within the right half: 10 × 68 + gaps).
3. **NICE: trap cards are empty for the first half of each trap line** (traps L1, L2, L4: the red card is blank while "Choice B, 192…" / "Choice C, 216…" are spoken, about 2–3 s). Chips show the number, so shown == said holds. Fix: start each card's KaTeX row at the choice-number word (`wd(scene, 0, 'one')` for 192, `wd(scene, 1, 'two')` for 216, `wd(scene, 3, 'two')` for 240) instead of at the reason words.
4. **NICE: traps L1, the strike makes the note unreadable.** The `Strike` at y 487, w 700 runs through the middle of "tight number: 4 partners". Fix: shorten it to strike only "4 partners" (x ≈ 330, w ≈ 200), or drop the strike and colour "4 partners" red, keeping the green "should be 3" pill below it.
5. **NICE: trap D, 120 has no "where from".** Spoken: "matches each team all one hundred twenty ways". Every other count in the video is built up, but this one isn't. Fix: split the line into two (captions stay ≤ 2 lines):
   - "Choice D, two hundred forty, matches each team every way: five times four times three times two times one, one hundred twenty."
   - "But that lets a bigger number sit on the bottom."
   On screen, add the row `5 × 4 × 3 × 2 × 1 = 120` above `2 × 120 = 240` (≥ 56 px).
6. **NICE: sol1-team1 L3, the red ✗ links tangle.** The dashed red lines 4→5 and 4→6 cross the green 4→2 / 4→3 links, and the two ✗ marks sit on top of each other near x 1000–1070, y 370. Fix: draw the red links as curves under the bottom row (bottom row y ≈ 450, apex y ≈ 560) or put a single ✗ on each of tokens 5 and 6 instead of on the links.
7. **NICE: variant-answer L6, confetti over "= 24".** Confetti particles cover the "=" and the left edge of 24 at the reveal (around x 480–740 / y 700–780 at full scale). Fix: emit the confetti from behind the row (lower z-index), or offset its origin to the right (x ≈ 1100, y ≈ 600).
8. **NICE: the sign-off is too close to other batch sign-offs** ("Deal a few cards tonight and hunt…" in no-step-up-pairs, "Deal six cards after dinner…" in six-card-gamble). Its SignOff card also wraps with "soon!" alone on line 2. Fix: recap L2 = "Write one to ten on scraps of paper, and build your own top team. Catch you later!", and set the same `text` on `SignOff`. This needs a TTS re-roll of that one line.
9. **NICE: mixed words and digits in captions.** "3 takes one or 2", "1 has one", "numbers one to 10". Fix: add caption overrides in `narration.json` `captions`: "3 takes 1 or 2", "1 has 1", "numbers 1 to 10".

## Fixed
1. Thumb hook: done ("Hit It / Exactly?"; corrected row appended to hooks.txt).
2. Thumb token digits: done (tokens 64 px / 40 px digits, pills 52 px); digits read on the still.
3. Trap cards blank early: done (rows start at the choice-number word: 'one', 'two', 'two').
4. Trap B strike: done (strike dropped; "4 partners" in red, "tight number:" in ink).
5. Trap D "where from": done (line split into 3 lines; rows "240 = 2 × every way", "5×4×3×2×1 = 120", "2 × 120 = 240"). Traps now has 7 lines.
6. sol1-team1 red links: done (replaced by one ✗ under tokens 5 and 6).
7. Confetti over "= 24": done (origin moved to x 1550, y 700).
8. Sign-off: done (recap L2 = "Write one to ten on scraps of paper, and build your own top team. Catch you later!"; SignOff card shortened to one line: "Write 1 to 10 on scraps, and build your own top team!").
9. Caption digit overrides: done (1 to 10, 1 has 1, 3 takes 1 or 2, etc.). Chapters in meta.json updated (4:31 / 5:27); duration 5:43.
