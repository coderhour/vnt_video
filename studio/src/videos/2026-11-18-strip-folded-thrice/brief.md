# Build brief: 2026-11-18-strip-folded-thrice

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-962` (difficulty 5). Answer **4, choice B**.
`narration.json` (49 lines, ~715 words, ~6:20) and `verify.py` are the contract: don't change maths or meaning (reword only for
TTS, and list every reworded line). `caption_digits` is on. Hook pattern: **trap-first** (the trap = "all the creases point
down", choice E 7; told in traps L1). Line numbers below are 1-based within each scene. Frame 1920x1080 (y down); stage above y ~ 860.

Choices (letters fixed, chips >= 56 px): A `3`, B `4`, C `5`, D `6`, E `7`.

The bank has no SVG figure, so all figures are new. Build them in a `strip.tsx` helper.

## The strip (units; 1 unit = 150 px for the flat strip, so 8 units = 1200 px, centred)
- Flat strip = a long thin bar, x from 0 to 8, drawn as a cream rectangle (~40 px tall) with dark outline.
  Its **top side** is cream; its **underside** is light grey. Show the two sides in side views by a 6 px top edge stripe:
  cream-top layer = top edge cream / bottom edge grey; an upside-down layer = top edge grey (and a small tag "upside down").
- Crease positions (from the left end, x = 0): 1, 2, 3, 4, 5, 6, 7. Which fold makes which crease (verify.py checks it):
  - fold 1: x = 4 -> **down**
  - fold 2: x = 2 -> **down**, x = 6 -> **up**
  - fold 3: x = 1 -> **down**, x = 3 -> **up**, x = 5 -> **down**, x = 7 -> **up**
  - So one fold: `D` (x=4). Two folds (strip still 0..8; creases at 2,4,6): `D D U`. Three folds: `D D U D D U U`.
- Crease marks on the opened strip: a dashed vertical tick at the crease, plus (only once it has a direction) a small notch
  in the strip outline (V dip ~18 px for down, inverted-V bump for up) and a chip above it: **down = primary green `#0cc281` "↓"**,
  **up = secondary violet `#7b61ff` "↑"**. Red `#ef4343` only for traps, `#21c45d` for the answer.
- Side views (folding): draw the strip edge-on as a thick line; a fold = the right half of the current stack rotating 180° UP
  and over about the fold point (an arc through the top), landing on top of the left half. Stacked layers 14 px apart.
  Never tween creases or chips through wrong states; a chip appears only once its direction has been reasoned out.

**Answer guard: before the end of try1 (and in the thumbnail), no crease shows a direction.** Every opened strip shown up to
then has only neutral dashed ticks with grey "?" chips, and is drawn perfectly flat (no notches), so the picture can't be read
for the answer. Same rule for the variant: from `variant` until the end of `try2`, the four-fold strip (16 units, 15 ticks)
shows only "?" chips.

## Scenes (visuals per line; "Numbers" = every number the screen shows on that line; shown == said)

**intro** (chapter "The question"; 1 line, 14 words). Figure from frame 0: side view of the strip doing fold 1, 2, 3 quickly
(each ~0.8 s), then it springs open flat with 7 dashed ticks and grey "?" chips. On "Surely every crease points the same way?" the 7 "?" chips pulse together once (no arrows: no direction is shown yet).
Numbers: none.

**question** (no chapter). Full question card up at the START of L1 (name line): text top or right (>= 48 px):
"A long strip of paper lies flat on a table. It is folded in half three times; each time, the right end is lifted over and laid
on top of the left end. Then the strip is opened out flat again, with the same side facing up as at the start. Each crease now
points either up or down. How many creases point down?"  Figure: flat strip below/left.
- L1 name line, no extra visual.
- L2 Mark "folded in half three times"; a "x3" tag by a curved arrow from the right end over to the left end. Numbers: 3 (as "three times").
- L3 Mark "right end is lifted over ... on top of the left end"; the curved arrow animates once. No numbers.
- L4 Mark "same side facing up"; a small "top side" label on the strip's cream top. No numbers.
- L5 Mark "How many creases point down?"; choice row A–E. Numbers: 3, 4, 5, 6, 7. Choice row stays until try1 ends.

**asked** (no chapter). Question card shrinks to top.
- L1 two small sketches side by side: a valley (strip dipping to a low crease, both sides rising) labelled "down = valley" with a
  green ↓, and a hill (crease on top, like a roof) labelled "up = hill" with a violet ↑. These are generic sketches, NOT the
  question's strip. No numbers.
- L2 tag "Goal: count the valleys". No numbers.

**try1** pause card `<Countdown seconds={5}>` (hold 5), question card + flat strip with "?" ticks + choices visible.

**sol1-one** (chapter "Solution 1: fold by fold"). Stage: side view top half, opened strip below.
- L1 title tag "1 fold". Flat strip 0..8. Numbers: 1 (the "1 fold" tag).
- L2 side view: right half lifts up and over (arc) onto the left half. Highlight the cream top side curling to the INSIDE of the bend
  (a glow on the inner surface, tag "top side inside"). No numbers.
- L3 opens back flat; the crease at x = 4 gets its V notch + green ↓ chip; tag "valley". No numbers.

**sol1-two**. Tag "2 folds".
- L1 strip, crease x = 4 shows ↓ (fold 1 again, fast replay). No numbers (the "2 folds" tag = 2).
- L2 side view after fold 1: two layers. Bottom layer = left half 0..4, label "left half, face up" (cream top). Top layer =
  right half, label "right half, upside down" (grey top). Numbers: 2 ("two layers" tag).
- L3 the bottom layer alone highlighted: it folds at its middle (x = 2), top inside → on the opened strip x = 2 gets ↓. No numbers.
- L4 the top layer highlighted: it bends the same way (the whole stack lifts together); its grey underside glows on the inside. No numbers.
- L5 the top layer "turns back over" (flip icon), and on the opened strip x = 6 gets the violet ↑. No numbers.
- L6 opened strip 0..8 with chips at 2, 4, 6: ↓ ↓ ↑, and a row under it `down, down, up` (or `↓ ↓ ↑`). No numbers.

**sol1-three**. Tag "3 folds". Opened strip 0..8 with 7 ticks (x = 1..7), chips start as "?" except as filled below.
- L1 x = 4 gets ↓ (bracket "fold 1, middle"). No numbers.
- L2 bracket over the left half (0..4) "face up: the 2-fold pattern"; x = 1, 2, 3 fill ↓ ↓ ↑ (copy the `↓ ↓ ↑` row from
  sol1-two flying down into place). Numbers: 2 ("2-fold").
- L3 bracket over the right half (4..8) "upside down: flipped + backwards". Show the row `↓ ↓ ↑` -> flip each (`↑ ↑ ↓`) -> reverse
  order (`↓ ↑ ↑`) as two quick steps above the right half. No numbers.
- L4 the result `↓ ↑ ↑` drops into x = 5, 6, 7. No numbers.
- L5 count tag `3 + 1 + 3 = 7 creases` (left group, middle, right group), then all 7 chips pulse left to right with the
  spoken order ↓ ↓ ↑ ↓ ↓ ↑ ↑. Numbers: 3, 1, 3, 7.
- L6 the down chips (x = 1, 2, 4, 5) glow and count up in groups: `2 + 1 + 1 = 4`; on "four" the answer card `4` with
  choice B highlighted (success green), chime at the END of the line. Numbers: 2, 1, 1, 4, B.

**sol2** (chapter "Solution 2: count the layers"). Left: side-view stack; right: a table with rows Fold 1 / Fold 2 / Fold 3 and
columns "layers", "face up", "down creases".
- L1 side view of a stack being creased all at once (a vertical dashed fold line through all layers). Tag "which layers face up?". No numbers.
- L2 two rule chips: "face up -> ↓" (green) and "upside down -> ↑" (violet). No numbers.
- L3 one layer splits into two pieces at the fold: left piece stays (cream top), right piece flips onto the top (grey top). No numbers.
- L4 tag "after any fold: half face up" (show the pair: one cream-top, one grey-top). No numbers (the word "half" only).
- L5 table row Fold 1: layers `1`, face up `1`, down `1`. Numbers: 1.
- L6 table row Fold 2: layers `2`, face up `1`, down `1`. Numbers: 1, 2 (row label "Fold 2" and "2" layers).
- L7 table row Fold 3: layers `4`, face up `2`, down `2`. Numbers: 2, 4 (plus "Fold 3" row label).
- L8 the down column sums: `1 + 1 + 2 = 4`, answer card `4` (chime at end). Numbers: 1, 1, 2, 4.
- L9 tag "Best for many folds". No numbers.

**traps** (chapter "Common traps"). One red trap card per choice, the opened 3-fold strip (correct chips) small at top for reference.
- L1 card E `7`: a strip with all 7 chips ↓ (red), struck through; note "upside-down layers make ↑". Numbers: 7 (and E).
- L2 card A `3`: on the reference strip the 3 ↑ chips (x = 3, 6, 7) highlight, tag "3 up". Then a mini strip "opened upside down":
  turning it over flips every crease and reverses the order, `↓ ↓ ↑ ↑ ↓ ↑ ↑` (verify.py `upside`), its 3 downs glow, tag "3 down".
  Numbers: 3 (and A).
- L3 card C `5`: the row `↓ ↓ ↑` copied unflipped onto the right half: strip shows `↓ ↓ ↑ ↓ ↓ ↓ ↑` (red outline on the right
  group, tag "not flipped!"). Numbers: 5 (and C).
- L4 the downs count `2 + 1 + 2 = 5`. Numbers: 2, 1, 2, 5. The equation stays true (strike the whole card, not part of it).
- L5 card D `6`: the four fold-3 creases (x = 1, 3, 5, 7) all ↓ in red; tag "all 4 from fold 3 down". Numbers: 6 (and D), 4, 3 ("fold 3").
- L6 `2 + 4 = 6` (2 = the downs at x = 2, 4 from the first two folds, highlighted). Numbers: 2, 4, 6.
- L7 habit card "Paper flips? Track which side faces up." No numbers.

**variant** (chapter "Your turn: four folds"). Card: "Fold the same strip in half 4 times, the same way (right end over the
left), then open it with the same side up. How many creases point down?" Strip drawn 0..16 (75 px/unit) with 15 neutral "?"
ticks, flat. Numbers: 4. **No answer anywhere until try2 ends.**

**try2** pause card `<Countdown seconds={5}>` (hold 5), variant card visible.

**variant-answer** (chapter "Four folds: the answer"). Reuse the sol2 table, adding row Fold 4.
- L1 row Fold 4: a `4 → 8` layers note (Fold 3's 4 layers doubled), layers `8`, face up `half` (becomes `4` on L2). Numbers: 4, 8 (+ row labels Fold 3 / Fold 4).
- L2 face up `half` -> `4`, down `4`; then `4 + 4 = 8` (earlier total 4 + new 4), answer card `8` (chime at end). Numbers: 4, 4, 8.
- L3 the 16-unit strip: left half (x = 1..7) fills with the 3-fold pattern `↓ ↓ ↑ ↓ ↓ ↑ ↑` (4 downs, tag `4`), x = 8 gets ↓ (tag `1`).
  Numbers: 4, 1.
- L4 right half (x = 9..15) fills with the 3-fold pattern flipped and backwards: `↓ ↓ ↑ ↓ ↓ ↑ ↑` -> flip -> reverse =
  `↓ ↓ ↑ ↑ ↓ ↑ ↑` (verify.py: full 4-fold pattern `DDUDDUUDDDUUDUU`, so x = 9..15 is `D D U U D U U`). Its 3 downs glow, tag `3`,
  "the 3 ups, flipped". Then `4 + 1 + 3 = 8`. Numbers: 3, 4, 1, 3, 8.

**recap** (chapter "Recap").
- L1 rule card "Right end over the top: face up -> ↓ , upside down -> ↑". No numbers.
- L2 pattern rule card: `next = old pattern, ↓, old pattern flipped + backwards` with the example `↓ ↓ ↑ | ↓ | ↓ ↑ ↑`. No numbers.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy folding!" />`.

## Thumb (`Thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"3 folds. How many down?"** (the "down" in red). Figure: the flat cream strip big across
the frame with 7 dashed crease ticks and grey "?" chips, plus a curved arrow from the right end over to the left end with "x3".
No directions on any crease, no answer, no choice row.

## meta.json text
- **title**: `Fold a Strip 3 Times: How Many Valleys? | AMC 8 Geometry` (56 chars)
- **description**:
```
Fold a paper strip in half three times, open it flat, and every crease points up or down. How many point down?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on paper folding and crease patterns, solved by building the pattern fold by fold and by counting face-up layers. (Level 5 of 5)
Two ways to see which creases are valleys, the four traps in the choices, and a four-fold challenge to try yourself.

<chapter lines from tts.py>
```
- **pinned_comment**: `A strip of paper is folded in half three times (right end over onto the left end each time), then opened flat with the same side up. How many creases point down? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_geometry_template:c1-962`
