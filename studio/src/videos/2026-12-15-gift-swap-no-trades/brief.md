# Build brief: 2026-12-15-gift-swap-no-trades

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-083` (difficulty 5). Answer **1140** (choice B,
index 1). Variant (8 people, every gift loop at least 4 people) answer **6300**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (with a `captions` override map). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (same topic, not the same problem): `2026-11-30-gift-trade-pairs`** (5 friends, random gift arrows, probability
of a trade), `2026-11-18-gifts-at-least-one` (AMC 8 gift swap / own gift), `2026-11-30-three-share-a-cycle` (permutation
cycles) and today's `2026-12-15-random-arrow-loopers`. Keep visuals different: no plain dot-and-arrow function diagrams on a
pentagon; here 7 people as colour avatars on a ring where each person's **gift box (in the owner's colour) physically slides**
along its arrow, loops get a soft coloured halo, and solution 2 is a growing "party ladder" table.

Bank prompt (verbatim on the question card): "Seven people each bring one gift, and then the seven gifts are handed out again,
one to each person. In how many ways can this be done so that nobody gets their own gift and no two people have swapped gifts
with each other?"
Choices (in this order): A 1050, B 1140, C 1190, D 1854, E 2040.

Hook pattern: **surprise claim** (assigned), name Honor (bank names nobody; Honor is the host, shown as a name tag only).
"over a thousand ways" rules out no choice (all five choices are above 1000), names no method, makes no ratio/size claim
between choices.

## Global rules
- **Question card + all five choice chips on screen by ~8 s** (by question L2 at the latest), NOT when L4/L5 read the
  choices. L4/L5 only pulse each chip as it is said.
- Never show 1140, a ✓ on chip B, or "choice B" before sol1-total L2. sol1-total L1 shows `720 + 420 =` with an empty box.
- Never show the variant answer 6300, nor 5040 / 1260 / 35 splits, before variant-answer. Never show 8988 anywhere (it's the
  count for 8 people with loops ≥ 3, not our variant).
- Chips change state only at the reveal (B green ✓) and in traps (each trap chip red as discussed), plus the neutral pulse
  in question L4–L5.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line. Every spoken result stays on
  screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Never chain false equations.
  Use `\dfrac` if any fraction (none needed), never `\tfrac`. Show "6 × 5 × 4 × 3 × 2 × 1" written out (no `6!` needed;
  a small grey `= 6!` tag is OK).
- Rules exactly as the math needs: "every loop needs at least 3 people" (because loops of 1 and 2 are banned). Sol 2 rule
  card exactly: `new count = (n-1) × (count for n-1) + (n-1)(n-2) × (count for n-3)`, with the two parts labelled "slip in"
  and "new loop of 3".
- Answer reveals (sol1-total L2, sol2 L8, variant-answer L6): soft chime at the END of the line; the reveal line's number
  appears only on that line.
- Traps: error red `#ef4343`; correct: success `#21c45d`.

## Shared figure: the gift ring (no lengths: nothing to keep off-scale)
7 people on a circle, centre (560, 480), radius 270, person 1 at the top (−90°), numbered 1–7 **clockwise**. Each person =
avatar disk r 46 in their own colour with the number (48 px, white, bold) inside:
1 `#0cc281`, 2 `#7b61ff`, 3 `#f5a524`, 4 `#3b82f6`, 5 `#ec4899`, 6 `#14b8a6`, 7 `#a16207` (brown). Next to each avatar (outside, r ≈ 340) a small gift box (44 px) in the same colour with a bow.
Arrows = gentle curved chords (`#333`, 5 px, arrowhead) from OWNER to RECEIVER; as an arrow draws, the owner's gift box
slides along it and parks beside the receiver. Each finished loop gets a soft translucent halo/hull in a loop colour
(loop A light green `#d8f7ea`, loop B light violet `#e9e4ff`). Never animate through an invalid state (no person holding two
gifts, no half-drawn arrow left dangling) except the explicit banned examples, which are crossed out in red.

Example arrangements (all valid, all in verify.py's brute-force set):
- 7-loop: 1→3→6→2→5→7→4→1.
- 3+4: trio {1,4,6}: 1→4→6→1; four {2,3,5,7}: 2→5→3→7→2.
- Banned examples: person 3 keeps own gift (small self-loop at 3, red ✗); 2⇄5 swap (two short arrows, red ✗).
- Trap D picture: 2⇄5 swap + 5-loop 1→3→6→7→4→1 (a derangement that still has a swap).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the gift ring, every gift box beside its owner, a "Honor's gift swap" name banner at the top. L1: two rule tags
pop in ("no keeping your own", "no trading back"), then the 7-loop draws fast (gifts sliding, ~0.3 s each). A big counter
"1000+ ways?" with a sparkle: show it as text "over a thousand", NOT a precise number. Numbers: 2 (the "2 rules" can stay
implicit: two tags), 1000 shown as "over a thousand" words is fine.

### question, 5 lines
Ring shrinks left (centre (430, 500), scale 0.7), gifts back home. Full prompt card (right, x 860–1860) AND the 5 choice
chips (bottom row) appear on L1 ("Hi, I'm Vantee.").
- L2: highlight "Seven people each bring one gift" and "handed out again, one to each person". Numbers: 7.
- L3: highlight "nobody gets their own gift" and "no two people have swapped". Numbers: 2.
- L4: chips A, B, C pulse in turn: 1050, 1140, 1190.
- L5: chips D, E pulse: 1854, 2040.

### asked, 3 lines
Ring centre stage-left (centre (560, 480)), card hidden, chips stay small at the bottom.
- L1: one arrow draws 1→3 and gift 1 slides along it; label "owner → receiver". No numbers.
- L2: the 7-loop example completes, halo appears, tags "sends 1 · gets 1" on person 1. Then a "loop" label. No numbers
  (tag digits 1 are fine as they match "one").
- L3: reset; the self-loop at 3 appears with red ✗ "loop of 1", then the 2⇄5 swap with red ✗ "loop of 2". Numbers: 1, 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips visible, calm.

### sol1-sizes (chapter "Solution 1: sort by loop sizes"), 3 lines
Right panel (x 1080–1860): a "loop sizes" list.
- L1: rule row "every loop ≥ 3 people" and "sizes add to 7". Numbers: 3, 7.
- L2: two green rows: `7` and `3 + 4`; the ring shows the 7-loop then morphs (step, no tween through invalid) to the
  3+4 example with two halos. Numbers: 7, 3, 4.
- L3: two red struck rows `5 + 2` and `3 + 3 + 1`, each with a tiny red tag on the small loop ("2 = swap", "1 = own gift").
  Numbers: 5, 2, 3, 3, 1.

### sol1-seven, 3 lines
Ring with all gifts home. Right panel builds the product.
- L1: person 1 glows; six faint candidate arrows from 1 fan out to 2–7, counter `6` under it. Numbers: 1, 6.
- L2: the arrow 1→3 is chosen; from 3 candidates fan out to the 5 left (`5`, picks 6), from 6 (`4`, picks 2), from 2 (`3`,
  picks 5), from 5 (`2`, picks 7), from 7 (`1`, picks 4); the last gift, from 4, must go back to 1: show it auto-closing
  in grey "forced". Row grows `6 × 5 × 4 × 3 × 2 × 1`.
  Numbers: 5, 4, 3, 2, 1.
- L3: `6 × 5 × 4 × 3 × 2 × 1 = 720` (row, 720 green-ish neutral, not success green). Numbers: 6, 5, 4, 3, 2, 1, 720.

### sol1-split, 4 lines
Ring shows trio {1,4,6} highlighted (light green halo) and the rest {2,3,5,7} (light violet).
- L1: `\binom{7}{3} = 35` row, with a tiny tag "choose the trio". Numbers: 3, 4, 7, 3, 35.
- L2: inside the trio, from 1 two candidate arrows (to 4 or to 6) → pick 1→4, then 4→6, 6→1 "forced"; ghost of the other
  direction beside it; counter `2`. Numbers: 2.
- L3: the four {2,3,5,7}: `3 × 2 × 1 = 6` with the 4-loop drawing 2→5→3→7→2. Numbers: 4, 3, 2, 1, 6.
- L4: `35 × 2 × 6 = 420`. Numbers: 35, 2, 6, 420.

### sol1-total, 2 lines (hold 1.2)
- L1: `720 + 420 =` with an empty answer box, the two case cards side by side above. Numbers: 720, 420.
- L2: box fills `1140` (success green), chip B ✓ green; strong motion beat. Chime at line end. Numbers: 1140.

### sol2 (chapter "Solution 2: grow the party"), 9 lines
New visual: a "party ladder" table (x 980–1860): rows "people: 3, 4, 5, 6, 7" with an empty "good ways" column. Left: a small
ring that gains one avatar per row (3, 4, … 7 people), same colours.
- L1: ladder appears, column empty. No numbers (row labels 3–7 appear with L2–L7 as they are said, not all at once).
- L2: row 3 → `2` (ring of 3 shows clockwise and counter‑clockwise loops side by side); row 4 → `6`. Numbers: 3, 2, 4, 6.
- L3: rule card part 1 "slip in": newcomer (new avatar) slides into an existing loop, right after a glowing person; tag
  "after any of n − 1 people". No numbers.
- L4: rule card part 2 "new loop of 3": newcomer + 2 others (an ordered pair, arrows newcomer→a→b→newcomer) split off;
  the rest keeps a good loop. Then the full rule card (see Global rules). No numbers.
- L5: row 5: `4 × 6 + 12 × 0 = 24` (two rows if long: `4 × 6 + 12 × 0` then `= 24`); a tag on row 2 "2 people: 0".
  Numbers: 5, 4, 6, 12, 2, 0, 24.
- L6: row 6: `5 × 24 + 20 × 2 = 160`. Numbers: 6, 5, 24, 20, 2, 160.
- L7: row 7: `6 × 160 + 30 × 6`, then a separate row `960 + 180 =` with an empty box. Numbers: 7, 6, 160, 30, 6, 960, 180.
- L8: box fills `1140` (green) and the ladder cell for 7 fills too. Chime. Numbers: 1140.
- L9: small side note "best for big parties". No numbers.

### traps (chapter "Common traps"), 6 lines
Choice chips row at top; each trap chip turns red as its line starts; a red card below.
- L1: chip D `1854`: ring shows the Trap D picture (2⇄5 swap + 5-loop) with a green "no own gift ✓". Numbers: 1854.
- L2: the 2⇄5 swap flashes red "swap!" and the card reads "rule 2 forgotten". Numbers: 2 (the "2" in "rule 2" matches
  "second rule"; OK).
- L3: chip A `1050`: card "4 people: 3 ways ✗ (really 6)". Numbers: 1050, 4, 3, 6.
- L4: `30 × 3 = 90` then a separate row `960 + 90 = 1050`. Numbers: 30, 3, 90, 960, 1050.
- L5: chip E `2040`: `960 + 6 × 180 = 2040` with "× 6 twice" tag in red. Numbers: 2040, 6, 960, 180.
- L6: chip C `1190`: card "50 too many · no step gives it", a small `1190 − 1140 = 50` row. Numbers: 1190, 50 (1140 is
  known by now and may show).

### variant (chapter "Your turn: eight people"), 2 lines
New ring of **8** avatars (same style, numbered 1–8 clockwise, gifts home), no arrows drawn.
- L1: ring appears with tag "every loop ≥ 4 people". Numbers: 8, 4.
- L2: card "How many ways?". No numbers.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the variant ring + card visible, no choices.

### variant-answer (chapter "Eight people: the answer"), 6 lines (hold 0.8)
Right panel list as in sol1-sizes.
- L1: green rows `8` and `4 + 4`, red struck `5 + 3` (tag "3 too small"). Numbers: 4, 8, 4, 4, 5, 3.
- L2: `7 × 6 × 5 × 4 × 3 × 2 × 1 = 5040` (ring shows one 8-loop drawing). Numbers: 8, 7, 6, 5, 1, 5040 (4, 3, 2 shown inside
  the product: OK, part of "all the way down").
- L3: `\binom{8}{4} = 70`, then two 4+4 pictures that are the same split with the halves swapped, linked by "= same split";
  then `70 ÷ 2 = 35`. Numbers: 4, 8, 4, 70, 35.
- L4: `35 × 6 × 6 = 1260`. Numbers: 4, 6, 35, 6, 6, 1260.
- L5: `5040 + 1260 =` with an empty box. Numbers: 5040, 1260.
- L6: box fills `6300` (green). Chime at line end. Numbers: 6300.

### recap (chapter "Recap"), 2 lines (hold 0.8)
- L1: three icons in a row: "arrows: owner → receiver" (gift + arrow), "they form loops" (halo), "count by loop sizes"
  (no number tags: shown == said). No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy swapping!" />`. Sign-off line text: "At your next gift swap, trace who
  gives to whom and find the loops. Happy swapping!"

## Packaging
Title + thumb-hook pairs:
1. "Gift Swap for 7: Nobody Trades Back | AMC 10 Counting" + "Who Gets Whose?"  ← **picked**
2. "7 People Swap Gifts With 2 Strict Rules | AMC 10 Counting" + "No Trading Back!"
3. "The Gift Swap Where Nobody Keeps Their Own | AMC 10 Counting" (61 chars, too long) + "Pass It On?"
4. "7 Gifts, No Swaps, No Keeping Your Own | AMC 10 Counting" + "Loops Only?" (leaks the method)
5. "Seven Gifts Handed Out Again: How Many Ways? | AMC 10 Counting" (63, too long) + "Honor's Gift Swap"
Pick 1 beat 2: "gift swap" is what a parent types, the hook reads alone in ~35 chars, and "trades back" is the twist; 2 is vaguer.

Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`): chip "AMC 10 Practice"; hook "Who Gets Whose?" (96 px); figure = the gift
ring of 7 avatars, big, with three gift boxes mid‑flight along arrows of a partial loop, plus one 2⇄5 swap pair crossed in
red ✗. No answer, no choices, no captions.
