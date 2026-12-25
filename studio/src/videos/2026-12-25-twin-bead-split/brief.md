# Builder brief: 2026-12-25-twin-bead-split

Question `amc_practice_amc10_counting_template:c5-066` (AMC 10, level 4)
Prompt: How many strings of \(8\) letters, each \(A\), \(B\) or \(C\), contain an even number of \(A\)s and an even number of \(B\)s? (Zero is even.)
Choices A 1024, B 1640, C 1641, D 1681, E 3281. Answer **1641 (C)**. `verify.py` asserts every number below.
Core trick: the number of Cs is forced to be even, so split by Cs; or overlap three even counts in a 2×2 table (inclusion–exclusion).

App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **real-world setup** (twins sharing beads fairly = both counts even). 60 narration lines, `caption_digits: true` + `captions` map.
Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="Keep that pencil moving!" />`.
`CHAPTERS` in meta.json = placeholder for the chapter lines from tts.py.
Duplicate check: no made video asks this. Nearest: even-shading-grid and cube-edges-even-red (parity, but forced last row / graph), hidden-aba-key
(also A/B/C strings, a different question; it uses a door lock, so do not draw a lock or keypad here).

Title (54 chars): "8 Beads, 2 Colors Must Come Out Even | AMC 10 Counting". Thumb hook: **"Fair for Twins?"**
Pairs considered: (1) the chosen one; (2) "Even As, Even Bs: How Many Strings?" + "Just a Quarter?" (accurate, dry); (3) "Is It Exactly a Quarter of
the Strings?" + "1 of 4 Boxes" (needs the solution first); (4) "Think It's 1640? Count Again!" + "One Is Missing" (gives the answer away);
(5) "Can Twins Split These Beads?" + "Two Even Colors" (hides that it is a counting problem). Chosen beats (2): it can be pictured at once, and
the search words "strings", "even number" and "counting" are in the first 3 description lines.

## Global rules
- Bead = circle with its letter inside, always: A = amber (dark letter), B = blue (white letter), C = clear (white fill, grey outline, grey letter).
  Color is never the only cue. An empty spot = dashed circle, no letter.
- Standard 8-bead row: x = 400 + 160·i (i = 0…7), y = 420, r = 60, thin thread behind it from x 300 to 1620. "Spot 1" is the leftmost.
- Never show 1641 as the answer (green badge, choice C highlighted) before `sol1-cases` line 7. Before it, all five choices look the same.
  In `sol2-table` the both-even box shows "?" until line 6. Chimes go at the END of those two lines and of the last `variant-sol` line.
- Do not show "clear beads: even" or a clear counter before `sol1-clear` line 2. Intro / question / asked / pause show no clear count.
- 1640 appears only in the choice row before `traps`. Never let the running sum in `sol1-cases` stop on 1640: show the sum in one step at line 7.
- 547 only at `variant-sol` line 4; "clear beads: odd" not before `variant-sol` line 0.
- Use KaTeX for powers and products, digits ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. Green = answers, red = traps only.

## Scenes (line numbers from 0)
**intro** (≤ 8 s, visible from frame 0): the 8-bead row B A C A B B C B on its thread.
0: a light passes over the beads; labels "amber", "blue", "clear" under one bead of each as spoken.
1: two simple round twin faces at (700, 700) and (1220, 700). The 2 ambers slide down, one to each twin; then the 4 blues, two to each.
The clear beads stay on the thread, no comment on them.

**question**: question card with the full text and the choice row up by ~8 s. 0: name line, card settles. 1: mark "8 letters" and "A, B or C".
2: mark "even number of As", "even number of Bs", then "(Zero is even.)". 3: choices A, B, C pulse as spoken. 4: D, E.

**asked**: 0: letters A, B, C morph into the three beads; an 8-spot row of dashed circles below. 1: two short strings side by side,
A B and B A, with "≠" between. 2: two check boxes: "ambers: even" (amber), "blues: even" (blue), and "AND" between them.

**try1**: `<Countdown seconds={5}>`, question and all five choices visible.

**sol1-clear**: 0: legend; the clear bead is lit, with "no rule?". 1: equation builds: "8 − (even ambers) − (even blues)". 2: "= even", the
clear bead gets an "even" tag. 3: five tiles "0, 2, 4, 6, 8 clear" at x = 320 + 320·i, y = 640; they stay as the case list.

**sol1-fill**: standard row with clear beads fixed at spots 3 and 6; spots 1, 2, 4, 5, 7, 8 dashed.
0: the two clear beads drop in, tile "2 clear" lit. 1: spots 1, 2, 4, 5, 7 fill A, B, A, A, B; spot 8 stays dashed with "last". 2: a "×2" over each
of the five filled spots; "2⁵ = 32". 3: counter "ambers so far: 3 → odd", last bead lands amber. Then the row changes to A, B, B, A, B
(spots 1, 2, 4, 5, 7): "ambers so far: 2 → even", last bead lands blue. 4: "last bead: forced"; then "blues = 6 − ambers = 6 − 2 = 4, even".

**sol1-places**: standard row, all dashed. 0: a clear bead over the row "8 spots", a second "7 spots"; "8 × 7 = 56". 1: the two clear beads
trade places and the row looks identical; "56 ÷ 2 = 28 places". 2: "28 × 32 = 896"; it flies to the tile "2 clear".

**sol1-cases**: table with 5 rows (y = 200 + 110·i), columns: clear count (x 260), places (x 700), colorings (x 1120), strings (x 1560).
The row for 2 (28, 2⁵ = 32, 896) is already filled.
0: row 0: "1 place", "2⁷ = 128", 128, with a small note "8 spots, last one forced". 1: row 4 places: "8·7·6·5 / (4·3·2·1) = 70". 2: "2³ = 8", 560.
3: row 6 places: a mini row where 2 dashed spots move, "choose the 2 that aren't clear: 28". 4: "2¹ = 2", 56. 5: row 8: C C C C C C C C mini string,
"0 ambers ✓ 0 blues ✓", 1 (no "2^…" in the colorings cell: write "nothing to color"). 6: under the last column a line and "+", total "?".
7: "128 + 896 + 560 + 56 + 1 = 1641", green badge, choice C; chime at the end.

**sol2-swap**: 0: only the check box "ambers: even" is lit; the blue rule is greyed. 1: "3 × 3 × … × 3 = 3⁸ = 6561".
2: string B B A C A B C A; a pointer steps over spots 1 and 2 (blue) and stops at spot 3; the amber flips to clear, giving B B C C A B C A, drawn
below it and joined by a two-way arrow. 3: tags: "3 ambers: odd" on the upper, "2 ambers: even" on the lower, and "1 pair = 1 even + 1 odd".
4: string of 8 blue beads: "nobody to swap", "0 ambers: even". 5: "6561 − 1 = 6560", "6560 ÷ 2 = 3280", "3280 + 1 = 3281" (three rows).

**sol2-table**: 2×2 table of equal boxes, 260 px each, left x 220, top y 240, gap 10. Rows: "ambers even", "ambers odd". Columns: "blues even", "blues odd".
Work rows on a right panel (x 960–1860).
0: three chips "ambers even: 3281", "blues even: 3281", "clears even: 3281"; tiny note "amber: all blue left over · blue: all amber · clear: all blue".
1: table draws; top row outlined (amber), then left column (blue), each with its 3281 at the edge. The both-even box shows "?".
2: top-left lit with "8 − even − even = even"; bottom-right lit with "8 − odd − odd = even"; both joined by a grey diagonal band "clears even: 3281".
3: "3281 + 3281 + 3281 = 9843"; a dot drops into each box each time it is covered. 4: boxes now hold 3 dots (top-left) and 1, 1, 1; label "×3" and "×1".
5: one dot leaves every box, "9843 − 6561"; two dots stay in the top-left. 6: "= 3282", "3282 ÷ 2 = 1641", "?" turns into 1641, green, check on C, chime at the end.
7: tip card: "long string → many cases → use the table"; the table stays small on the left.

**traps** (red cards, each with its sum):
0: B "128 + 896 + 560 + 56 = 1640" and the all-clear string with "+ 1 forgotten". 1: E "ambers even: 3281 ✓", "blues: not checked ✗".
2: D string A A C B | B C B A cut in the middle; "even ambers in 4 beads: (3⁴ + 1) ÷ 2 = 41"; "41 × 41 = 1681".
3: left half "2 ambers ✓", right half "2 blues ✓", then the whole string: "3 ambers ✗, 3 blues ✗".
4: A "places: 1 + 28 + 70 + 28 + 1 = 128", "128 × 8 = 1024". 5: the table's colorings column 128, 32, 8, 2, 1 with only the 8 lit.

**variant**: 0: card "7 beads, each A, B or C. Even ambers, even blues." with 7 dashed spots (x = 480 + 160·i), the 7 highlighted.
**try2**: `<Countdown seconds={5}>`, variant card visible, "How many strings?".
**variant-sol**: 0: "7 − even − even = odd", tiles "1, 3, 5, 7 clear". Then a 4-row table like `sol1-cases`:
1: "7 places × 2⁵ = 224" (6 spots left, last forced). 2: "7·6·5 / (3·2·1) = 35", "35 × 2³ = 280". 3: "choose the 2 that aren't clear: 7·6 / 2 = 21",
"21 × 2 = 42"; then "all clear: 1". 4: "224 + 280 + 42 + 1 = 547", green badge, chime at the end.

**recap**: 0: "ambers even + blues even" with an arrow to "clears: forced even (8 beads) / forced odd (7 beads)". 1: SignOff.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; lines "Fair for", "Twins?" ("Twins?" in red). Right side: the string A B C A A C B A as beads in two rows of four on one
curved thread, r ≥ 62 px, letters ≥ 60 px; a small twin face under each end. No number, no choices, no caption, never 1641.
Check at scale 0.25 that the three bead colors are easy to tell apart.
