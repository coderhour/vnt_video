# Build brief: 2026-11-16-friends-sit-together

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-223` (difficulty 5). Answer **240, choice C**
(10 valid sets of chairs × 4·3·2·1 = 10 × 24). `narration.json` (58 lines) and `verify.py` are the contract: don't change maths or
meaning (reword only for TTS, and list it). `caption_digits` is on, and the product/equation lines have caption overrides in
`narration.json` `captions` (they use `×`, `÷`, `−`). Keep them. Line numbers below are 1-based within each scene.
Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions).
Hook pattern: **which is bigger / guess first** (everyone-has-a-neighbor seatings vs someone-alone seatings; resolved in traps L3–L4:
240 vs 600). Intro = 1 line, 15 words (no "Guess" prompt word), about 6 s.

The bank has **no figure**. Choices (letters fixed): A 120, B 216, C 240, D 288, E 840.

## Visual vocabulary (one meaning each, whole video)
- **Chair row**: 7 chair tiles (simple side-view chair or rounded square with a seat back, light grey `#e9ecef`, 2 px `#cfd4da`
  outline), 170 × 170, 22 px apart, centred: left edge x = 288 + i·192 (i = 0…6), top y ≈ 400 for the main row. **Chair numbers
  1–7** under every row (40 px grey) from the question scene on; they matter in every list.
- **Friend** = a primary green `#0cc281` round token (head + shoulders silhouette) sitting on a chair. Four friends are DIFFERENT
  people: give each a letter on the body, **P Q R T** (≥ 48 px, white). Never use A–E for friends (answer letters), and no S.
  Before sol1-people the chair-set lists use **plain green dots** (a chosen chair, nobody specific yet), so "choose the chairs"
  and "seat the friends" look different.
- **Empty chair** = the plain grey tile.
- **Neighbor link**: a short green arc between two touching friends. A **lonely friend** gets a red `#ef4343` ring + small red ✗;
  the empty chairs on both sides of it flash red (or the wall, at an end).
- **Group bracket**: a rounded green bracket under the chairs of one group, with its size (`4` or `2`).
- **Mini set chip** (for lists): a compact row of 7 small squares, 52 × 52, 6 px apart, green filled = chosen, grey = empty,
  chair numbers 1–7 above the first chip of each list only (28 px is fine for those tiny labels; all other math ≥ 48 px).
- **Domino** (sol2, traps A, variant): a green rounded rectangle exactly two chairs wide with two dots, labelled `pair`.
  Empty-chair piece = grey square one chair wide. "Pieces" row: pieces laid end to end with small gaps between them.
- Correct answer: success green `#21c45d`; traps: error red.

## Scenes

**intro** (chapter "The question"; one line; figure on screen from frame 0)
- Frame 0: the empty 7-chair row (numbers off here), four friend tokens P Q R T waiting under it (y ≈ 650).
- On "more seatings with everyone beside a friend": a two-panel split appears above/beside (left panel: a mini row like
  P Q _ _ _ R T with two green links, tag `everyone has a neighbor`; right panel: P _ Q R T _ _ with P red-ringed, tag `someone alone`).
  A big `Which is more?` chip between them. Never show any count. Everything in the intro is decoration of the guess only.

**question** (no chapter)
- The question card goes up at the START of this scene (during the name line) so the full question is on screen by about 8 s:
  "Four friends sit in a row of seven chairs. Each friend must sit next to at least one of the other friends. How many seatings
  are possible?" (≥ 48 px, x 120–1800, top half). The chair row shrinks to sit under it (scale ~0.7), chair numbers 1–7 on.
- L2 Mark-sweep `Four friends`, `seven chairs`. L3 Mark-sweep `next to at least one of the other friends`.
- L4 choice row `(A) 120  (B) 216  (C) 240  (D) 288  (E) 840` (≥ 56 px), each chip lighting as it's read.

**asked** (no chapter)
- L1 a friend in chair 4 with a friend in chair 3 (green link), then one in chair 5 (link): tag `left or right`.
- L2 friends in chairs 2 and 4 with chair 3 empty: the empty chair flashes red, no link, tag `not next to each other`.
- L3 a seated row (e.g. P Q in chairs 1–2, R T in 4–5): P and Q swap seats along arcs, tag `new seating!`. Goal card
  "Count every seating" (green outline). Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, the question card + choice row still visible.

**sol1-groups** (chapter "Solution 1: groups of friends")
- L1 two step chips: `Step 1: choose 4 chairs` / `Step 2: seat the friends` (step 2 greyed).
- L2 a row with green dots (4 dots) in chairs 1, 2 and 5, 6; green group brackets under 1–2 and 5–6 labelled `group`.
- L3 a row with dots in 1, 2, 3 and 6: chair 6's dot red-ringed with ✗, chairs 5 and 7 flash red. Tag `group of 1 = alone`.
- L4 rule card `every group: 2 or more` (stays top-right for the rest of sol1).
- L5 two shape cards: `4` (one bracket of 4) and `2 + 2` (two brackets of 2 with a gap), both green ✓.
- L6 a third card `3 + 1` with the 1 red-ringed, crossed out in red.

**sol1-four** (no chapter)
- L1 a group-of-four bracket steps chair to chair (no smooth tween): starts at chair 1, 2, 3, 4; leave a faint ghost chip for each
  in a list on the right: `1 2 3 4`, `2 3 4 5`, `3 4 5 6`, `4 5 6 7`. Counter `× 4` grows 1 → 4 as it steps.
- L2 the bracket tries start 5: it hangs off the right end over a dashed ghost chair labelled `8`, red ✗, then snaps back. Badge `4 ways`.

**sol1-pairs** (no chapter)
- L1 two brackets of 2 touching (chairs 1–2, 3–4) merge into one bracket of 4 with a "that's a group of four" tag; then they
  separate with one empty chair flashing between: tag `gap needed`.
- L2 left pair fixed in chairs 1–2 (green dots), header `left pair 1–2`.
- L3 the right pair steps 4–5 → 5–6 → 6–7, leaving set chips `1 2 4 5`, `1 2 5 6`, `1 2 6 7`; badge `3`.
- L4 header `left pair 2–3`, right pair steps 5–6 → 6–7: chips `2 3 5 6`, `2 3 6 7`; badge `2`.
- L5 header `left pair 3–4`: chip `3 4 6 7`; badge `1`.
- L6 row `3 + 2 + 1 = 6` (≥ 56 px), tag `two pairs`.
- L7 row `4 + 6 = 10` with the 4 chips from sol1-four joining the 6 chips; `10 sets of chairs` boxed.
  (All 10 must match verify.py's printed list; they do.)

**sol1-people** (no chapter)
- L1 one chair set enlarged to a full row (e.g. chairs 1, 2, 5, 6), the four friend tokens P Q R T. Fill the chosen chairs left
  to right: first chair `4 choices` (all four tokens glow), then `3`, `2`, `1`. Step-2 chip lights.
- L2 row `4 × 3 × 2 × 1 = 24` and tag `for every set of chairs`.
- L3 row `10 × 24 = 240` → `240` in success green + chime at the END of the line; the (C) 240 chip lights green.

**sol2** (chapter "Solution 2: every seating is two pairs")
- A seated example row on top (e.g. friends in 2, 3, 5, 6).
- L1 the leftmost friend gets a spotlight ring.
- L2 its left side: grey arrow to an empty chair or the wall marked ✗; right side: green link to the next friend. The first two
  friends get one green pair bracket.
- L3 same for the rightmost friend: link to its left neighbor; the last two friends get a pair bracket.
- L4 two more mini rows: `2 + 2` (gap between brackets) and `4` shown as two pair brackets touching (1–2 + 3–4). Tag `always two pairs`.
- L5 each pair bracket morphs into a domino; empties become grey squares; the pieces line up as 5 slots `D E D E E`
  (for the 2,3,5,6 example: E D E D E). Label `5 pieces: 2 dominoes + 3 empty`.
- L6 5 numbered slots 1–5, two of them light green; row `\dfrac{5 \times 4}{2}` (use `\dfrac`, ≥ 48 px digits). Chip
  `order doesn't matter` next to the `÷ 2`.
- L7 row `= 10` ✓, then `10 × 24 = 240` ✓ (green; no second chime needed, or a quiet one at the end).
- L8 card "Same pieces every time → line up the pieces" (green outline).

**traps** (chapter "Common traps")
- Choice row at the top, every wrong chip red-outlined; each trap lights its own chip.
- L1 chip E `840`: friends drop into chairs with no checking; per-friend choices `7`, `6`, `5`, `4` appear as each sits, tag `no rule`.
- L2 row `7 × 6 × 5 × 4 = 840`.
- L3 back to the intro's two panels: left `240` (green, everyone has a neighbor), right shows row `840 − 240 = 600`.
- L4 right panel `600` grows big, tag `someone alone`, crown/✓ on "Lonely wins". (This answers the hook.)
- L5 chip B `216`: a chair row with a red `7 − 4 = 3` starts tag; only 3 ghost group-of-four brackets (starting 1, 2, 3).
- L6 rows `3 starts + 6 two-pair layouts = 9` sets, `9 × 24 = 216`.
- L7 the fourth bracket (start 4: chairs 4–7) drops in green; counter `1, 2, 3, 4` under the start chairs; `4, not 3`.
- L8 chip D `288`: the 4 group-of-four chips crossed out (skipped), the 6 two-pair chips each get a `× 2` "swap the pairs" tag.
- L9 row `6 × 2 × 24 = 288`; then the `× 2` is struck through with a tag `24 already swaps them` (show P Q | R T ↔ R T | P Q
  under the 24, small).
- L10 chip A `120`: the 5 pieces from sol2 (2 dominoes, 3 empties) each get a different tint and shuffle.
- L11 row `5 × 4 × 3 × 2 × 1 = 120`.
- L12 two empty-chair pieces swap: the set chip above them doesn't change, tag `same chairs!`; then the domino pieces show `? ?`
  (no friends yet).
- L13 habit card: "1. choose the chairs  2. check the rule  3. seat the people".

**variant** (chapter "Your turn: eight chairs")
- Question card: "Four friends sit in a row of 8 chairs. Each friend must sit next to at least one of the other friends. How many
  seatings are possible?" (no choices), an 8-chair row under it with numbers 1–8. Mark-sweep `8 chairs` on "EIGHT chairs".
**try2** pause card `<Countdown seconds={5}>`, the variant card still visible.

**variant-answer** (chapter "Eight chairs: the answer")
- L1 row `8 − 4 = 4` empty, then the pieces row: 2 dominoes + 4 empty squares, label `6 pieces`.
- L2 6 numbered slots, two light; rows `\dfrac{6 \times 5}{2} = 15`, `15 sets of chairs`.
- L3 group-of-four bracket steps on the 8-chair row: starts 1, 2, 3, 4, 5 (ghost chips), badge `5`.
- L4 two-pair list by left pair: `left 1–2: 4`, `left 2–3: 3`, `left 3–4: 2`, `left 4–5: 1` (chips optional, the counts must show),
  row `4 + 3 + 2 + 1 = 10`, then `5 + 10 = 15` ✓.
- L5 row `15 × 24 = 360`, `360` in success green + chime at the END of the line.

**recap** (chapter "Recap")
- L1 card row 1: "Everyone needs a neighbor → groups of 2 or more." (mini chip: a 2 + 2 row with brackets).
- L2 card row 2: "Count the chair sets for each shape, then × the ways to seat the people." (mini `sets × 24` is fine; no 240).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Pull up a chair!" />` (0-based line index 2).

## Numbers that must be on screen per line (shown == said)
- question L4: 120, 216, 240, 288, 840. sol1-four L1: 1, 2, 3, 4; L2: 5, 8, 4. sol1-pairs L2–L5: the chair pairs said (1–2; 4–5, 5–6, 6–7;
  2–3; 5–6, 6–7; 3–4; 6–7) and 3, 2, 1; L6 3 + 2 + 1 = 6; L7 4, 10. sol1-people L1 4, 3, 2, 1; L2 24; L3 10, 24, 240.
  sol2 L5 2, 3, 5; L6 2, 5, 5 × 4 ÷ 2; L7 10, 24, 240. traps: L1 7, 6, 5, 4; L2 840; L3 840 − 240 = 600; L4 600; L5 7 − 4 = 3;
  L6 3 + 6 = 9, 9 × 24 = 216; L7 1, 2, 3, 4; L9 6 × 2 × 24 = 288, 24; L10 5; L11 120. variant-answer: L1 8 − 4 = 4, 2, 6; L2 2, 6,
  6 × 5 ÷ 2, 15; L3 1–5, 5; L4 4, 3, 2, 1, 10, 5 + 10 = 15; L5 15 × 24 = 360.
- Never show 240 or a choice value before its line (no counter rolling through 240; the sol1 chip counter stops at 10).

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Nobody sits alone?"** Figure: the 7-chair row, big, with four green friend tokens in
chairs 1, 2, 5, 6 with green neighbor links, plus one ghost friend hovering over chair 4 with a red ring and ✗ (the rule, not the
count). Never 240, 10, 24 or any choice value; no captions, no choice row.

## meta.json text (step 7)
- **title** (65 chars): `AMC 8 Practice: Counting Seating Arrangements — Nobody Sits Alone`
- **description**:
  ```
  AMC 8 practice problem on counting seating arrangements in a row with a "sit next to someone" rule, solved by sorting the chairs into groups and with a domino trick. (Level 5 of 5)
  Four friends sit in a row of seven chairs, and each friend must sit next to at least one of the others. How many seatings are possible?
  Vantee chooses the chairs first, checks the rule on the groups they form, then seats the friends. Then try eight chairs yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `Four friends sit in a row of seven chairs. Each friend must sit next to at least one of the other friends. How many seatings are possible?\n(A) 120  (B) 216  (C) 240  (D) 288  (E) 840\n\nComment your answer before you watch the solution!`
