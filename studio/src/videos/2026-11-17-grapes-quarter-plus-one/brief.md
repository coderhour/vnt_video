# Build brief: 2026-11-17-grapes-quarter-plus-one

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-974` (difficulty 5). Answer **252, choice C**
(252 → 188 → 140 → 104 → 77). `narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning
(reword only for TTS, and list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene.
Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions).
Hook pattern: **real-world setup** (one line of story, then the question).

The bank has **no figure**. Choices (letters fixed): A 60, B 192, C 252, D 256, E 1020 (≥ 56 px chips).
Question card text: "Four kids share a bag of grapes, one at a time. On each turn, a kid takes exactly 1/4 of the grapes
in the bag and then gives 1 more grape from the bag to a bird. No grape is ever cut, and the bag is not empty at the end.
What is the smallest number of grapes the bag could have held at the start?"

## Colours (one meaning each, whole video)
- **real grapes** = secondary violet `#7b61ff` (grape icons / numbers of real grapes in the bag).
- **kid's quarter** = primary `#0cc281` (the pile taken, its number). **bird's grape** = warm orange `#f59e0b` (the "− 1" / "− 2").
- **ghost grapes** = pale grey-lavender `#c9c2f0` fill, dashed `#7b61ff` outline at 0.6 opacity (clearly "not real").
- **ghost totals** (real + ghosts) = dark text `#333333` inside a dashed outline chip.
- Traps / "stuck" = error `#ef4343`; final answer = success `#21c45d`.

## Figure A: the bag (recurring, left stage x 80–760)
A simple rounded sack (purple outline) with a big count badge on it (`252`, ≥ 72 px). Beside it: four small kid
silhouettes / numbered seats `1 2 3 4` in a row (x 120–700, y 640), the current kid's seat highlighted; a small bird
icon at the top-right of the stage (x ~700, y 160). Don't draw hundreds of individual grapes: the bag is a badge +
a grape-cluster icon. A "split" is shown as the badge breaking into **4 equal piles** (4 grape-cluster icons each
labelled with the quarter); one pile flies to the kid, then one grape icon flies to the bird, then the bag badge
updates. A failed split shows the 4 piles uneven (e.g. 23 → `5 5 5 5` + `3` left over, the 3 in red) with a red ✗.

Right panel x 820–1860: the **turn table / equation rows** (KaTeX ≥ 52 px; `\dfrac`). One row per turn:
`60 − 15 − 1 = 44` style: start count (violet), `− quarter` (green), `− 1` (orange), `= left` (violet).
Rows appear on the line that says them, never earlier.

## Scenes

**intro** (chapter "The question"; one line, ≤ 8 s; figure from frame 0)
- Frame 0: Figure A with a `?` on the bag badge, four kids, the bird. On "one very lucky bird", the bird hops / a single
  grape arcs to it. No numbers, no choice values.

**question** (no chapter)
- The question card goes up at the START of this scene (L1, the name line) on the right (x 820–1860); bag figure stays left.
  Full question is on screen by ~8 s.
- L2 Mark "Four kids … one at a time". L3 Mark "exactly 1/4 of the grapes". L4 Mark "1 more grape … to a bird".
- L5 Mark "No grape is ever cut" and "not empty at the end". L6 Mark "smallest number … at the start".
- L7 choice row `(A) 60 (B) 192 (C) 252 (D) 256 (E) 1020`, each chip lights as it's read.

**asked** (no chapter)
- L1 bag badge splits into 4 equal piles (no numbers) with tag "4 equal piles, every turn".
- L2 goal card: "smallest start that survives all 4 turns" (green outline); the four kid seats tick 1-2-3-4.

**try1** pause card `<Countdown seconds={5}>`; question card + choice row still visible.

**sol1-60** (chapter "Solution 1: test the choices")
- L1 choice chips line up on the right panel top in order 60, 192, 252, 256, 1020; 60 gets a pointer.
- L2 bag badge `60`; split into 4 piles of `15` (show `60 ÷ 4 = 15`).
- L3 one pile to kid 1, one grape to bird; row `60 − 15 − 1 = 44`; badge `44`.
- L4 row `44 − 11 − 1 = 32` (piles of 11). L5 row `32 − 8 − 1 = 23` (piles of 8).
- L6 badge `23`, failed split: `23 ÷ 4` → `5 5 5 5` + red `3` left; red ✗ on the 60 chip; text "not whole".
  Screen shows: 60, 15, 44, 11, 32, 8, 23, 4 (the fourth kid seat), 3 left over.

**sol1-192** (no chapter)
- L1 clear the rows; badge `192`; piles of `48` (`192 ÷ 4 = 48`).
- L2 row `192 − 48 − 1 = 143`; failed split of 143: `35 35 35 35` + red `3`; ✗ on chip 192; tag "stuck on turn 2".
  (143 = 4 × 35 + 3; verify.py checks 143 % 4 = 3.)

**sol1-252** (no chapter; the strong reveal beat here)
- L1 badge `252`; row `252 − 63 − 1 = 188`. L2 row `188 − 47 − 1 = 140`. L3 row `140 − 35 − 1 = 104`.
  L4 row `104 − 26 − 1 = 77`. Each row: green ✓ for the whole split, kid seat 1..4 lights in turn.
- L5 "77" badge with "not empty ✓"; at "two hundred fifty-two" chip C turns success green, `252` answer badge
  (`Answer` from ui.tsx, chime at END of the line).
- L6 a small note card: "smallest CHOICE that works ≠ proof" with a "?" (sets up Solution 2). Chips 256 and 1020 stay
  untested (greyed), since the narration doesn't test them here.

**sol2-ghosts** (chapter "Solution 2: four ghost grapes")
- L1 row `take = \dfrac{x}{4} + 1` (x = grapes in the bag; say nothing about x out loud: label it "bag" on screen:
  `\dfrac{\text{bag}}{4} + 1`) with the `+ 1` circled orange: "gets in the way".
- L2 four ghost grape icons (pale, dashed) float into the bag beside the real badge: badge becomes `bag + 4 ghosts`.
- L3 `\dfrac{4}{4} = 1` under the ghosts, then the row
  `\dfrac{\text{bag} + 4}{4} = \dfrac{\text{bag}}{4} + 1` (left side dark/dashed chip, right side green + orange).
- L4 arrows: `\dfrac{\text{bag}}{4}` → kid icon, `+ 1` → bird icon. Tag "exactly what leaves!".
- L5 the ghosts stay in the bag (they glow, never move); tag "ghost total: lose ¼ each turn, nothing extra".

**sol2-fours** (no chapter)
- L1 row (no numbers, since none are said): `bag ÷ 4 whole  ⇔  (bag + 4) ÷ 4 whole` (adding 4 doesn't change the
  leftover), with 4 ghost icons next to "+ 4".
- L2 picture: ghost total split into 4 equal piles, 1 pile leaves, **3 piles stay**. Text row:
  "3 × number is a multiple of 4 only when the number is" (no example numbers: none are said).
- L3 row builds one four per split: `4 × 4 × 4 × 4` (each 4 pops in with a split counter 1..4).
- L4 `4 × 4 × 4 × 4 = 256` then `256 − 4 = 252` (252 in success green).
- L5 ghost-total chain, dashed chips: `256 → 192 → 144 → 108 → 81`, each arrow labelled `× ¾`. (Never show this chain
  before this line.)
- L6 under each chip, the real count: `252  188  140  104  77` with `− 4` ticks; matches the Solution 1 rows (flash them).
- L7 tag card "no choices / huge numbers → ghosts" (no numbers).

**traps** (chapter "Common traps"), one red-bordered trap card per choice, each shown on the lines that say it:
- L1–L2 **A 60**: mini-chain `60 → 44 → 32 → 23 ✗`; then `4 × 4 × 4 = 64`, `64 − 4 = 60` with label "3 kids".
- L3–L4 **B 192**: `192 ÷ 4 = 48 ✓` then `192 − 48 − 1 = 143`, `143 ÷ 4 ✗`.
- L5–L6 **D 256**: tag "forgot the bird / forgot to remove ghosts"; then `256 − 64 − 1 = 191`, `191 ÷ 4 ✗`. (64 = 256 ÷ 4.)
- L7–L8 **E 1020**: "works ✓, not smallest"; then `4 × 4 × 4 × 4 × 4 = 1024`, `1024 − 4 = 1020` with label "5 splits".
  Do NOT show 1020's chain values (764, 572, 428, 320); they're not said.

**variant** (chapter "Your turn: two grapes for the bird")
- L1 new card: 3 kid seats, bird with a `2` badge (two grape icons fly). Text: "3 kids · each takes ¼ · then 2 grapes to the bird".
- L2 "No grape cut · bag not empty at the end · smallest start?" No numbers beyond 3, ¼, 2.

**try2** pause card `<Countdown seconds={5}>`, the variant card still visible. Never show 8, 64 or 56 before variant-answer.

**variant-answer** (chapter "Two grapes: the answer")
- L1 row `\dfrac{\text{bag}}{4} + 2` with `+ 2` circled orange, "?" ghosts.
- L2 `\dfrac{8}{4} = 2` → 8 ghost icons into the bag.
- L3 `4 × 4 × 4 = 64` (split counter 1..3).
- L4 `64 − 8 = 56`, 56 in success green, chime at END of the line.
- L5 row `56 − 14 − 2 = 40` (14 = 56 ÷ 4). L6 rows `40 − 10 − 2 = 28`, `28 − 7 − 2 = 19`, "not empty ✓".

**recap** (chapter "Recap")
- L1 card: "turn takes ¼ + extra → add ghosts → just ¼".
- L2 "ghosts = 4 × extra" with the two examples side by side: `extra 1 → 4 ghosts`, `extra 2 → 8 ghosts`.
- L3 "one 4 per split · multiply · remove ghosts": `4 × 4 × 4 × 4 = 256 → 252`.
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Share fairly!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Feed the bird!"** or **"How many grapes?"** (prefer "How many grapes?").
Figure: the bag with a big `?` badge, four kid seats, the bird catching one orange grape, the 4-equal-piles split drawn
big. Never 252, no choice row, no caption text.

## meta.json text
- **title** (≤ 70): `AMC 8 Practice: Fraction Word Problem with Divisibility — Feed the Bird` (64 chars)
- **description** line 1: `AMC 8 practice problem on fractions and divisibility: four kids each take a quarter of a bag of grapes, then one more goes to a bird, solved by testing choices and a "ghost grapes" trick. (Level 5 of 5)`
  Then: `Each kid takes exactly one quarter of the bag, and one more grape goes to a bird. No grape is cut.\nWhat's the smallest the bag could start with? Test the choices, then learn a trick that proves it.\nPlus every trap choice, and a new puzzle to try yourself.` then a blank line and the chapter lines from tts.py.
  (Don't put 252, 256 or "4 × 4 × 4 × 4" in the description.)
- **pinned_comment**: `Four kids take turns: each takes exactly 1/4 of the grapes in the bag, then gives 1 more grape to a bird. No grape is cut and the bag isn't empty at the end. What's the smallest number of grapes the bag could start with? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_arithmetic_template:c1-974`, `created`: `2026-11-17`.
