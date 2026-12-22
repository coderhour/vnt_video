# Builder brief: 2026-12-22-gcd-sum-to-720

Question `amc_practice_amc10_mock_test_template:c2-050` (AMC 10, level 5). gcd(1,720) + gcd(2,720) + ... + gcd(720,720).
Answer **9072 (choice B)** = 48 × 21 × 9. Variant n = 200 = 8 × 25 → **1300** (= 20 × 65).
Contract: `narration.json` (60 lines) + `verify.py` (runs, asserts). App-first: `"mp4": "pending"`, do NOT render video.mp4.
Hook pattern: which is bigger / guess first ("Over 10,000, or under?"). Sign-off "You have got this!" (`SignOff text="You have got this!"`).
Title "Sum of gcd(k, 720) Without Listing | AMC 10 Number Theory" (57 chars). Thumb hook: **"Over 10,000?"**.
Runner-up "720 GCDs, One Total: Over 10,000? | AMC 10 Number Theory" lost: it spends the hook in the title (the thumb would
repeat it) and drops "sum of gcd", the words a kid or parent types.

Line numbers are 0-based within each scene (`at(scene, i)`).

## Global rules
- Never show **9072** as the result, highlight choice B, or show 1008 before `sol1-pieces` L8. The three small sums 48, 21, 9
  appear only on their lines (48 at `sol1-pieces` L4, 21 at L6, 9 at L7). The product row "48 × 21 × 9" may appear at L1 as
  "□ × □ × □" (16 sum × 9 sum × 5 sum, empty boxes) and fill in as each sum is found.
- Never show **1300** or 65 before `variant-answer` L1/L2/L3 (20 at L0, 65 at L2, 1300 at L3).
- In the 12-grid, the total 40 appears only on `sol1-grid` L7.
- Write GCD as KaTeX `\gcd(k, 720)` in equations, "GCD" in words. Math ≥ 48 px, stage above y ≈ 860.
- Colours: twos/16-part = primary green `#0cc281`; threes/9-part = purple `#7b61ff`; fives/5-part = amber (e.g. `#f59e0b`).
  Keep these three colours for the 16, 9, 5 parts everywhere (factor chips, grid axes, the three sums, the layers).
  Red `#ef4343` for traps, success `#21c45d` for the answer.

## Scenes
**intro** (figure from frame 0): a long strip of tiles, k = 1, 2, 3, … across the top, each tile with a badge underneath
showing gcd(k, 720): 1→1, 2→2, 3→3, 4→4, 5→5, 6→6, 7→1, 8→8, 9→9, 10→10, 11→1, 12→12, then "…", then 720→720 at the
right end (tile 720 slightly bigger). Badges pop left to right during L0 (seeded, deterministic). L1: a big "Σ = ?" under
the strip and two buttons "Over 10,000" / "Under 10,000" (neutral grey, neither highlighted). No answer.

**question**: L0 name line. L1–L2: full question card, KaTeX
`\gcd(1,720)+\gcd(2,720)+\gcd(3,720)+\cdots+\gcd(720,720)`, the strip shrinks to a thin band above it.
L3–L5: choice row (A 3780, B 9072, C 12096, D 21600, E 43200), each chip lights as it is read.

**asked**: L0: chip "gcd(21, 720) = 3" (21 = 3 × 7, 720 = 3 × 240: underline the shared 3). L1: big factor row
"720 = 16 × 9 × 5" with 16 green, 9 purple, 5 amber; keep it pinned top-right for the rest of the video.

**try1** (pause, hold 5, `<Countdown seconds={5}>`): question card + choices visible.

**sol1-split** (chapter "Solution 1: split into 16, 9 and 5"):
L0: under the factor row show "16 = 2⁴ (all the twos)", "9 = 3² (the threes)", "5 (the five)".
L1: "gcd(k, 720) = gcd(k, 16) × gcd(k, 9) × gcd(k, 5)" in the three colours.
L2–L3: example k = 60: "gcd(60, 16) = 4", "gcd(60, 9) = 3", "gcd(60, 5) = 5"; L3: "4 × 3 × 5 = 60" and "gcd(60, 720) = 60" ✓.
L4: a number line 1…34 with the gcd(·,16) badge under each number; brackets every 16 show the pattern 1,2,1,4,1,2,1,8,1,2,1,4,1,2,1,16
repeating; 17 and 1 highlighted together (both badge 1). Small chips "repeats every 9", "repeats every 5".

**sol1-grid** (warm-up 12 = 4 × 3):
L0: "12 = 4 × 3". L1: a 4-row grid, rows labelled by remainder ÷ 4: **1, 2, 3, 0** (top to bottom). L2: 3 columns labelled by
remainder ÷ 3: **1, 2, 0**. Then drop the numbers 1–12 in one at a time into their boxes:
row rem 1: col rem 1 → 1, col 2 → 5, col 0 → 9; row rem 2: 10, 2, 6; row rem 3: 7, 11, 3; row rem 0: 4, 8, 12.
(Check: (k mod 4, k mod 3) — 1:(1,1) 2:(2,2) 3:(3,0) 4:(0,1) 5:(1,2) 6:(2,0) 7:(3,1) 8:(0,2) 9:(1,0) 10:(2,1) 11:(3,2) 12:(0,0).)
So the grid is: row1 [1, 5, 9], row2 [10, 2, 6], row3 [7, 11, 3], row0 [4, 8, 12]. Every box filled, one each.
L3: try to put a second number into a box: ghost "1 and 13" in box (1,1), "13 − 1 = 12" shown, "13 > 12" so it's outside 1–12: red ✗.
L4: row parts (gcd with 4) to the left of each row: 1, 2, 1, 4; sum "= 8".
L5: column parts (gcd with 3) above each column: 1, 1, 3; sum "= 5".
L6: each box shows row part × column part = gcd(k, 12): row1 [1,1,3], row2 [2,2,6], row3 [1,1,3], row0 [4,4,12]
(e.g. box with 6: 2 × 3 = 6 = gcd(6, 12)). Highlight one row part and one column part meeting.
L7: "8 × 5 = 40". Then a side row: 1+2+3+4+1+6+1+4+3+2+1+12 = 40 ✓ (gcd(k,12) for k = 1…12).

**sol1-pieces**:
L0: a 16 × 9 × 5 box (isometric outline, three axes in green/purple/amber, labelled 16, 9, 5), "720 spots, one number each".
L1: the product row "(16 sum) × (9 sum) × (5 sum)" with three empty coloured boxes.
L2: "gcd(a, 16), a = 1 … 16": a 16-tile row (green), each tile with its badge 1,2,1,4,1,2,1,8,1,2,1,4,1,2,1,16.
L3: group colour: 8 odd tiles → "8 × 1 = 8"; tiles 2, 6, 10, 14 → "4 × 2 = 8".
L4: tiles 4, 12 → "2 × 4 = 8"; tile 8 → "8"; tile 16 → "16"; row "8 + 8 + 8 + 8 + 16 = 48", fill the green box with 48.
L5: nine-tile row (purple) 1…9, badges 1,1,3,1,1,3,1,1,9; L5 highlights 1,2,4,5,7,8 → "6 × 1 = 6".
L6: 3, 6 → "2 × 3 = 6"; 9 → "9"; "6 + 6 + 9 = 21", fill purple box.
L7: five-tile row (amber) 1…5, badges 1,1,1,1,5: "4 + 5 = 9", fill amber box.
L8: "48 × 21 = 1008", then "1008 × 9 = 9072" (reveal at the `<short pause>`; chime at END of line).
L9: choice B lights green; "Under 10,000" button from the intro lights green.

**sol2** (chapter "Solution 2: count in layers"):
A bar chart: 16 columns (a = 1…16), each column a stack of blocks whose height = gcd(a, 16) (unit blocks).
Build layer by layer:
L1: bottom layer: one block on all 16 columns, label "16 × 1 = 16".
L2: columns 2,4,…,16 get +1 (height 2): "8 × 1 = 8".
L3: columns 4, 8, 12, 16 get +2 (height 4): "4 × 2 = 8".
L4: columns 8, 16 get +4 (height 8): "2 × 4 = 8"; column 16 gets +8 (height 16): "1 × 8 = 8".
(Final heights must equal 1,2,1,4,1,2,1,8,1,2,1,4,1,2,1,16. Each layer band in its own tint so the four "8" bands read.)
L5: "16 + 8 + 8 + 8 + 8 = 48".
L6–L7: same for 9 (purple): 9 columns, bottom layer "9 × 1 = 9"; columns 3, 6, 9 +2: "3 × 2 = 6"; column 9 +6: "1 × 6 = 6";
"9 + 6 + 6 = 21".
L8: chip "2¹⁰" beside a long, fading list icon (no other numbers: the voice says none).

**traps** (chapter "Common traps"), trap cards red, each with its sum:
L0: "Total = 48 × 21 × 9" with 21 = 3 × **7** circled → "must be a multiple of 7".
L1: card D: "21600 = 720 × 30 (divisors)", "21600 = 2⁵ · 3³ · 5²: no 7" ✗.
L2: card E: "43200 = 2 × 21600", no factor 7 ✗.
L3–L4: card A: "8 instead of 16": "8 sum = 1+2+1+4+1+2+1+8 = 20", "20 × 21 × 9 = 3780".
L5: "720 = 2⁴ · 3² · 5": four twos → "16, not 8" ✗.
L6: card C: "12096 = 64 × 21 × 9", "16 sum = 48 ≠ 64" ✗.
(Show B 9072 = 48 × 21 × 9 ✓ small in the corner once all cards are done.)

**variant** (chapter "Your turn: two hundred"): L0: `\gcd(1,200)+\gcd(2,200)+\cdots+\gcd(200,200)`. L1: "200 = 8 × 25".
**try2** (pause, hold 5, `<Countdown seconds={5}>`): variant card visible.

**variant-answer** (chapter "Two hundred: the answer"):
L0: 8 columns (heights gcd(a, 8) = 1,2,1,4,1,2,1,8), layers: "8" + "4 × 1 = 4" + "2 × 2 = 4" + "1 × 4 = 4" → "= 20".
L1: 25 columns (thin, heights gcd(c, 25): 1 except 5,10,15,20 → 5 and 25 → 25; cap the 25 column with a break mark if it
won't fit): bottom "25"; columns 5,10,15,20,25 +4: "5 × 4 = 20".
L2: column 25 +20: "1 × 20 = 20"; "25 + 20 + 20 = 65".
L3: "20 × 65 = 1300" (reveal at the pause, chime at line end).

**recap** (chapter "Recap"): L1: "720 = 16 × 9 × 5 → 48 × 21 × 9" as the one-line rule card:
"Split into prime powers → one small GCD sum each → multiply". L2: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Over 10,000?" (96 px; "10,000" in amber/red accent). Figure: the intro strip, big:
tiles "gcd(1,720)=1, gcd(2,720)=2, gcd(3,720)=3, … , gcd(720,720)=720" (or tiles 1…12 with badges, "…", 720) and a large
"Σ = ?" — no 9072, no choices, no captions. Shares no word with the title (title: Sum, gcd, 720, Listing).
