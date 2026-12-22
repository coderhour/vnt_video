# Builder brief: 2026-12-21-cube-every-color-used

Question `amc_practice_amc10_counting_template:c1-656` (AMC 10, level 5). Answer **C = 30**.
Choices on screen: A 24, B 27, C 30, D 33, E 57 (>= 48 px).
60 lines. Hook pattern: **which is bigger / guess first** ("more cubes use all three colors, or skip one?", paid off in the
`skip` scene: 30 vs 27). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />` on recap line 3.
App-first: meta.json has `"mp4": "pending"`; no full render.
verify.py asserts every number below: `python3 studio/src/videos/2026-12-21-cube-every-color-used/verify.py`.

Note on solutions: the only second route at contest level is the bank's "57 free cubes − 3·10 + 3" (inclusion–exclusion),
but the 57 needs Burnside's lemma (not kid-level). So the video has ONE full solution (families by color counts) and a
second counting scene that independently counts the 27 cubes that skip a color (3 × 10 − 3). That scene answers the hook
and sets up traps B (27) and E (57 = 30 + 27).

## Title / thumb
- Title: "Paint a Cube in 3 Colors: How Many? | AMC 10 Counting" (53 chars).
  Pairs considered: (1) this / "Red + White + Blue = ?"; (2) "Red, White and Blue: How Many Cubes?" / "Every Color Used?";
  (3) "Think It's 57? Painted Cube Colors" / "Turns Don't Count!"; (4) "All 3 Colors, or Skip One? Painted Cubes" / "Which Wins?";
  (5) "3 Colors, Every One Used: How Many Cubes?" / "Turn It Around?". (1) won: it carries the search words a parent
  types ("paint a cube 3 colors", "AMC 10 counting"); (4) matches the hook but hides the actual question.
- **Thumb hook: "Red + White + Blue = ?"** (no word shared with the title). Chip "AMC 10 Practice".
  Figure: one big oblique cube (front side ~380 px), top RED, front WHITE, right BLUE, with a curved purple (#7b61ff)
  turn arrow around it. No numbers, no choices, no nets.

## Drawing conventions
- Paint colors (distinct from Vantee's error red, which stays for trap X marks only): red `#e5484d` (darker outline
  `#b4232a`), white `#f7f7f8` with a grey outline `#9ca3af` (must read on the light background), blue `#3b82f6`
  (outline `#1d4ed8`). Faces always have the outline.
- Oblique cube: front square side s, depth offset (+0.45 s, −0.35 s). Visible faces: Top, Front, Right. Front corners
  (x,y),(x+s,y),(x+s,y+s),(x,y+s); top = front-top edge shifted by the offset; right likewise. Never draw hidden faces
  see-through. When a hidden face matters (bottom, back, left) show the cube's **net** next to it.
- Net (cross): row 1 col 2 = Top; row 2 cols 1–4 = Left, Front, Right, Back; row 3 col 2 = Bottom. Faces in this
  notation below: U top, D bottom, F front, B back, L left, R right. Opposite pairs: U/D, F/B, L/R.
  In the net, Left/Right and Front/Back are NOT next to each other on screen in the obvious way, so when a line says
  "opposite", draw a small curved double arrow between the two opposite net squares (purple).
- A "turn" animation: rotate the oblique cube by redrawing it with faces relabelled (step between valid orientations
  with a quick fade/slide; never tween through a sheared invalid shape).
- Family colors for the tally: 4-1-1 purple `#7b61ff`, 3-2-1 green `#0cc281`, 2-2-2 orange `#f59e0b`.
  Keep a running tally card at top right from sol1-411 on: "4-1-1: 6", "3-2-1: 18", "2-2-2: 6" (each appears only when said).

## Global "never before" rules
- Never show 30 (as a result) before sol1-sum line 2; the choices row may show it from the question scene, but don't
  highlight C before sol1-sum line 2.
- Never show 27 or 57 as counts before the skip scene (choices row excepted). 27 first appears on skip line 8.
- The hook panels in the intro show NO counts.
- Variant: never show 10 before variant-sol line 4; "2" on line 2, "3" on line 3.
- Thumb: no answer, no choice row.

## Scenes
**intro** (figure from frame 0, chapter "The question"). Two panels side by side, a big purple "vs" between.
Left panel title "All three colors": three small oblique cubes, each showing R, W and B on its visible faces
(e.g. U R / F W / R B; U W / F B / R R; U B / F R / R W). Right panel title "Skip a color": three cubes whose visible
faces use only two colors (U R/F B/R B; U W/F W/R R; U B/F W/R W) . L1 highlights each panel as it is named
("all three colors" left, "skip one" right). L2: a "?" pops over the "vs"; caption "Guess now!".

**question** (same chapter). Question card at top: the full prompt text (KaTeX not needed) and the choices row
A 24 · B 27 · C 30 · D 33 · E 57. Under it, one oblique cube (U red, F white, R blue). L1: the cube's faces fill in
red/white/blue as "red, white or blue" is said. L2: underline "at least one face". L3: the cube turns (two quick
orientation steps) and a second copy appears beside it with an "=" sign: same cube. L4: highlight "How many different
cubes". L5: "Hi, I'm Vantee." (name line; no extra visual).

**asked** (same chapter). Two key-fact chips: L1 "Every color used" (with three paint swatches R W B, each with a check);
L2 "Turned = same cube" with the turn arrow icon. Goal chip "How many cubes?".

**try1** pause card, `<Countdown seconds={5}>`, question card still visible.

**sol1-sort** (chapter "Solution 1: Sort by color counts"). L1: six face-slots (six small squares in a row) and three
paint buckets. L2: three rows appear one by one as said: "4 · 1 · 1", "3 · 2 · 1", "2 · 2 · 2", each as colored bars
(e.g. 4 red squares + 1 white + 1 blue) in its family color frame. L3: small note "6 = 4+1+1 = 3+2+1 = 2+2+2"
(the only splits into three positive parts); the three family cards slide to the left column as a menu.

**sol1-411**. L1: label "red ×4, white ×1, blue ×1". L2: two nets side by side:
net A "opposite": U white, D blue, L/F/R/B red, with the purple double arrow between U and D;
net B "touching": U white, F blue, D/L/R/B red, with a small edge highlight between U and F. Over each net its
oblique cube (A: top white, front red, right red, plus caption "blue on the bottom"; B: top white, front blue, right red).
L3: net A's white/blue swap animation: show the cube flip upside down (one step) so the colors trade places; check mark;
"2 cubes" badge. L4: three mini rows "red ×4 / white ×4 / blue ×4" each "× 2", then "3 × 2 = 6"; tally "4-1-1: 6".

**sol1-321**. L1: label "red ×3, white ×2, blue ×1". L2: oblique cube with top BLUE; the other faces grey (unpainted).
L3: case 1 net: U blue, D white, F white, others red. L4: in the net, slide the second white from F to L, R, B in turn
(stepping square to square, ghosts left faint) with a "turn" arrow: all the same cube; badge "1". L5: case 2 net:
U blue, F white, R white, others red (whites touching); case 3 net: U blue, F white, B white, others red (whites facing,
purple double arrow F↔B). Show the three nets in a row with labels "bottom + side", "touching sides", "facing sides".
L6: under net 1 a tag "white opposite blue" (double arrow U↔D), under net 3 "white opposite white"; net 2 gets neither.
L7: "3 cubes"; then color choices: "triple: 3 choices", "pair: 2 choices". L8: "3 × 2 = 6 color choices",
"6 × 3 = 18"; tally "3-2-1: 18".

**sol1-222**. L1: label "red ×2, white ×2, blue ×2". L2: a cube outline with the three opposite pairs drawn as three
colored axis arrows (U–D, F–B, L–R). L3: net: U/D red, F/B white, L/R blue; all three axis arrows get checks; "1".
L4: net: U/D red (axis check), badge "× 3 colors". L5: same net, the four side squares L F R B fill as white, white,
blue, blue around the band (F white, R white, B blue, L blue); show the band as a ring of four squares around the top
square to make "circle the middle" visible; "3" total for this row.
L6: a crossed-out row "exactly 2 pairs match" with a mini net: U/D red, F/B white, and the last two squares L/R
forced to blue (they fill in, then the third axis gets its check too): it's the "all three" case. Red X on "2".
L7: two oblique cubes as mirror images, a dashed vertical mirror line between them:
cube A (drawn normally, showing U, F, R): U red, F white, R blue (hidden: D blue, B red, L white);
cube B = the mirror of A (drawn mirrored, showing U, F, L): U red, F white, L blue (hidden: D blue, B red, R white).
Each with its net below (net A: U R, F W, R B, D B, B R, L W; net B: U R, F W, L B, D B, B R, R W). Badge "2".
(These are the two 2-2-2 cubes with no matching opposite pair; verify.py checks they are mirror images.)
L8: "1 + 3 + 2 = 6"; tally "2-2-2: 6".

**sol1-sum**. L1: the tally card moves to center: "6 + 18 + 6". L2: "= 30" and the answer chip C 30 highlighted in
success green (`Answer` with chime at the END of the line).

**skip** (chapter "Back to the guess: skip a color"). L1: bring back the intro's "Skip a color" panel title.
L2: a row of 7 columns labelled "0 red" … "6 red" (red/blue cubes only). L3: col 0: all-blue cube "1"; col 1: one red
on top "1"; col 2: two nets/cubes: reds on U and D (opposite, double arrow), reds on U and F (touching): "2".
L4: col 3: reds U, F, R (around a corner: oblique cube with all three visible faces red, others blue) and reds F, U, B
(a "bridge" over the top: show as a net with the F–U–B strip red, others blue): "2". L5: cols 4, 5, 6 fill as the colour
swaps of cols 2, 1, 0 ("2", "1", "1"), then "1+1+2+2+2+1+1 = 10" under the row, label "red & blue: 10".
L6: two more chips "red & white: 10", "white & blue: 10", "10 + 10 + 10 = 30". L7: the all-red cube icon appears in
both "red & blue" and "red & white" chips (draw a link line); same for all-white (red & white, white & blue) and all-blue
(red & blue, white & blue); "counted twice ×3". L8: "30 − 3 = 27" (first time 27 is shown); label "skip a color: 27".
L9: back to the intro's two panels, now with the counts: left "30", right "27", a big ">" between; small confetti.

**traps** (chapter "Common traps"). One trap card per choice, error red frame:
L1–L2: card E "57": "every cube, colors may skip" with the sum "30 + 27 = 57", red X "breaks: every color used".
L3–L4: card B "27": "57 − 3 × 10 = 27", then under it "the 3 one-color cubes were taken away twice", fix row
"57 − 3 × 10 + 3 = 30" (green).
L5: card A "24": "6 + 18 + 6 without the 4-1-1 family" — show "18 + 6 = 24" with the 4-1-1 card greyed and crossed.
L6: card D "33": "30 + 3 = 33" with the three one-color cubes (all red, all white, all blue) and a red X.

**variant** (chapter "Your turn: a variant"). Card: "Red, white or blue on each face. Every color used. Exactly ONE face
is white. How many cubes?" (ONE emphasised). One oblique cube with a white top, other faces grey.
**try2** pause card `<Countdown seconds={5}>`, variant card visible.
**variant-sol**. L1: cube with white top; the other five faces labelled "red / blue, both used". L2: two nets:
U white, D blue, rest red; U white, F blue, rest red → "4 red, 1 blue: 2". L3: the three nets of sol1-321 with blue
replaced by white on top and white pair replaced by blue (U W; D+F blue / F+R blue / F+B blue; rest red) → "3 red,
2 blue: 3". L4: mirrored chips "2 red, 3 blue: 3", "1 red, 4 blue: 2", then "2 + 3 + 3 + 2 = 10" (green, chime at line end).

**recap** (chapter "Recap"). L1: the three family cards (4-1-1 · 3-2-1 · 2-2-2) with "6 + 18 + 6 = 30".
L2: a cube with one face lifting to the top, label "special face on top". L3: `SignOff` "Keep exploring!".
