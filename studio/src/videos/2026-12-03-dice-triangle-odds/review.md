# Independent review: 2026-12-03-dice-triangle-odds

Checked: blind brute force (111 good / 105 fails; pairs by big die 15/10/6/3/1; 34 of 56 shapes = 6 + 21 + 7;
1/4, 17/36, 1/2, 5/9 of 216 = 54, 102, 108, 120; d4: 34 of 64), blind re-solve (111/216 = 37/72, choice D; variant 34/64 = 17/32), `verify.py` ("all checks pass"),
narration.json vs captions, words.json-keyed cues in Composition.tsx, 50 line stills + 13 sheets, mid-line frames
240 / 4940 / 7000 / 7200 / 7235, the thumb at 1280 and at phone size (320 px), meta.json vs timeline.json.

Passes: every step and every trap story is true (C is worded "what you'd get calling it a coin flip"; B 102, E 120,
A 54, 17/28 "not a choice" all correct); card + choice row up at frame 190/196 (≤ 240); intro 5.7 s; no 111 / 37/72 /
chip-D ✓ before sol1-weights L5/L8 (✓ and chime at the end of L8); no 64 / 10 / 30 / 34 / 17/32 before their
variant-answer lines; variant and try2 cards show no choices; captions match the audio lines and stay ≤ 2 lines;
pause cards show the question, countdown 5 = hold 5; stage stays above y ≈ 860; chapters 0:00 / 0:38 / 2:44 / 3:47 /
4:28 / 5:16 match timeline.json, all ≥ 10 s (shortest: recap 16 s); title 47 chars, hook first, ends
"| AMC 8 Probability", no answer; thumb "Sides That Fit?" shares no word with the title and reads at phone size;
description / pinned comment follow SKILL §7.

## MUST fix

1. **sol2 L4** ("Sums of two up to six give one, two, three, four and five pairs. That's fifteen."): the kid isn't told
   that order counts, so "sum three → 2 pairs" is an unexplained jump (a kid lists only 1 + 2 and gets 1, 1, 2, 2, 3).
   This is the exact "rolls, not shapes" idea the video is about. Fix: split into two lines,
   "Order matters here: a sum of three is one plus two, or two plus one." (show `1 + 2`, `2 + 1` under the "3" column
   on "one plus two" / "two plus one", ≥ 48 px) then "Sums from two up to six give one, two, three, four and five
   pairs. That's fifteen." (also fixes the ambiguous "Sums of two"). Re-voice both lines.
2. **sol2 L5** ("A big five gives ten pairs, a four gives six, …"): 10, 6, 3, 1 have no "where from". Fix: make the first
   one explicit, "For a big five, sums up to five give one, two, three and four pairs: ten." and show
   `\text{big } 5 \rightarrow 1 + 2 + 3 + 4 = 10` keyed to those words; keep "A four gives six, a three gives three,
   and a two gives one." as the next line. Re-voice.
3. **sol1-shapes L4–L7** (pairs grid): only the 15 "smaller third" chips ever turn green; the 6 bigger-third shapes that
   work (223, 334, 335, 445, 446, 556) stay grey, so at "twenty-one of the thirty work" the screen shows 15 green +
   9 red + 6 grey. Fix: tint those six green on L7 (`wd(scene, 6, 'twenty-one')`, staggered) or on L4 at "bigger", so the
   green count on screen is 21 when 21 is said.
4. **sol1-shapes L8** ("Last, three different numbers: twenty shapes. Sorted by the biggest, seven of them work."):
   "seven work" has no spoken where-from (same criterion as MUST 2); `1 + 3 = 4 ✗` and `2 + 3 > 4 ✓` are shown but never
   said, and 20 chips + 7 greens + 2 check rows land in ~8.5 s. Fix: split into "Last, three different numbers: twenty
   shapes, sorted by the biggest." and "One, three, four fails: one plus three only ties four. Just seven of the twenty
   work." Key `1 + 3 = 4 ✗` to "one plus three" (highlight chip 134), the 7 greens + "7 work" to "seven".
   Drop the `2 + 3 > 4 ✓` row (or say it). Re-voice.

Note for MUSTs 1, 2, 4: each adds a line, so the line indices in `SolFails` / `SolShapes` (`at()`, `wd()` line
numbers after the split) shift, and timeline.json + the meta.json description chapters (sol2, traps, variant, recap
times) must be regenerated after tts.py. Keep the new lines ≤ ~15 words and don't open a line with a bare label.

## SHOULD

5. **traps L2**: the "555 → 1 way" / "234 → 6 ways" side note pops in at "choice" (+8 frames) and fades out with the
   window ~30 frames later (L2 starts at 415, "choice" at 379), so it is a ~1 s flash of unspoken numbers (frame 7200: not yet visible; 7235: fading).
   Drop it (the recap already shows it with "count rolls, not shapes"), or say it.
6. **traps L1–L2**: the red `Strike` over the solid red "count shapes" pill is red-on-red: at full scale (frame 7222)
   only two nubs show at the pill's ends and the line clips the tops of the letters. Use a dark (`C.ink`) or white
   strike, or make the pill outlined (`soft`) so the red strike reads.
7. **Hook pattern**: by narration.json mtime the 3 newest non-zh explainers are all-formulas (formula series),
   zeros-ones-792 (trap-first), z-fold-strip (real-world setup), then yara-raffle (real-world setup); "Roll three dice.
   Could those numbers be…" is a 3rd setup-then-question in a row. Consider guess-first: "Roll three dice. Guess first:
   do they make a triangle more often than not?" (no size claim, no answer).
8. **sol1-shapes L8**: "twenty shapes" has no where-from beyond the columns. A short on-screen `1 + 3 + 6 + 10 = 20`
   under the column headers (no voice change needed if it's just the column counts) would close it.

## NIT

9. sol1-weights L3: `\times 1` (faded) is shown but not said ("three choices for the first die, two for the next").
   Fine as is; or say "and one for the last".
10. traps L5: "54 rolls," keeps a trailing comma with a wide gap before "way too few"; drop the comma or close the gap.
   Chips E (5/9) and A (1/4) have no `start`: both are visible from L4's start, before "Choice E" / "choice A" are said;
   key them to their words.
11. variant / try2: the d4 dice are drawn as triangles labelled 1, 3, 4 in a video about triangles; fine, but a kid may
   read them as triangles. Consider a small "d4" label.
12. narration.json `title` ("Three Dice, One Triangle? | AMC 8-Style Level 5") differs from meta.json's title; harmless.

## Fixed

- MUST 1: sol2 "Order matters" line voiced; `1 + 2` / `2 + 1` shown on their words.
- MUST 2: sol2 big-five line voiced; `big 5 → 1 + 2 + 3 + 4 = 10` keyed to the words, then 4 → 6, 3 → 3, 2 → 1 on the next line.
- MUST 3: the six bigger-third working shapes (223, 334, 335, 445, 446, 556) turn green on "twenty-one" (21 green chips).
- MUST 4: sol1-shapes split; `1 + 3 = 4 ✗` on "plus" (chip 134 red), 7 greens on "seven"; unspoken `2 + 3 > 4` row dropped.
- SHOULD 5: traps 555/234 note now stays up until "three short" in the next line (~6 s).
- SHOULD 6: strike over the red "count shapes" pill is dark (C.ink).
- SHOULD 7: intro L1 is now "Guess first: could three dice rolls be the sides of a triangle?"
- SHOULD 8: `1 + 3 + 6 + 10 = 20` under the column headers.
- NIT 10: "54 rolls" comma dropped; chips E and A keyed to "choice E" / "choice A".
- meta.json chapters re-synced (0:00 / 0:38 / 2:51 / 4:04 / 4:45 / 5:33). Left: NIT 9, 11, 12.
