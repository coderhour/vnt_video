# Builder brief: 2026-12-15-three-rooks-off-diagonal

Question `amc_practice_amc10_mixed_template:c4-050` (AMC 10, level 5). Answer **320 (choice C)**.
Choices on screen: A 240, B 280, C 320, D 330, E 600. Variant (3 rooks, 4×4 board, off the diagonal) answer **44**.
Contract: `narration.json` (60 lines) + `verify.py` (brute force over all 600 placements; asserts every number below).
`meta.json` has `"mp4": "pending"`: app-first, do NOT render video.mp4. Its description has a `CHAPTERS` placeholder
line to replace with tts.py's chapter list.
Hook pattern: which is bigger / guess first ("more ways to dodge the diagonal, or to touch it?"; resolved on line 52:
dodge 320 vs touch 280). Sign-off: "You've got this!" (`SignOff text="You've got this!"`).

Title: "3 Rooks, 1 Forbidden Diagonal | AMC 10 Counting" (47 chars). **Thumb hook: "Dodge or Touch?"**
(shares no word with the title; it is the guess-first question). Picked over "Think It's 240? Rooks Off the Diagonal"
+ "Count Overlaps!" because the dodge-vs-touch guess matches the intro hook and a number from the problem leads the title.

## Global rules
- Line numbers below are 1-based over the whole narration (L1 = intro line 0, ... L60 = recap last line).
- Never show **320** as the answer (green / boxed / "= 320") before L31. Choice row may show it as plain choice C on L7.
- Never show **280 as the touching count** before L51 (it's only a plain choice on L7). Never show "dodge wins" before L52.
- Never show **44** before L58 (variant answer). Never show 24 or 48 as variant "answers".
- Never animate rooks through invalid squares: rooks jump square to square (pop/fade), never slide across cells.
- Rooks are identical: same glyph/colour for all three (dark `#333` rook icon on a light disc). No numbering on rooks.
- Diagonal = top-left to bottom-right (squares (r,r)), shaded red `#ef4343` at ~25% from L1 on, everywhere the board appears.
- Row r counted top to bottom, column c left to right, both 1–5. Labels 1–5 (≥ 48 px, grey) left of rows and above
  columns appear from L33 on (fine to show earlier, but they must be there by L33).

## Board coordinates (main 5×5)
Cell 120 px, board top-left at (160, 150): square (r, c) spans x = 160+120(c−1) … +120, y = 150+120(r−1) … +120.
Board x 160–760, y 150–750 (stays above y 860). Right panel for equations/cases: x 860–1880.
Light checker (#f4f6f8 / #e9edf2), thin grid lines. Diagonal squares (1,1),(2,2),(3,3),(4,4),(5,5) red-tinted.
Nothing about the figure misleads: the board is square, the diagonal is the one through the two corners named.

## Scenes

### intro (L1–L2, ≤ 8 s, chapter "The question")
Board on screen from frame 0 with the red diagonal and a valid dodging placement: rooks at (1,3), (2,5), (4,1).
L1: diagonal squares pulse once ("forbidden").
L2: two pills on the right: green "Dodge the diagonal?" and red "Touch the diagonal?" with a big "?" between / below;
to illustrate "touch", ghost a second placement in a small inset board (x 1100–1400) with one rook on a diagonal square:
(1,1), (2,3), (3,5). No numbers.

### question (L3–L7) / asked (L8–L9)
Question card on the right panel (full text, KaTeX for 3 and 5×5) by L4 (~8 s), the board stays left with the (1,3),(2,5),(4,1) placement.
L5: highlight rook (1,3)'s row and column in soft purple to show "its own row and column" (nothing else in them).
L6: diagonal pulse again; L7: choice row A 240 · B 280 · C 320 · D 330 · E 600 (≥ 48 px, `\dfrac` not needed).
L8: the five diagonal squares get a red ✕ each. L9: tiny note "identical rooks: only the 3 squares matter".

### try1 (L10): pause card, `hold: 5`, `<Countdown seconds={5}>`, question + board still visible.

### sol1-total (L11–L16, chapter "Solution 1: count all, remove the bad")
L11: diagonal shading fades to 10% (rule "forgotten"), label "no diagonal rule".
L12: three rows light up (example rows 1, 3, 4), panel row `\binom{5}{3} = 10` ("rows").
L13: three columns light up (example cols 2, 3, 5), panel row `\binom{5}{3} = 10` ("columns"). The 9 crossing
squares are the only places rooks can go.
L14: pairing: row 1 shows 3 candidate squares (cols 2,3,5) → pick (1,2); row 3 now 2 candidates (cols 3,5) → pick (3,5);
row 4 has 1 left (col 3) → (4,3). Panel: `3 × 2 × 1 = 6`.
L15: panel `10 × 10 × 6 = 600`, 600 big. L16: diagonal shading returns to full red; "remove placements that use a diagonal square".

### sol1-one (L17–L21)
L17: rook on (2,2), glow; counter "5 diagonal squares" (each diagonal square flashes once in turn, then back to (2,2)).
L18: row 2 and column 2 crossed out (grey strike), the remaining 4×4 (rows 1,3,4,5 × cols 1,3,4,5) outlined in purple.
L19: panel `\binom{4}{2} = 6` rows, `\binom{4}{2} = 6` cols, `2` pairings. Example 2 rooks on the 4×4: (1,4), (5,3).
L20: panel `6 × 6 × 2 = 72`, then `5 × 72 = 360`.
L21: running total `600 − 360 = 240` with a "Done?" stamp then "Not yet!" (amber, not red-trap yet).

### sol1-overlap (L22–L29)
L22: show placement (1,1), (3,3), (4,2): two rooks on diagonal squares, both glow red.
L23: two red "−1" tags fly onto this placement (one from each diagonal rook): "subtracted twice". Counter "1 placement".
L24: "+ add back: placements using 2 given diagonal squares".
L25: example pair (1,1) and (3,3); cross out rows 1,3 and cols 1,3; the 3×3 left over (rows 2,4,5 × cols 2,4,5) outlined,
its 9 squares get a soft dot each (note: these include (2,2),(4,4),(5,5), that's correct). Panel `\binom{5}{2} = 10`, `9`.
L26: panel `10 × 9 = 90`, "+90".
L27: placement (2,2), (3,3), (5,5): all three red. Tally strip: "−1 −1 −1" (three tags, one per rook).
L28: tally adds "+1 +1 +1" (one per pair: {2,3}, {2,5}, {3,5}) → net "0: still in!".
L29: panel `\binom{5}{3} = 10`, "−10".

### sol1-answer (L30–L32)
L30: big row `600 − 360 + 90 − 10` built term by term on the words.
L31: `= 320`, choice C turns green with chime at END of line. Answer moment = the strong motion beat.
L32: small summary table on the panel: "1 diagonal rook: −1", "2: −2 +1 = −1", "3: −3 +3 −1 = −1" (each bad placement removed once).

### sol2-setup (L33–L36, chapter "Solution 2: rows, then columns")
Fresh board, row labels 1–5 left, column labels 1–5 top (≥ 48 px).
L34: square (2,2) highlighted with its "2" row label and "2" column label both lit.
L35: rows 1, 2, 3 highlighted (top three rows). "Then pick 3 columns" chip.
L36: column number chips 1 2 3 4 5 on the panel; 1,2,3 in purple (the rows), 4,5 grey; text "only 4, 5 are left → share ≥ 1".

### sol2-cases (L37–L43)
Panel shows three case cards stacked (each: label, small 3×3 mini-grid rows {1,2,3} × chosen cols, count). Mini grids:
cells (row r, column c) with c = r marked red ✕.
L37: Case 1 card: cols {1,2,3}; 3×3 mini-grid with its diagonal ✕.
L38: show the two pairings as two mini-grids: rows 1,2,3 → cols (2,3,1) and (3,1,2). "2 ways".
L39: Case 2 card: cols {1,2,4}; only (1,1) and (2,2) are ✕ (col 4 has no ✕). List the 3 pairings
(rows 1,2,3 → cols): (2,1,4), (2,4,1), (4,1,2). "3 ways".
L40: column sets shown as chips: {1,2,4} {1,3,4} {2,3,4} {1,2,5} {1,3,5} {2,3,5} → "6 × 3 = 18".
L41: Case 3 card: cols {1,4,5}; only (1,1) ✕.
L42: "6 − 2 = 4" (the 2 pairings using (1,1) flash red then fade: (1,4,5) and (1,5,4) i.e. row 1→col 1).
L43: chips {1,4,5} {2,4,5} {3,4,5} → "3 × 4 = 12".

### sol2-answer (L44–L47)
L44: `2 + 18 + 12 = 32` (rows 1, 2, 3). L45: "10 row choices", L46: `10 × 32 = 320` green, "Same answer!".
L47: two pills compare: "Inclusion-exclusion: big formula" vs "Rows then columns: small cases".

### traps (L48–L52, chapter "Common traps")
One red trap card per line, each with its sum:
L48 E: "600 = ignores the diagonal". L49 A: "600 − 360 = 240: double-diagonal placements removed twice".
L50 D: "600 − 360 + 90 = 330: all-diagonal ones never removed". L51 B: "360 − 90 + 10 = 280 = placements that TOUCH".
L52: hook pills return: green "Dodge: 320" vs red "Touch: 280", check mark on Dodge; small `320 + 280 = 600`.

### variant (L53) / try2 (L54, pause, `hold: 5`, `<Countdown seconds={5}>`) / variant-answer (L55–L58)
Variant board 4×4, cells 140 px, top-left (180, 170) → x 180–740, y 170–730, red diagonal (1,1)…(4,4), card
"3 rooks · 4×4 · off the diagonal · how many?". Example dodging placement: (1,2), (2,4), (4,3).
L55: `4 × 4 × 6 = 96` (row choices `\binom43=4`, column choices 4, pairings 6).
L56: rook on (1,1), cross out its row/col, 3×3 left outlined: `3 × 3 × 2 = 18`.
L57: `4 × 18 = 72` "−72"; then pair example (1,1),(2,2) with the 2×2 left (rows 3,4 × cols 3,4, 4 spots dotted):
`\binom42 = 6`, `6 × 4 = 24` "+24".
L58: `96 − 72 + 24 − 4 = 44`, 44 green + chime at line end.

### recap (L59–L60, chapter "Recap", hold 4)
L59: one-line rule card "Count all → subtract the bad → fix the overlaps" with the board's red diagonal small beside it.
L60: `<SignOff start={at(recap, 1, 0.1)} text="You've got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: "Dodge or Touch?" ("Dodge" green, "Touch" red).
Figure: the 5×5 board big (about 560 px square, right half), red diagonal, dark rooks at (1,3) and (4,1); the third
rook shown as a choice within its row 2: solid with a green ring at (2,5) (dodge) and ghosted with a red "?" on diagonal
square (2,2) (touch). Both options are valid with the other two rooks (columns 5 and 2 are free). No numbers, no
choices, no answer.
