# Builder brief: 2026-12-21-two-cubes-match

Question `amc_practice_amc10_counting_template:c1-664` (AMC 10, level 5). Answer **C = 147/1024** (588/4096).
Choices on screen: A 1/64, B 1/10, C 147/1024, D 5/32, E 3/16 (KaTeX `\dfrac`, >= 48 px).
60 lines. Hook pattern: **surprise** ("64 paintings, only 10 cubes"). Sign-off: `<SignOff text="See you at the next one!" />` on recap line 3.
verify.py asserts every number below (run it: `python3 studio/src/videos/2026-12-21-two-cubes-match/verify.py`).

## Title / thumb
- Title: "Paint 2 Cubes at Random: Do They Match? | AMC 10 Probability" (60 chars).
  Runner-up "64 Paintings, Only 10 Cubes: Twins? | AMC 10 Probability" lost: the 64/10 fact is the video's hook, but the
  title then hides the actual question (two cubes matching), which is what a searcher types.
- **Thumb hook: "Twins After a Turn?"** (no word shared with the title). Chip "AMC 10 Practice".
  Figure: two big oblique cubes side by side (each ~300 px), a curved purple turn-arrow between them and a big "?".
  Left cube visible faces: top red, front red, right blue. Right cube: top blue, front red, right red.
  (Both could be the same "two-touching-red + ..." cube or not: we don't say; no answer, no fractions on the thumb.)

## Drawing conventions
- Red `#ef4343`-ish is the ERROR colour in Vantee, so use a distinct paint red for faces, e.g. `#e5484d` fill with a darker
  outline, and blue `#3b82f6`. Keep error red only for trap cards / X marks. (If they look too alike, paint red = `#f05252`
  and put trap X-marks in a heavier style; never colour a trap card the same as a painted face without a label.)
- 3D cube: oblique projection, front face square side s, depth offset (+0.45 s, -0.35 s). Visible: Top, Front, Right.
  Front face corners (x,y),(x+s,y),(x+s,y+s),(x,y+s); top = front-top edge shifted by the offset; right likewise.
  Hidden faces (Bottom, Back, Left) are never drawn transparent (tangle). When a hidden face matters, show the cube's
  **net** next to it.
- Net (cross): row 1 col 2 = Top; row 2 cols 1-4 = Left, Front, Right, Back; row 3 col 2 = Bottom.
  Opposite pairs: Top/Bottom, Front/Back, Left/Right. Label faces with small letters only if they stay readable (>= 36 px), else no labels.
- Pair colours for Solution 2: Top/Bottom purple `#7b61ff` outline, Front/Back green `#0cc281` outline, Left/Right orange outline.

## Global "never before" rules
- Never show 588 before sol1-sum line 3; never highlight C / show 147/1024 as a result before sol1-sum line 5 (choices row is fine).
- Never show the variant's 54 before variant-sol line 3, nor 27/128 before variant-sol line 4.
- Thumb: no answer, no choice row.
- The kind sizes (1, 6, 12, 3, 8, 12, ...) appear one by one as each is spoken in sol1 (not in the intro).

## Scenes
**intro** (figure from frame 0). L1: an 8 x 8 grid of 64 tiny cube icons (each a different painting; use the 64 colourings
in verify's order) with a "64" counter; on "Only TEN" the icons glide into 10 tidy clusters (no size labels) and a "10" badge pops.
L2: two cubes, "A" and "B", with a big "?" between.

**question**: full question card by ~8 s (prompt text + the two cubes + the choices row A-E). L2: small "P(red) = 1/2" chip.
L3: underline "rotated to look exactly like the other". L4 "Hi, I'm Vantee." no new visual.

**asked**: L1: a face flips like a coin red/blue (one face only, step between the two states, no in-between colours).
L2: cube B turns (90-degree steps, snapping) next to cube A.

**try1**: pause card, `<Countdown seconds={5}>`, question + choices visible.

**sol1-count**: L1: "2 x 2 x 2 x 2 x 2 x 2 = 2^6 = 64" row. L2: the 64 grid again. L3: two paintings of one red face (red top / red front)
linked by a turn arrow, "same kind". Right panel: start the tally table with headers "red faces | kind | paintings".

**sol1-low**: L1: row "0 | all blue | 1". L2: one red face slides through the 6 faces on the net (ghosts, counter x6), then the 3D cube
with red top; row "1 | one red | 6".

**sol1-two**: L1: two mini cubes: red top+front (touching), red top+bottom (opposite; show the net for the bottom).
L2: highlight the shared edge; ONE highlight steps edge to edge through all 12 edges of a wireframe cube with a x12 counter;
row "2 | touching | 12". L3: three opposite pairs shown on the net (top/bottom, front/back, left/right), x3; row "2 | opposite | 3".

**sol1-three**: L1: corner cube (top, front, right red: all visible) and arch (top, front, bottom red; net shows the column).
L2: one dot steps through the 8 corners, x8; row "3 | corner | 8". L3: arch net highlighted: opposite pair top/bottom + front between.
L4: "3 pairs x 4 middle faces = 12" row; row "3 | arch | 12".

**sol1-mirror**: L1: colour-swap animation (a 2-red-touching net becomes 4-red with 2 blues touching). Rows
"4 | blues touching | 12", "4 | blues opposite | 3", "5 | one blue | 6", "6 | all red | 1".
L2: sum row "1+6+12+3+8+12+12+3+6+1 = 64", "10 kinds" badge.
Full table (red faces: kind = size): 0:1, 1:6, 2 touching:12, 2 opposite:3, 3 corner:8, 3 arch:12, 4 blues touching:12, 4 blues opposite:3, 5:6, 6:1.

**sol1-match**: L1: cube A drops into the "2 | touching | 12" row; "P = 12/64". L2: cube B into the same row; "12/64".
L3: "12/64 x 12/64 = 144/4096". L4: add a "size^2" column to the table header.

**sol1-sum**: fill the squares column as spoken: L1 1, 36, 144, 9; L2 64, 144, 144; L3 9, 36, 1, then "= 588".
L4: "588/4096 = 147/1024" with "/4" arrows on top and bottom (588/4 = 147, 4096/4 = 1024). L5: choice C lights green,
Answer chip "C: 147/1024", chime at the END of L5.

**sol2-pairs**: L1: net with the three pair colours. L2: the three pairs pulled apart as three domino-like pair tiles.
L3: three chips "RR", "BB", "mixed" (small two-square icons). L4: under RR "1/2 x 1/2 = 1/4", under BB "1/4", under mixed "1/2"
(also show "1 - 1/4 - 1/4 = 1/2" as the "what's left").

**sol2-kinds**: L1: the tally table gains a "pair mix" column. L2: fill it (exact mapping, verified):
0 red BB BB BB; 1 red mix BB BB; 2 touching mix mix BB; 2 opposite RR BB BB; 3 corner mix mix mix; 3 arch RR mix BB;
4 blues touching RR mix mix; 4 blues opposite RR RR BB; 5 red RR RR mix; 6 red RR RR RR. "10 kinds = 10 mixes".
L3: corner cube: one red face from each colour-outlined pair, meeting at the corner. L4: "(1/2)^3 = 1/8 = 8/64" with the 8 in the table pulsing.
L5: "3 x (1/4 x 1/2 x 1/2) = 3 x 1/16". L6: "= 12/64", the "4 | blues touching | 12" row pulses (net with top/bottom red and one red from
each of the other pairs; the two blues touch). L7: "sum of (chance)^2 = 147/1024". L8: small "when?" card: "hard to picture turns -> pairs".

**traps** (error-red cards, each with its sum):
- L1-2 Card A: "match face for face: 64 of 4096 pairs = 1/64" with a "no turning" padlock; L2 adds a turn arrow, "turns allowed -> more matches".
- L3-4 Card B: "1/10 = every kind equal?" then two bars side by side: "all blue: 1" vs "arch: 12".
- L5 Card D: "10 kinds / 64 paintings = 10/64 = 5/32" with "kinds != paintings".
- L6 Card E: "12/64 = 3/16" with cube A only and an empty dashed slot for cube B.

**variant**: L1: square card with 4 corner dots (red/blue), two cards side by side. L2: one card turns in 90-degree steps.
**try2**: pause card, `<Countdown seconds={5}>`, variant question visible.
**variant-sol**: L1: "2^4 = 16"; rows "0 red: 1", "1 red: 4". L2: "2 touching (along a side): 4", "2 opposite (diagonal): 2", "3 red: 4", "4 red: 1"
(mini cards for each). L3: squares "1 + 16 + 16 + 4 + 16 + 1 = 54". L4: "54/256 = 27/128" (divide by 2), chime at end of line.

**recap**: L1-2: key-idea card: "1. Sort equally likely outcomes into kinds a turn connects. 2. Square each kind's size, add, divide by total^2."
L3: SignOff "See you at the next one!".
