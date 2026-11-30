# Review: 2026-11-29-reverse-add-palindrome (independent, Opus)

Verdict: **FIXES: 2 MUST + 8 NICE**. The maths is correct.

## Checked and clean
- **Math**: re-solved blind. Round 1 = 11·s. s ≤ 9 → ss (palindrome), s = 11 → 121 (too soon); s = 10 → 110+11 = 121 ✓,
  12 → 363 ✓, 13 → 143+341 = 484 ✓, 14 → 605, 15 → 726, 16 → 847, 17 → 968, 18 → 1089 ✗. Counts 9 + 7 + 6 = **22 (C)** ✓.
  Variant: 605+506 = 1111 ✓; 726→1353, 847→1595, 968→1837, 1089→10890 ✗; total 14 = {59, 68, 77, 86, 95} → **5** ✓.
  `verify.py`: "all checks pass: answer 22 (choice C), variant 5". The trap stories are true as spoken: 30 = 22 + 8 (total-11 group 29…92),
  31 = 22 + 9 (a ninth would need tens 1 + ones 10), 21 = 22 − 55, 15 = 9 + 6. Solution 2's claims are exact: the outside columns
  = total − 9 ≤ 9, the middle doubles under 10 only up to 13, and "here" correctly hedges carry ⇒ non-palindrome (1111 carries).
  Recap rule "plus its reverse is 11 × digit total" is exactly true.
- **No answer leak**: 22 / ✓ chip only at sol1-count L4 (end); "5 numbers" badge + chime at the end of variant-answer L5; the
  pre-pause screens hold only 57/75/132/231/363/44 + choices; the hook doesn't rule out a choice or name the method. No figure, so there's no off-scale risk.
- **Packaging**: the question card shows at frame 172 (5.7 s) and the choices at frame 193 (6.4 s), inside the intro. Title 57 chars, hook first, ends
  "| AMC 8 Number Theory", no answer. Thumb has no answer, reads at phone size, and shares no word with the title. The description has a hook line, the skill-check
  link, "(Level 5 of 5)" and 7 chapters (all ≥ 20 s), and the timestamps match timeline.json. pinned_comment matches the pause card. 6:32 ≤ 7:00.
  Query test ("AMC 8 palindrome problem", "reverse and add palindrome") passes on the title and description line 1. Hook wording is distinct in hooks.txt.
- Captions ≤ 2 lines everywhere; nothing below y ≈ 860; the late edits (intro arrowhead, table tags, variant, variant-answer) were
  rendered fresh for this review and look right apart from the items below.

## Fix list

1. **MUST — traps L4 (Choice 31), `Composition.tsx` Traps ~line 696.** `<Num … d="10" kind="r">` splits "10" into two tiles,
   so the row reads `[1][1][0]` = "110" (which is total 10's round-1 value from Solution 1). That's the opposite of "not a digit".
   Fix: draw the 10 as ONE red box: replace the `Num d="10"` with
   `<Chip x={250} y={566} start={w(3,'ten')} color={RED} size={72}>10</Chip>` (keep the grey `1` tile at x=130) and move
   "not a digit" to x=430. Optionally add small muted labels "tens" / "ones" (48 px) under the two boxes at y=690.

2. **MUST — sol2 L3 (kid jump).** The screen shows round 1 for totals 10–18 as tiles `1 | total − 9 | total − 10`, but nothing
   spoken or shown says where that comes from. The kid hears "the middle digit is the digit total minus nine" with no reason.
   Fix: insert a new line before L3: **"For totals ten to eighteen, round one runs one hundred ten, one hundred twenty-one, up to
   one hundred ninety-eight."** (caption: "For totals 10 to 18, round 1 runs 110, 121, up to 198."). On screen, a small column
   `110, 121, 132, …, 198` (52 px, x≈1620–1800, right of the tiles, which end at x≈1470; y 120–620) appears as spoken. The first digit is always 1, the middle digit climbs 1→9
   and the last digit 0→8, so the tiles `1 | total − 9 | total − 10` then read as a pattern of that column. Re-TTS the one new
   line only. No leak: everything here comes after the reveal.

3. **NICE — variant-answer L2, VarAnswer ~line 790.** The `506` tiles start at `w(1,'six',1)` = the 2nd "six" ("**Six** hundred five
   plus", word frame 82), about 2 s before "five hundred six" (frame 146) is spoken. Fix: `start={w(1, 'five', 2)}`
   (the third "five" = "five hundred six").

4. **NICE — intro → question card crossfade (frames ~172–188).** The intro `<Win from={0} to={188}>` is still visible while the QCard
   fades in on top: the `+ 7 5` tiles and the bar show through under the card (frame 182). Fix: `to={wd(scene,0,'to',0,-6)}` (≈170), or give the
   Win a 6-frame fade-out ending at the card's start. The intro scene is also 274 frames (9.1 s) against "≤ 8 s". The card is up at 5.7 s,
   so this is cosmetic, but `hold: 0` on intro would trim it.

5. **NICE — traps, every card has an empty lower half.** `Card h={630}` (y 205–835) while the content ends at about y 630 (30, 15), 680 (31)
   and 720 (21). Fix: `h={540}` on all four `Card`s (bottom at 745). If you'd rather fill the space, show the trap's group chips (31: the
   total-10 row 19…91 dimmed under "like total 10" at y 560 in L3, before the L4 tiles replace it).

6. **NICE — sol1-first L1–L3.** The range labels "from 10" / "from 99" sit in the **round 1** column, so they read like round-1
   values, and "from 99" is still on row 18 in L3. Fix: change the text to "for 10" / "for 99" (matches the voice "for ten"), colour
   `C.muted`, and hide them at L2 start (`end={at(scene,1)}`), before 11, 22, … fill that column.

7. **NICE — variant-answer table.** The "round 2" / "round 1" tags on rows 1–13 sit under the column header **"round 3"**, so row 10
   reads "round 3: round 2". Fix: in VarAnswer set the tag text to "stops at round 2" / "stops at round 1" and position it at
   `left: 420` (right of the value slot), or change the ColHead `b` to "round 3" only from `w(1,'fourteen')` and give rows 10–13 no tags in that column.

8. **NICE — sol2 L4 mini-table.** The middle / doubled digits (1→2, 3→6, 4→8) are never spoken but are shown at full 54 px. Either
   shrink them to ≤ 48 px `C.muted` (the brief's own rule: "keep them small… or drop them") or have the line say them:
   "Doubled, that middle digit is two, six, eight, and stays under ten only up to total thirteen."

9. **NICE — near-twin wording (thumb).** The thumb "Flip, Add, Repeat" copies the 3-beat imperative of `2026-11-18-reverse-difference`
   ("Flip It. Subtract. Divides?", title "Flip It, Subtract: …"). Fix: thumb hook **"Until It Mirrors?"** (no word shared with the title;
   keep the same figure).

10. **NICE — near-twin wording (sign-off + description).** Sign-off "Meet me at the next one!" is nearly reverse-difference's "See you at
    the next one!". Description line 1 opens "Reverse a two-digit number and…", the same as `2026-11-18-reversed-product`. Fix: recap L3 →
    "Pick any two-digit number and count its rounds. Happy adding!" (`SignOff text="Happy adding!"`, re-TTS that line). Description
    line 1 → "57 + 75 = 132, then 132 + 231 = 363: a palindrome on round 2. How many two-digit numbers do the same?"

No other issues. The variant / try2 cards show no choices or hints, the pause countdowns equal hold (5), and SFX chimes land at the ends of lines.

## Fixed
1. MUST traps L4 (31): done. `10` is one red Chip (72 px) beside the grey `1` tile, "not a digit" moved to x=430 (tens/ones labels skipped: no room above the shortened card).
2. MUST sol2 new line: done. Inserted "For totals ten to eighteen, round one runs one hundred ten, ..., up to one hundred ninety-eight." before the general line, with a `110 / 121 / 132 / ⋮ / 198` column at x=1700 keyed to the words; all Sol2 line indices shifted.
3. NICE 506 tiles: done (`w(1,'five',2)`).
4. NICE intro/QCard crossfade: done (Win ends at the card's start); intro voice shortened to "Reverse, add, repeat! How many numbers need exactly two rounds to read the same both ways?" (voice ends about 7.7 s; "two-digit" dropped, the card says it at once; scene still 9.0 s with its end gap).
5. NICE trap cards: done (`h={540}`).
6. NICE sol1-first labels: done ("for 10" / "for 99", muted, hidden at L2).
7. NICE variant-answer tags: done ("stops at round N" at left 420).
8. NICE sol2 doubled digits: done, spoken: "Doubled, those middles are two, six and eight, and stay under ten only up to total thirteen." Rows keyed to the words.
9. NICE thumb: done, "Until It Mirrors?" (hooks.txt line updated).
10. NICE sign-off/description: done ("Happy adding!", description line 1 reworded, chapters re-copied).
Also reworded for a persistent voice-check miss: "miss as well" -> "fail too" (sol1-second), "from twenty-nine up to ninety-two" (traps L1). Duration 6:41.9.
