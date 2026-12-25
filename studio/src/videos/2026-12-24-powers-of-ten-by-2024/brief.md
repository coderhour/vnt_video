# Builder brief: 2026-12-24-powers-of-ten-by-2024

Question `amc_practice_amc10_number_theory_template:c2-060` (AMC 10-style, level 4): how many different remainders appear when 10, 10^2, 10^3, 10^4, … are divided by 2024?
Choices A 22 | B 23 | C 24 | D 44 | E 46. Answer **C, 24** (loop of 22, plus 10 and 100). Variant: divide by 1232 = 16 · 7 · 11 → **9** (loop of 6, plus 10, 100, 1000).
`verify.py` asserts every number below. Contract: `narration.json` (57 lines, 18 scenes, 6 chapters). L0 = first line of a scene. App-first: meta has `"mp4": "pending"`; do NOT render an mp4.
In `videos/<slug>/meta.json` replace the line `CHAPTERS` with the chapter lines from tts.py.
Hook pattern: **surprise** (true: 2024 possible remainders, 2000 of them never appear). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

Title + thumb pairs: (1) CHOSEN "Powers of 10 ÷ 2024: Where's the Loop? | AMC 10 Remainders" / **"Think It's 22?"**;
(2) "10, 100, 1000… How Many Remainders? | AMC 10 Number Theory" / "It Loops!"; (3) "Two Numbers Outside the Loop | AMC 10 Remainders" / "Don't Forget Them!";
(4) "2024 Possible Remainders, Most Never Show Up | AMC 10" / "So Few?"; (5) "Rows of Nines Crack This One | AMC 10 Remainders" / "99…9 ÷ 23?".
(1) beats (2): it holds the exact expression people type, and the thumb names the real trap (choice A) with no shared words.

## Global rules
- Never show 24 as a count, "22 + 2", a position number above 5, a filled-in full trail, or a highlight on choice C before s1-count (the neutral choice row on the question card is fine). 22 as a loop length: not before s1-count L2. "24 = 22 + 2" and green C only at s1-count L3.
- In s2-*, the total 24 returns only at s2-answer L1.
- Variant: never show 9, the loop length 6, or any remainder of 1232 before variant-sol.
- Never say in the intro which remainders are hit beyond 10, 100, 1000, and never print "2000 missed" or a hit counter.
- Voice says "leaves"; on screen "→ leaves 1904". No \equiv, no "mod". Never write 10^4 = 1904; write "10000 → leaves 1904".
- Colours everywhere: early remainders (before the loop) = orange #f59e0b with dark text; loop remainders = teal #0cc281; nines = violet #7b61ff; red #ef4343 only for traps; green #21c45d + ✓ only for the answer.
- KaTeX ≥ 48 px except the 24-cell trail (38 px cells, below). Stage above y ≈ 860. Captions run up to 105 characters: check for 3-line captions.

## Figure A: dot field (intro)
2024 dots = 88 columns × 23 rows (exactly 2024), pitch 18 px, dot r = 5, pale grey, x = 177 + 18·col, y = 330 + 18·row (rows end at y = 726). Dot number n (0..2023) is at col n % 88, row floor(n / 88): 0 is top left. Label "0" at the first dot, "2023" at the last one. Header at y ≈ 170: "10, 100, 1000, 10000, … ÷ 2024".

## Figure B: the trail (s1-list, s1-count, s2-answer, traps)
24 cells, each 112 × 84, radius 14, number 38 px bold:
- early: 10 at (100, 330), 100 at (240, 330);
- loop top row, left to right, x = 420 + 134·j (j = 0..10), y = 330: 1000, 1904, 824, 144, 1440, 232, 296, 936, 1264, 496, 912;
- loop bottom row, RIGHT to LEFT, x = 1760 − 134·j (j = 0..10), y = 600: 1024, 120, 1200, 1880, 584, 1792, 1728, 1088, 760, 1528, 1112.
So 1112 sits directly under 1000. Arrows between neighbours; the arrow 1112 → 1000 closes the loop upward at x = 420. (Coordinates are cell centres; the rightmost edge is 1816.)

## Scenes
**intro** (≤ 8 s; figure A from frame 0). L0 all dots glow once, label "2024 possible remainders". L1 dots 10, 100, 1000 light up teal one by one, then the rest dim. No count.

**question**: full card up by ~8 s: "How many different remainders appear when the numbers 10, 10^2, 10^3, 10^4, … are divided by 2024?" plus the neutral choices row. L0 underline the list, L1 mark "different remainders" and 2024. L2 name line, no wordmark.

**asked**: L0 a bar cut into blocks "2024 | 2024 | …" and a short leftover piece "remainder" (no numbers on it). L1 three identical tiles "?" merge into one, tag "counts once".

**try1**: PauseCard, Countdown seconds=5, question visible.

**s1-start** (chapter "Solution 1: Follow the trail"): L0 rows `10 → 10`, `100 → 100`, `1000 → 1000`, tag "smaller than 2024". L1 `10000 = 4 × 2024 + 1904` with `4 × 2024 = 8096`; tile 1904.
**s1-machine**: L0 cards "100000" (greyed) and "1904 × 10 = 19040" (bright). L1 the block picture: `10000 = [4 × 2024] + [1904]`, then × 10 under each part: `[40 × 2024] + [19040]`; first part tagged "still whole copies". L2 `19040 − 9 × 2024 = 19040 − 18216 = 824`; tile 824.
**s1-list** (figure B, empty cell outlines NOT drawn ahead: cells appear as they fill). L0 the five known tiles 10, 100, 1000, 1904, 824 fly in, all in ONE neutral colour (grouping comes later); a small "× 10, remove 2024s" machine at centre (1090, 465). L1 the cells fill quickly one at a time, ending on 1112 with a glow (land it on the spoken number). No counter, no position numbers. L2 in the middle: `1112 × 10 = 11120`, `5 × 2024 = 10120`. L3 `11120 − 10120 = 1000`; the arrow 1112 → 1000 draws, both 1000s flash.
**s1-count**: L0 a light runs once round the loop. L1 tag "nothing new". L2 loop cells turn teal, label "22 in the loop" (bracket: 11 + 11, top row and bottom row); 10 and 100 turn orange, label "2 in front". L3 `22 + 2 = 24` on the spoken number, badge "C ✓", chime at line END.

**s2-gap** (chapter "Solution 2: Rows of nines"): L0 two powers `10^a` and `10^b` with "same remainder?". L1 two bars: equal leftover pieces cancel, only whole 2024 blocks stay: "difference = whole copies". L2 `100000 − 100 = 99900 = 100 × 999`. L3 general `bigger − smaller = smaller × 99…9`. L4 `10^5 − 10^2`: gap 3, three nines (bracket under 999: "3 nines"; `5 − 2 = 3`).
**s2-split**: L0 `2024 = 8 × 11 × 23`. L1 two slots "smaller power" (orange) and "99…9" (violet); the 8 tile goes into the first; 99…9 tagged "odd". L2 `10 ÷ 8 → 2 left`, `100 ÷ 8 → 4 left`, both orange, "never match". L3 `1000 = 8 × 125` ✓ teal, "10000 = 10 × 1000 ✓, …".
**s2-eleven**: L0 `10^a = 2…2 × 5…5`; the 11 and 23 tiles move into the "99…9" slot. L1 `99 = 9 × 11`, `9999 = 99 | 99` ✓, `999 = 99 | 9` with the last 9 red "left over". L2 chip "÷11: gap even".
**s2-twentythree**: L0 `10^k → leaves 1`, so `10^k − 1 = 99…9` ✓ (23 divides it). Then the 23-walk: 2 rows × 11 tiles, BOTH left to right, x = 290 + 134·j, tiles 104 × 84 at 48 px, y = 400 and y = 580, step numbers small (≥ 28 px) outside:
 top 10, 8, 11, 18, 19, 6, 14, 2, 20, 16, 22; bottom 13, 15, 12, 5, 4, 17, 9, 21, 3, 7, 1.
 L1 first three tiles, with `10 × 10 = 100 = 4 × 23 + 8` and `8 × 10 = 80 = 3 × 23 + 11`, then the rest of the top row fills. L2 the 22 tile glows, `22 = 23 − 1`, "step 11". L3 bottom row fills; vertical links "sum 23" (10 + 13, 8 + 15, …, 22 + 1). L4 the tile 1 glows, "step 22: first 1", chip "÷23: gap = 22, 44, 66, …".
 (Step numbers up to 22 are fine here: solution 1 has already shown the answer.)
**s2-answer**: L0 chips "gap even" + "gap 22, 44, …" merge into "gap 22". L1 figure B small or two groups: "loop 22" teal + "10, 100" orange = 24 ✓, soft chime at line end. L2 tip card "Long loop? Use the nines."

**traps** (chapter "Common traps"): figure B stays as a small dimmed picture on top (y < 420, scale ≈ 0.6), trap cards below with red sums:
 L0 A `22` with 10 and 100 crossed as "forgotten". L1 B `22 + 1 = 23`. L2 side note `100 = 4 × 25`, `100 = 8 × 12 + 4`: 100 stays orange outside the loop. L3 D `2 × 22 = 44`, a light goes round the loop twice, "2 laps". L4 E `44 + 2 = 46`.

**variant** (chapter "Your turn: a variant"): L0 card "How many different remainders appear when 10, 10^2, 10^3, … are divided by 1232?" L1 `1232 = 16 × 7 × 11`. No choices. **try2**: PauseCard, Countdown seconds=5, card visible.
**variant-sol**: L0 `16 = 2×2×2×2`, `10000 = 16 × 625`. L1 orange tiles 10, 100, 1000 "3 in front" (÷16 leaves 10, 4, 8). L2 chip "÷11: gap even"; the 7-walk tiles 3, 2, 6, 4, 5, 1 appear on their words. L3 chip "÷7: gap 6", merge "loop = 6". L4 trail: orange 10, 100, 1000, then teal loop 144, 208, 848, 1088, 1024, 384 with arrow 384 → 144 (`3840 − 3 × 1232 = 144`); `6 + 3 = 9` on the spoken NINE, chime at line END.

**recap** (chapter "Recap"): L0 simple teal ring "loop length". L1 orange tail tiles attach in front: "+ early ones". L2 SignOff.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Think It's 22?" at 96 px, "22" in red #ef4343. Figure (right, about 620 px wide): orange tiles "10" → "100" at the left leading into a big teal ring of blank dots with a loop arrow, first ring tile "1000", and "÷ 2024" large in the ring's centre. Draw about 10 ring dots with a gap marked "…", so nobody can count the loop from it. Never 24, no choices. Check at scale 0.25.
