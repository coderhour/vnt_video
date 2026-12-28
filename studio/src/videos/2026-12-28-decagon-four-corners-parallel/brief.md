# Build brief: 2026-12-28-decagon-four-corners-parallel

Question `amc_practice_amc10_geometry_template:c5-093` (AMC 10, level 5). Answer **C = 70** (index 2). Variant (regular nine-gon) answer **54**.
Parent: `2026-11-30-twelve-gon-trapezoids` (12-gon, answer 135). Its Composition helpers (`Gm`, `pt`, `cornerFam`, `midFam`, `Fam`, `Mir`, `Chev`, `Arc`) work for n = 10;
**not** for n = 9 (they use `n / 2`): see the nine-gon figure below.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Four of the \(10\) corners of a regular decagon are chosen as the corners of a quadrilateral. For how many of the \(210\) possible choices does the quadrilateral have at least one pair of parallel sides?"
Choices: A \(50\), B \(60\), C \(70\), D \(80\), E \(100\).

## What differs from the parent
- 10 corners, 45 chords, 10 mirrors; families of **4** (corner mirrors) and **5** (midpoint mirrors), not 5 and 6. 80 pairs, 10 rectangles.
- The word is "quadrilateral" / "shape", never "trapezoid". No squares exist in a decagon: drop the parent's square icon.
- Order in sol1-count: families of five are paired up first (L3), then families of four (L4).
- Gap table has four rows (7, 5, 3, 1), 16 + 16 - 4 = 28, 280 / 4.
- Traps are new (A, B and E have their own stories). The parent's variant is THIS question, so the variant is a nine-gon: one kind of mirror, no rectangles.

## Colours
Corner-mirror families (4 chords) violet, midpoint-mirror families (5 chords) green, mirrors dashed grey, rectangles amber, traps red.

## Not on screen too early
- Mirrors, family sizes, 45, 80, 10 rectangles, gaps: not before sol1-families. The number of diameters not before sol1-rect L3.
- 70 (outside the choice row) and the tick on C: not before sol1-rect L6. L5 shows `80 - 10 = ?`.
- 280 / 4 = 70 only at sol2 L10; L8 shows `10 x 28 = 280`.
- 54 not before variant-answer L4; L2 shows `9 x 6` with no result. variant / try2 show dots and question only (no "no diameters" hint).

## Figures (px, y down)
Decagon: centre (480, 460), R = 330, corner k at x = 480 + 330 sin(36k), y = 460 - 330 cos(36k):
k0 (480,130) k1 (674,193) k2 (793.8,358) k3 (793.8,562) k4 (674,727) k5 (480,790) k6 (286,727) k7 (166.2,562) k8 (166.2,358) k9 (286,193).
- Example shape T: k9, k1, k3, k7. Only k9-k1 and k3-k7 are parallel (both horizontal). Gaps 2, 2, 4, 2.
- Example rectangle R: k0, k2, k5, k7. Diagonals k0-k5 and k2-k7 are diameters. Gaps 2, 3, 2, 3.
- Family of four F4 (vertical mirror through k0 and k5): k1-k9, k2-k8, k3-k7, k4-k6. None is a diameter.
- Family of five F5 (mirror through the midpoints (577,161.5) of k0-k1 and (383,758.5) of k5-k6, 18 degrees right of vertical):
  k0-k1, k9-k2, k8-k3 (a diameter), k7-k4, k6-k5.
Nine-gon: same centre and R, corner k at 40k degrees:
k0 (480,130) k1 (692.1,207.2) k2 (805,402.7) k3 (765.8,625) k4 (592.9,770.1) k5 (367.1,770.1) k6 (194.2,625) k7 (155,402.7) k8 (267.9,207.2).
- Vertical mirror through k0 and the midpoint (480,770.1) of k4-k5: chords k1-k8, k2-k7, k3-k6, k4-k5.

## Scenes
- **intro**: decagon with dots from frame 0. L0 the four corners of T light up one by one and join. L1 T fades to outline with a "?"; no arrow ticks yet.
- **question**: card and choice row in on L0, figure left. L1 marks "Four of the 10 corners". L2 marks "210 possible choices". L3 marks "at least one pair of parallel sides". L4 choices pulse as read.
- **asked**: L0 T redrawn corner by corner in order around a faint circle. L1 chip "at least 1 pair": T with ticks on its one pair, then R beside it with single and double ticks, both labelled "counts".
- **try1**: countdown, card and plain decagon.
- **sol1-families**: L0 side k0-k1 and diagonal k2-k9 drawn, tag "chord = side or diagonal". L1 T: parallel sides glow, legs fade. L2 row `\dfrac{10\times9}{2}=45` chords.
  L3 chord k2-k8 with its vertical dashed mirror, dot k2 flips onto k8, centre dot. L4 rest of F4 one at a time, "1 mirror = 1 family".
  L5 five corner mirrors (violet), counter to 5. L6 five midpoint mirrors (green), `5 + 5 = 10`.
- **sol1-count**: L0 k0-k5 mirror only, k0 and k5 ringed "on the mirror", F4 chord by chord, counter 4. L1 18-degree mirror, F5 chord by chord, counter 5.
  L2 `5\times4+5\times5=45` with a check. L3 in F5 highlight k9-k2 and k6-k5, fill k9, k2, k5, k6 (not a rectangle); `\dfrac{5\times4}{2}=10`.
  L4 in F4 highlight k1-k9 and k3-k7, fill T; `\dfrac{4\times3}{2}=6`. L5 `5\times10+5\times6=50+30=80`.
- **sol1-rect**: L0 R amber, one pair single ticks, the other double. L1 R with the family of k0-k2 (4 chords, mirror through k1 and k6), then with the family of k2-k5
  (5 chords, mirror through the midpoints of k3-k4 and k8-k9), tag "counted twice". L2 centre dot, four equal dashed radii. L3 both diagonals thick, then all five diameters, counter 5.
  L4 pairs of diameters step through, each lighting its rectangle (no in-between shapes); `\dfrac{5\times4}{2}=10`. L5 `80-10=?`. L6 `=70`, C turns green, chime.
- **sol2**: A = k9, B = k1, C = k3, D = k7. L0 letters outside the dots, step ticks. L1 gap 1 = 2, gap 2 = 2, gap 3 = 4, gap 4 = 2; `2+2+4+2=10`.
  L2 arcs B-C and D-A same colour, one flips onto the other over the vertical mirror. L3 `AB \parallel CD \iff` gap 2 = gap 4 (gap 1 is also 2 here: colour gaps 2 and 4 only).
  L4 table row `both 1: 8 -> 7 ways`. L5 rows `both 2: 6 -> 5`, `both 3: 4 -> 3`, `both 4: 2 -> 1`. L6 `7+5+3+1=16`, second chip "gap 1 = gap 3: 16".
  L7 the four patterns (1,4,1,4) (2,3,2,3) (3,2,3,2) (4,1,4,1); `16+16-4=28`. L8 A steps dot to dot around ten corners; `10\times28=280`.
  L9 T relabelled from each of its four corners, counter x4. L10 `\dfrac{280}{4}=70`, chime. L11 tag "corners on a circle -> gaps".
- **traps**: L0 card D `50+30=80`, R with "x2". L1 card B `80-10-10=60`, R with "x0". L2 card A `5\times10=50`, F4 greyed out with `+30` missing.
  L3 card E `10\times10=100`, every family tagged 5. L4 same card: k0-k5 mirror, k0 and k5 ringed, tag 5 changes to 4; then small R "x2".
- **variant**: nine-gon dots, card "Four of the 9 corners of a regular nine-gon are chosen. How many choices give at least one pair of parallel sides?" **try2**: countdown.
- **variant-answer**: L0 mirror through k0 and midpoint of k4-k5, then all nine mirrors, counter 9. L1 the four chords, one at a time. L2 `\dfrac{4\times3}{2}=6`, `9\times6`.
  L3 dashed line from k0 through the centre lands between k4 and k5 (red cross on "diameter"), tag "0 rectangles". L4 `9\times6=54`, chime.
- **recap**: L0 F4 and F5 mini figures, "count pairs in each family". L1 R, "in 2 families: subtract once". L2 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 50: only the five families of five chords, `5 x 10` · B 60: rectangles taken away twice, `80 - 20`, so none is counted · D 80: double count left in · E 100: five chords in all ten families, `10 x 10`, double count left in.

## Thumb
Chip "AMC 10 Practice", hook **"210 Shapes. Which Count?"** ("Count?" red). Figure: decagon with dots and T filled, no mirrors, no ticks, no other chords.

## As built
- `asked` also carries a short question card, the choice row, and a small rectangle R (1 pair / 2 pairs "counts"); `try1` uses the same short card.
- Traps: D, B, A, E in that order; a small R sits in the card for the E trap's "rectangles still x2". Intro uses "How often are two sides parallel?" + "Guess now!".
- Thumb lines: "210 Shapes. / Which / Count?" ("Count?" red). Two traps lines say "segments" (TTS misheard "chords" there).
