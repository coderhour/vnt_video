# Builder brief: 2026-12-22-tracks-crossed-twice

Question `amc_practice_amc10_mock_test_template:c2-109` (AMC 10, level 5). Answer **1430 (choice A)**.
Choices on screen: A 1430, B 2002, C 2288, D 2574, E 3003. Variant (same rules, (0,0) to (5,5)) answer **72**.
Contract: `narration.json` (60 lines, `caption_digits: true`, coordinate / formula captions in `captions`) + `verify.py`
(brute force over all 3432 paths: switch tally {0: 858, 1: 1144, 2: 858, 3: 416, 4: 130, 5: 24, 6: 2}; asserts every
number and every example path below). Don't change maths or meaning.
`meta.json` has `"mp4": "pending"`: app-first, do NOT render video.mp4. Replace its `CHAPTERS` placeholder line with tts.py's chapter list.
Hook pattern: real-world setup (taxi on a street grid, train tracks along the diagonal = the line y = x; crossing the tracks = a switch).
Sign-off: "See you at the next one!" (`<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`).
Related older videos (good code bases for the grid / counting table): `2026-11-19-paths-under-diagonal` (Catalan table, 5x5),
`2026-11-30-one-touch-diagonal` (cutting a path at a touch point and multiplying pieces), `2026-12-21-diagonal-step-paths`.

Title: "3432 Paths: Cross y = x At Least Twice? | AMC 10 Counting" (57 chars). **Thumb hook: "Over, Under, Over?"**
(no word shared with the title). Pairs considered:
1. "Cross the Diagonal Twice: How Many Paths? | AMC 10 Counting" / "Over, Under, Over?"
2. **"3432 Paths: Cross y = x At Least Twice? | AMC 10 Counting" / "Over, Under, Over?"** (chosen)
3. "Grid Paths That Switch Sides Twice | AMC 10 Counting" / "Cross the Tracks?"
4. "Think It's 2574? Count the Switches | AMC 10 Counting" / "Two Crossings?"
5. "Over and Back: Paths Across y = x | AMC 10 Counting" / "How Many Routes?"
Chosen over #1: a number from the problem leads, "at least" is exact (pair 1's "Twice" reads as exactly two), and "y = x" is the search word.
Query test: "AMC 10 lattice paths y=x", "grid paths crossing diagonal", "Catalan numbers AMC 10" -> title + description lines 1-3.

## Global rules
- L-numbers are 1-based over the whole narration (L1 = intro first line ... L60 = "See you at the next one!").
  Map: intro L1-2, question L3-9, asked L10-13, try1 L14, sol1-plan L15-18, sol1-table L19-28, sol1-zero L29-30,
  sol1-one L31-38, sol1-answer L39-40, sol2 L41-48, traps L49-52, variant L53, try2 L54, variant-answer L55-57, recap L58-60.
- Never show **1430** as a result before L40 (only as plain choice A in the choice row from L8).
  **The counting table stops at x = 7, y = 7. NEVER extend it to (8, 8)**: the next Catalan number is 1430 = the answer, and showing
  it would look like the answer is "just the next Catalan number" (it's a coincidence for 7; the variant gives 72, not 132).
- In L39 show the subtraction as one row "3432 − 858 − 1144 = ?" and reveal "= 1430" on L40. Never show an intermediate
  "3432 − 858 = 2574" or "858 + 1144 = 2002" in Solution 1 (both are wrong choices D and B); those appear only on the trap cards.
- Never show **72** before L57 (variant corner stays "?"), and never show 54 (the exactly-two count) anywhere.
- Plane: maths coordinates, y UP. Suggested: origin at screen (240, 815), 1 unit = 95 px, so (7, 7) is at (905, 150).
  Right panel x ≈ 980–1880 for question card, sums, trap cards. Stage stays above y ≈ 860 (captions).
- The line y = x: drawn as **train tracks** (two thin grey rails + short ties, or a dashed dark line with tie marks) from (0, 0) to
  (7, 7). Region below the line: faint green tint; region above: faint purple tint (both ~8%, NOT red: red = traps).
  Path segments are coloured by side: below-the-line parts green `#0cc281`, above-the-line parts purple `#7b61ff`.
  A **switch** = an orange ring (amber) on the diagonal point where the colour changes. A **touch / bounce** = small grey ring.
- Paths animate step by step from lattice point to lattice point (no smooth tween through off-grid points).
- Table numbers sit in small rounded tags centred on lattice points, ≥ 48 px; 3-digit numbers (132, 165, 297, 429) must fit 95 px.

## Example paths (all checked in verify.py; R = right, U = up)
- E2 (two switches, used in intro, L6, L10–L11; the Thumb uses its mirror E2m): `RRUU UURR RRUU RU` -> (0,0)(1,0)(2,0)(2,1)(2,2)(2,3)(2,4)(3,4)(4,4)(5,4)(6,4)(6,5)(6,6)(7,6)(7,7).
  Switches at (2, 2) and (4, 4) (orange rings); (6, 6) is a bounce (grey ring, stays below).
- Bounce path (L12): `RU RU RRRRR UUUUU` -> touches (1,1), (2,2), then along y = 2 to (7,2) and up to (7,7). 0 switches.
- E0 (zero switches, L19): `RRURURRUUURURU` -> (1,0)(2,0)(2,1)(3,1)(3,2)(4,2)(5,2)(5,3)(5,4)(5,5)(6,5)(6,6)(7,6)(7,7). All green.
- E1b (one switch, sol1-one L31–L35): `RRUU UURURRURUR` -> (1,0)(2,0)(2,1)(2,2) | (2,3)(2,4)(3,4)(3,5)(4,5)(5,5)(5,6)(6,6)(6,7)(7,7).
  Crosses at (2, 2) (orange ring); touches (5,5) and (6,6) but stays above (grey rings) = "neither piece crosses".
- B (bad path for sol2): `RUURRRUURURURU` -> (1,0)(1,1)(1,2)(2,2)(3,2)(4,2)(4,3)(4,4)(5,4)(5,5)(6,5)(6,6)(7,6)(7,7).
  First touch of y = x + 1 at (1, 2). Mirrored first part: (0,0)->(−1,1), (1,0)->(−1,2), (1,1)->(0,2), (1,2) stays.

## Scenes
**intro (L1–L2, ≤ 8 s, figure from frame 0)**: 7×7 street grid (streets = grid lines, light grey), train tracks on the diagonal,
a small taxi icon (simple yellow rounded rect is fine) at (0, 0). L1: label "tracks" on the diagonal. L2: the taxi drives E2
step by step; each time it crosses at (2,2) and (4,4) an orange ring pops with a counter "crossings: 1", "crossings: 2"; no other numbers.

**question (L3–L9)**: question card on the right (bank prompt, KaTeX) + choice row A–E (1430, 2002, 2288, 2574, 3003) by ~8–10 s;
the grid shrinks/moves left and stays. L3: mark (0,0) "start", (7,7) "end". L4: "14 steps: → or ↑" chip. L5: line label "y = x".
L6: on E2, the off-line points get small dots in their side colour (green below / purple above) in order, a "list" strip of
coloured dots builds in the panel, skipping the on-line points (2,2), (4,4), (6,6): (1,0) G, (2,0) G, (2,1) G, (2,3) P, (2,4) P, (3,4) P,
(5,4) G, (6,4) G, (6,5) G, (7,6) G (G green, P purple); the two places in the strip where the colour changes (after the 3rd and the 6th dot) are underlined orange. L7: goal "at least 2 switches". L8 choice row highlights each value as read. L9 name line.

**asked (L10–L13)**: L10: the orange rings on E2 pulse; "switch = crossing the line". L11: replay E2 with rings at (2,2), (4,4)
labelled "1", "2", and (6,6) grey "bounce". L12: bounce path drawn alone, grey rings at (1,1), (2,2), a big "0 switches" tag.
L13: goal pill "count paths with 2 or more switches".

**try1 (L14)**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-plan (L15–L18)**: L15: chips "2, 3, 4, 5, 6 switches" (many cases, fanned out, slightly greyed). L16: those chips fade, two
chips "0 switches" + "1 switch" in a box labelled "the opposite", and a pill "answer = all − (0) − (1)". L17: "C(14, 7)" with the
14 step slots, 7 coloured as →. L18: "C(14, 7) = 3432" and "all = 3432" stays at the top of the panel for the whole chapter.

**sol1-table (L19–L28)**: L19: E0 drawn all green; "stays on one side". L20: E0 fades; region above the line greys out.
L21: one sample point, e.g. (3, 2), with arrows from its left (2, 2) and from below (3, 1); rule card "left + below".
L22: zeros on all lattice points above the line; bottom row (0..7, 0) all 1. L23: row 1 tags 1 .. 7 pop left to right
((1,1)=1, (2,1)=2, ... (7,1)=7). L24: row 2: 2, 5, 9, 14, 20, 27 (from (2,2) to (7,2)), show the first one or two sums ("1 + 1 = 2",
"2 + 3 = 5") on the panel. L25: rows 3–6 fill quickly, row by row: row 3: 5, 14, 28, 48, 75; row 4: 14, 42, 90, 165;
row 5: 42, 132, 297; row 6: 132, 429 ((6,6)=132, (7,6)=429). L26: the diagonal tags (0,0)..(6,6) highlight one by one in amber:
1, 1, 2, 5, 14, 42, 132. L27: (7, 7) gets 429 (sum shown on the panel: 0 from the left (6, 7) + 429 from below (7, 6) = 429). Ring it.
L28: label "Catalan numbers: 1, 1, 2, 5, 14, 42, 132, 429" under the table (keep it visible through sol1-one, it is the lookup list
for the products; index them C0..C7 in small grey).

**sol1-zero (L29–L30)**: L29: shaded green region "429 stay below", mirror-flip animation of E0 across the tracks (now purple),
"429 stay above". L30: panel row "0 switches: 2 × 429 = 858".

**sol1-one (L31–L38)**: L31: E1b drawn; orange ring at (2, 2) labelled "(a, a)". L32: scissors / cut mark at (2,2): first piece
(green, (0,0)→(2,2)) and second piece (purple, (2,2)→(7,7)) separate slightly; grey rings at (5,5), (6,6) on the second piece.
L33: the crossing point candidates (1,1)…(6,6) light up; (0,0) and (7,7) get a small red X ("a piece needs a point off the line").
L34: box (0,0)–(2,2) highlighted, the Catalan list entry "2" pulses. L35: box (2,2)–(7,7) highlighted, "42" pulses;
panel row "2 × 42 = 84". L36: table of 6 rows on the panel, each said value appears with its product:
(1,1): 1 × 132 = 132; (2,2): 2 × 42 = 84; (3,3): 5 × 14 = 70; (4,4): 14 × 5 = 70; (5,5): 42 × 2 = 84; (6,6): 132 × 1 = 132.
L37: sum "= 572", tag "start below". L38: "start above: 572", "1 switch: 2 × 572 = 1144".

**sol1-answer (L39–L40)**: L39: one row "3432 − 858 − 1144 = ?" (858 and 1144 brought down from their rows). L40: "= 1430"
reveal with `Answer` + chime at the END of the line, choice A highlighted green. One strong motion beat here.

**sol2 (L41–L48)**: new plane with x from −1 to 7 (shift the grid right by one unit, or shrink the unit to ~85 px so x = −1 fits).
L41: "429 = ?" chip. L42: path B drawn, the part that goes above y = x in orange; the line y = x + 1 drawn dashed
(orange), first touch (1, 2) ringed. L43: the part (0,0)→(1,2) mirrors across y = x + 1 (animated flip), start dot moves
(0,0) → (−1,1), labelled "(−1, 1)". L44: the new path from (−1,1) to (7,7), "8 → , 6 ↑" chip. L45: double arrow
"bad paths ⇄ paths from (−1, 1)" (flip back the same part). L46: "C(14, 6) = 3003 bad paths". L47: "3432 − 3003 = 429" with 429
ringed green. L48: two small cards "one big Catalan number: mirror" vs "the whole list: table".

**traps (L49–L52)**: four red trap cards, one per line, each with its sum:
E: "3432 − 429 = 3003" (note "forgot the 429 above"); D: "3432 − 858 = 2574" ("= at least 1 switch");
C: "3432 − 1144 = 2288" ("forgot the 0-switch paths"); B: "3432 − 858 − 572 = 2002" ("one direction only: 572, not 1144").

**variant (L53) + try2 (L54)**: 5×5 grid with tracks, (0,0) and (5,5) marked, corner "?"; card "at least 2 switches, (0,0) → (5,5)".
try2: pause card `<Countdown seconds={5}>`, the variant card visible.

**variant-answer (L55–L57)**: L55: "C(10, 5) = 252", Catalan list "1, 1, 2, 5, 14, 42", "0 switches: 2 × 42 = 84".
L56: "1 × 14 + 2 × 5 + 5 × 2 + 14 × 1". L57: "= 48", "× 2 = 96", then "252 − 84 − 96 = 72" with chime at the end.

**recap (L58–L60)**: L58: card "at least 2 = all − (0) − (1)". L59: mini figure of E1b cut at its crossing point with "×" between
the two pieces. L60: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Over, Under, Over?" at 96 px (the word "Over" can be purple, "Under" green; no red needed).
Figure: the 7×7 grid, big, with the train-track diagonal and path E2m = the mirror of E2, `UURR RRUU UURR UR`
(above, crosses at (2, 2), below, crosses at (4, 4), above: matches "Over, Under, Over"), coloured by side (purple above, green below),
two orange rings at the crossings (2, 2) and (4, 4) (the (6, 6) touch needs no ring). No numbers, no answer, no choice row, no taxi text.
