# Builder brief: 2026-12-25-add-your-own-digits

Question id: `amc_practice_amc10_number_theory_template:c1-747` (AMC 10, level 4, no bank figure).
Prompt: Let \(S(n)\) be the sum of the digits of \(n\). How many integers from \(1\) to \(100\) cannot be written as \(n + S(n)\) for any positive integer \(n\)?
Choices A 9 / B 11 / C 12 / **D 13** (correct_index 3) / E 14.
Core trick: 10x + y lands on 11x + 2y, so rows by tens digit climb by twos; one value is skipped between rows of the same parity (self numbers).
Skipped: 1, 3, 5, 7, 9 | 20, 42, 64, 86 | 31, 53, 75, 97. Variant: smallest skipped number above 100 → **108**.
Contract: `narration.json` (`caption_digits: true` + `captions` overrides; if a line is reworded, change its key too) + `verify.py` (runs from anywhere, asserts every number below).
Hook pattern: **guess first** (as assigned): "Could any number make 20? Guess now!"; paid off in `sol1-even` line 3. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
App-first: `"mp4": "pending"`, so NO mp4 is rendered. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the list from `tts.py`.
Duplicate check: none. Nearest: `2026-12-25-number-minus-its-digits` (n − S(n), whole blocks of ten give one value): different rule, structure and count.

## Packaging
Title (53 chars): **20 or 21: Which Is Impossible? | AMC 10 Number Theory**. Thumb hook: **"Who Gets Skipped?"**.
Pairs considered: (1, chosen); (2) "Add Its Digits: Can You Make 20? | AMC 10 Number Theory" / "Yes or no?" (runner-up); (3) "Numbers You Can Never Land On | AMC 10 Number Theory" / "Try to hit 20"; (4) "n + S(n): Which Numbers Are Missing? | AMC 10" / "Think it's 9?"; (5) "Think It's 9? Check the Evens | AMC 10 Number Theory" / "Mind the gaps".
(1) beats (2): two concrete numbers to choose between, and the hook reads whole in 30 characters. "Digit sum" / "sum of the digits" are in the first description lines.
Thumb (`ThumbFrame`): chip "AMC 10 Practice"; lines "Who", "Gets", "Skipped?" ("Skipped?" in red `#ef4343`, 96 px). Figure: two big tiles (230 px, digits ≥ 120 px) "20" and "21" side by side, both with the same dashed violet outline; an arrow into each from one tile above reading "n + its digits". Same styling on both: do not mark which one is impossible. Never 13, no choices.

## Shared figures
Colours: starts violet `#7b61ff`, landings green `#0cc281`, skipped red `#ef4343` with a dashed outline (so colour is never the only cue).

**Start → landing row** (sol1-ones, sol1-tens, sol1-rows): start tile on top (y 260), arrow down with "+ digit sum" (y 370), landing tile below (y 480). Ten columns at x = 150 + 180i (i = ones digit 0..9), tiles 130 px wide, digits 60 px. In the one-digit row, column i = 0 stays empty.

**Two-lane line** (sol1-even, sol1-odd, sol1-total, sol2, traps): true scale, x = 120 + 16v (v = value, 1..100; 100 at x 1720). Even lane y 280, odd lane y 560, labels "even" / "odd" ABOVE the left end of each lane (y 190 / 470).
- A row = one rounded green bar, 64 px high, from its first to its last landing, a dot every 32 px (one per landing) along the bar's top edge; first value left-aligned and last value right-aligned INSIDE the bar, 48 px.
- Even bars: 2–18, 22–40, 44–62, 66–84, 88–(106, cut off at 100: the bar runs off with a fade, dashed line at x 1720 labelled 100). x: 152–408, 472–760, 824–1112, 1176–1464, 1528–1720.
- Odd bars: 11–29, 33–51, 55–73, 77–95, then 99 (a short bar fading past the 100 line; put its label 99 ABOVE it, there is no room inside). x: 296–584, 648–936, 1000–1288, 1352–1640, 1704.
- A gap = red dashed ring on the lane, its number 48 px BELOW the lane (y 360 even / y 640 odd). x: 20 → 440, 42 → 792, 64 → 1144, 86 → 1496; 31 → 616, 53 → 968, 75 → 1320, 97 → 1672. Neighbouring landings are 64 px apart across a gap, twice the 32 px spacing inside a bar.
- Front odds: rings at x 136, 168, 200, 232, 264; ONE label "1, 3, 5, 7, 9" centred at x 205, y 640.

## Scenes (line indices 0-based)
- **intro** (0–1): from frame 0, tile 15 and "15 + 1 + 5"; line 0: slides to "= 21" on "twenty-one". Line 1: "? + its digits = 20" with a big violet "?"; two pills "Yes" / "No", neither marked.
- **question** (0–2): full card with choices A–E at once. Line 0 highlights "S(n) = sum of the digits of n"; line 1 highlights "1 to 100" and "cannot be written as n + S(n)". Line 2 = shared name line.
- **asked** (0–1): line 0: violet tile "start 15" → green tile "landing 21" with "15 + 1 + 5"; line 1: strip 1 … 100, legend "skipped = no start lands here" (red dashed tile holding "?", no number).
- **try1**: pause card, `<Countdown seconds={5}>`, question and choices visible.
- **sol1-ones** (0–1): start → landing row 1..9. Line 0: starts only, plus the note "digit sum of n = n, so n + n". Line 1: "1 + 1 = 2", "2 + 2 = 4" on their words, then landings 6, 8, … fill in order, ending on "9 + 9 = 18".
- **sol1-tens** (0–2): starts 10..19. Line 0: "10 + 1 + 0 = 11", "11 + 1 + 1 = 13". Line 1: two arrows between columns 11 and 12: "start +1", "ones digit +1", together "+2". Line 2: landings 11, 13, 15, … 29 fill; tag "all odd".
- **sol1-rows** (0–3): line 0: starts 20.. below the tens row (move the tens row to a compact strip at the top), "20 + 2 + 0 = 22", bracket "11 → 22: +11". Line 1: "start +10", "tens digit +1", "10 + 1 = 11".
  Line 2: column of row beginnings 11, 22, 33, 44 … with "+11" between them, tags odd / even alternating. Line 3: "10x + y + x + y = 11x + 2y".
- **sol1-even** (0–3): two-lane line, even lane only. Line 0: bars 2–18, 22–40, 44–62 slide in on their words. Line 1: 66–84, 88 on; the dot at 100 pulses with "86 + 8 + 6 = 100". Line 2: gap rings 20, 42, 64, 86 on their words, then "4 skipped". Line 3: intro row "? + its digits = 20" comes back small (y 760) with ✗ "No".
- **sol1-odd** (0–4): odd lane joins below. Lines 0–1: bars on their words, last one 99. Line 2: tag "start ≥ 100 → landing > 100" at the 100 line. Line 3: rings 31, 53, 75, 97, "4 more". Line 4: front rings light one by one with "1, 3, 5, 7, 9".
- **sol1-total** (0–1): lanes with all rings. Line 0: three groups pulse: "4 even gaps", "4 odd gaps", "5 small odds" (row y 730). Line 1: "4 + 4 + 5 = 13", Answer badge, choice D, chime at the END.
- **sol2-plan** (0–5): line 0: "100 − hits = skipped". Line 1: header "landing ≤ 100?". Then a table of starts on the left (x 100–1100), count on the right (x 1200–1800): line 2: "1 to 79" ✓ "79", note "highest: 79 → 95". Line 3: "80 → 88", "86 → 100", "7". Line 4: "90 → 99" ✓ "1", "91 → 101" ✗.
  Line 5: "92, 93, … and 100 up" ✗.
- **sol2-repeat** (0–3): line 0: "79 + 7 + 1 = 87 starts". Line 1: two violet tiles, arrows into one landing with "?". Line 2: the two lanes return with the odd / even labels lit, "+2" on one bar. Line 3: zoom on even bars 2–18 and 22–40 (the closest pair, because the first row has no start 0): brace "+20" from 2 to 22; then odd bar 11–29 with brace "+18". Panel: "next row: at least +20", "climb: at most 18". Other pairs begin 22 apart.
- **sol2-total** (0–2): line 0: "87 starts → 87 different landings". Line 1: "100 − 87 = 13" with ✓, chime at end. Line 2: tip card "Hits easier to count? Subtract. Check for repeats."
- **traps** (0–4): red trap cards. Line 0: A "5 + 4 = 9", the even gaps 20, 42, 64, 86 greyed out. Line 1: B "13 − 2 = 11", list cut at 80, with 86 and 97 beyond the cut. Line 2: C "13 − 1 = 12", ring 97 between 95 and 99. Line 3: E "13 + 1 = 14", tile 100 in a red ring with "?". Line 4: "86 + 8 + 6 = 100" and the tile turns green ✓.
- **variant** (0–1): card "What is the smallest number greater than 100 that cannot be written as n + S(n)?"
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol** (0–4): two lanes of number tiles, x = 150 + 52(v − 87), tiles 96 px wide, digits 48 px; even y 280, odd y 520; tiles up to 100 are pale grey (already covered), the ones above are green; no divider line, it would cut through tiles. Line 0: odd tiles 99, 101, 103, … 117 (x 774 … 1710). Line 1: even tiles 88 … 100, 102, 104, 106 (x 202 … 1138), then nothing.
  Line 2: empty dashed slot at 108 (x 1242) with "108?"; below, "100 → 101, 101 → 103, …, 109 → 119", tag "all odd". Line 3: "110 and up → more than 110". Line 4: the slot turns solid, Answer badge 108, chime at END.
- **recap** (0–2): line 0: tag "group by tens digit" with bars labelled 0_, 1_, 2_. Line 1: bars with first / last values and pulsing gap rings. Line 2: SignOff card.

## Global rules
- Never mark D or show 13 as a count (outside the neutral choice row) before `sol1-total` line 1; hide it through sol2 until `sol2-total` line 1. (13 as the LANDING of 11 in `sol1-tens` is fine: keep it a plain tile, no emphasis.)
- Never show that 20 is skipped, or answer Yes / No, before `sol1-even` lines 2–3. No ring or gap number before its word.
- Never show 87 before `sol2-repeat` line 0, or 108 before `variant-sol` line 2 (there only as "108?"); it is the answer only on line 4. No counters ticking through choice values.
- Wrong-choice stories are "what you'd get if…", never a claim about what students do.
- Everything above y 860, maths ≥ 48 px, rows end before x 1880.
- Chapters: The question / Solution 1: rows of landings / Solution 2: count the hits / Common traps / Your turn: a variant / Recap (≥ 10 s).
