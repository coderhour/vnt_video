# Build brief: 2026-11-29-lamp-post-corners

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-774` (difficulty 5). Answer **7** (second choice,
index 1). Variant (new post: 1 m from A, 7 from B, 4 from D; how far from C?) answer **8**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (captions overrides for "ABCD" and the variant lines are in narration.json).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame
(y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A lamp post stands inside a rectangular park \(ABCD\), with the corners
labeled in order around the park. The post is \(2\) m from \(A\), \(6\) m from \(B\) and \(9\) m from \(C\). How far is it
from \(D\), in meters?"
Choices (in this order): 5, 7, 11, 13, 17. **The bank has no SVG**: draw the figure below.

Hook pattern: **real-world setup** (a ranger measured three corners; "How far is the fourth?"). It names no method, makes
no size claim and rules out no choice.

Near-twin: `2026-11-17-point-in-rectangle` (c1-480) teaches the same theorem, and its variant (2, 6, 7 → 9) uses these
numbers. Keep this one visually different: park + lamp post + four COLORED paths (red/blue/green/gold), not letters x, y, h, k.

## LETTER COLLISION (most important rule)
The corners are A, B, C, D and the choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Show the five values as chips **without letters** (no A–E labels anywhere). The reveal highlights the **7** chip by value.
- Corner letters are always corner labels on the figure (bold, dark, next to the corner dot).

## TTS notes
- "A B C D" is spelled out on purpose. Corner names mid-line ("from A,", "corners A and B") must be read as letters; if
  `--check` hears "a"/"ah" for A, "be" for B or "see"/"sea" for C, reword minimally ("corner A") and list the change.
- No line starts with a bare letter. "red squared … gold squared" must keep every color.

## Global rules
- Never show 7, a ✓ on the 7 chip, 49, 85 or "85 − 36" before sol1-balance L5/L6 (85 first appears at sol1-balance L1,
  49 at L5, the answer 7 at L6 with the chip turning green). The pre-pause scenes (intro, question, asked, try1) show no
  squares, no colored paths, no 4 / 36 / 81 and nothing about opposite corners.
- Never show the variant's answer 8, 64 or 65 before variant-answer. The variant and try2 cards show only the variant
  question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use "²" (KaTeX `^2`), "+", "−", "=".
  Color words in equations are rendered as colored words/chips: `\color{red}\text{red}^2` etc. (see palette below).
- Answer reveals (sol1-balance L6, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct value uses success `#21c45d`.
- Path colors (keep the same everywhere, distinct from error red): red path `#e8590c` (orange-red, call it "red" but keep
  it visibly different from the error red), blue `#3b82f6`, green `#0cc281`, gold `#f2b705`.

## Figure: the park (OFF-SCALE, required)
The real park is about 7 × 8.5 with the post hugging corner A (P ≈ (1.2, 1.6)); drawing it to scale would let the kid
measure the answer. Use these coordinates (verify.py checks them: every ruler made from the labelled lengths 2, 6, 9,
alone, in pairs or summed, reads the drawn PD as 4.4–6.0, nearest choice 5, never 7; no right angle at P; P on no midline):
- Park rectangle: A (300, 820) bottom-left, B (1200, 820) bottom-right, C (1200, 260) top-right, D (300, 260) top-left.
  Soft green grass fill, a darker fence stroke. Corner dots with labels A, B, C, D just outside each corner.
- Lamp post P at (540, 750): a small lamp-post icon (pole + lamp head) with its base dot exactly at P.
- Lines P→A labelled "2", P→B "6", P→C "9" (labels at segment midpoints, offset off the line), P→D dashed with "?".
  Shift the figure right/left as a whole if the layout needs space (translate all points together; don't rescale one axis).
- Feet of the four paths (sol1): left (300, 750) red, right (1200, 750) blue, bottom (540, 820) green, top (540, 260) gold,
  each with a small right-angle mark at the fence.
- Variant park: same rectangle, post at (600, 760); labels P→A "1", P→B "7", P→D "4", P→C dashed "?". (verify.py: no
  ruler reads the drawn PC within 1 of 8; drawn PA < PD < PB like the real lengths.)

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the park figure, big, center stage, with the 2 / 6 / 9 lines and the dashed "?" line to D. A small ranger-with-
tape-measure feel is optional (a tape-measure icon near the labels). Numbers on screen: 2, 6, 9 (the caption says "3").
No choices yet.

### question, 4 lines
Figure slides left (scale ~0.7, centered near x ≈ 560); the full prompt card appears on the right on **L1** ("Hi, I'm
Vantee.") together with the choice chip row under it, so the full question and choices are on screen by ~7 s.
- L2: highlight "rectangular park ABCD" in the prompt.
- L3: highlight "in order", then "2 m from A", "6 m from B", "9 m from C" as each is said (pulse the matching line on the figure).
- L4: highlight "How far is it from D"; pulse the dashed line; chips pulse one per value as it's said: 5, 7, 11, 13, 17.

### asked, 2 lines
- L1: an arrow travels around the fence A → B → C → D; D's neighbors A and C glow briefly. No numbers.
- L2: three small grey tags appear and get a "?" each: "width ?", "length ?", "post's exact spot ?". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + chips still visible, calm.

### sol1-paths (chapter "Solution 1: four paths to the fences"), 7 lines
Figure at left (scale ~0.75), equation panel on the right.
- L1: the four paths draw out from P to the fences (to the feet listed above), with right-angle marks. Number: 4.
- L2: each path takes its color as it's named: red (left), blue (right), green (down), gold (up). Small color word tags.
- L3: highlight corner A: the right triangle P → left foot → A fills pale (legs = red path, and the fence piece from the
  left foot down to A, which is as long as green: show a faint green copy sliding onto that fence piece). No numbers.
- L4: line P→A thickens as "long side"; row `2² = 4 = red² + green²`. Numbers: 2, 4.
- L5: triangle at B (blue + green); row `6² = 36 = blue² + green²`. Numbers: 6, 36.
- L6: triangle at C (blue + gold); row `9² = 81 = blue² + gold²`. Numbers: 9, 81.
- L7: triangle at D (red + gold) dashed; row `D² = red² + gold²` with "D²" as "?²" in grey. No numbers.

### sol1-balance, 7 lines
- L1: rows A and C slide together: `4 + 81 = 85`. Corners A and C glow (diagonal pair). Numbers: 4, 81, 85.
- L2: under it `= red² + green² + blue² + gold²`, each colored word lights once. Number: 4 (the caption's "4 colors").
- L3: corners B and D glow; row `B² + D² = (blue² + green²) + (red² + gold²)`; the same four colored words light. Number: 4.
- L4: row `36 + ?² = 85` then `?² = 85 − 36`. Numbers: 85, 36.
- L5: `?² = 49`, then `7 × 7 = 49`. Numbers: 49, 7.
- L6: dashed line to D turns solid green and its label becomes **7 m**; the 7 chip turns green with a ✓ (the one strong
  motion beat). Chime at line end. Number: 7.
- L7: the labels 2 / 6 / 9 / 7 fade out, then the park rectangle stretches through two other shapes (and the post slides
  to a couple of other spots) while the four colored paths stay attached; a "pairs balance" badge with the two diagonal
  pairs colored. No numbers (shown == said).

### sol2 (chapter "Solution 2: compare neighbors"), 6 lines
Fresh figure with the four colored paths, A and B row on the bottom, C and D row on top.
- L1: corners A and B glow. No numbers.
- L2: green path pulses (shared); red and blue pulse as "across" parts. No numbers.
- L3: row `36 − 4 = 32 = blue² − red²`; green² terms struck (cancelled terms may be struck: they are cancelling, not a
  wrong claim). Numbers: 36, 4, 32.
- L4: corners C and D glow; gold pulses; row `C² − D² = blue² − red²`. No numbers.
- L5: row `81 − ?² = 32` → `?² = 49` → `7`. Numbers: 81, 32, 49, 7.
- L6: "When to use it" pill: "2 quick subtractions, no need to track all 4 colors". Numbers: 2, 4.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong value, each headed by its value chip. Voiced card full opacity, others dimmed.
- L1–L2 (11): row `4 + 81 + 36 = 121`, then `11² = 121`, the "+ 36" in red with tag "should be − 36". Strike the whole
  row at the end of L2. Numbers L1: 11, 36. L2: 4, 81, 36, 121, 11.
- L3–L4 (5): row `2 + 9 − 6 = 5` labelled "lengths, not squares"; L4: check row `5² + 36 = 61` with a red "≠ 85" tag.
  Numbers L3: 5, 2, 9, 6. L4: 5, 36, 61, 85.
- L5 (13): row `6 + 9 − 2 = 13`, tag "lengths + wrong pair". Numbers: 13, 6, 9, 2.
- L6 (17): row `2 + 6 + 9 = 17`, tag "just added". Numbers: 17, 2, 6, 9.
- L7: on both cards, a row `13² = 169 > 85` (169 red). Strike the 13 and 17 chips. Numbers: 13, 169, 85.
- L8: green check row `49 + 36 = 85 ✓` on the 7 chip. Numbers: 7, 49, 36, 85.
(Every trap story is checked in verify.py; only the 11 story comes from the bank's choice_notes, the others are worded
"what you'd get if".)

### variant (chapter "Your turn: a new lamp post"), 2 lines
Variant park (post at (600, 760)) big, center. L1: the park + corner labels. L2: lines labelled 1, 7, 4 appear as said,
dashed "?" to C. Numbers: 1, 7, 4. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New lamp post: the answer"), 5 lines
- L1: corners A and C glow as the diagonal pair. No numbers.
- L2: row `1² + ?² = 7² + 4²`. Numbers: 1, 7, 4.
- L3: `49 + 16 = 65`, then `?² = 65 − 1 = 64`. Numbers: 49, 16, 65, 1, 64.
- L4: `8 × 8 = 64`. Numbers: 8, 64.
- L5: dashed line to C turns solid green, label **8 m**, green badge (chime at line end). Number: 8.

### recap (chapter "Recap"), 3 lines
- L1: card: a small rectangle with a point, the two diagonal pairs colored, and the text
  "PA² + PC² = PB² + PD²" ("opposite corners balance"). Number: 2 (caption "2 opposite corners").
- L2: card "Square first, then balance!" Number: 2 (caption "the other 2 corners").
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy measuring!" />`. (The line's "4 corners" are on the SignOff card's
  park icon only if `SignOff` supports it; otherwise fine, it's the sign-off.)

## Titles (5 title + thumb pairs)
1. `Lamp Post in a Park: 2, 6, 9 m… and D? | AMC 8 Geometry` (55) — thumb **"Fourth Corner?"** ← picked
2. `How Far Is the Lamp Post From Corner D? | AMC 8 Geometry` (56) — thumb "2, 6, 9… ?"
3. `A Lamp Post, 3 Corners Known: Find the 4th | AMC 8 Geometry` (59) — thumb "How Far to D?"
4. `2 m, 6 m, 9 m… How Far to the Last Corner? | AMC 8 Geometry` (59) — thumb "Lamp Post Puzzle"
5. `Lamp Post 2, 6, 9 m From Corners: How Far to D? | AMC 8 Geometry` (64, too long) — thumb "One Missing?"
Pick 1 over 2: it leads with the story object and the problem's own numbers (a number beats an adjective), and the
thumb's "Fourth Corner?" shares no word with it.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Fourth Corner?"**. Figure: the park, big (same off-scale coordinates), lamp post
icon at P, lines labelled 2, 6, 9 and the dashed line to D with a big "?". Never 7, no choice row, no colored paths, no squares.

## meta.json
Written in `videos/2026-11-29-lamp-post-corners/meta.json` (title above). The builder appends the chapter lines from
tts.py to the description (after the 3rd paragraph) plus the usual "Sound effects: Freesound (CC0)." line if SFX are used.
