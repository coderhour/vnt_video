# Build brief: 2026-11-12-inclusion-exclusion

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-inclusion-exclusion"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (82 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene. This is the TWO-set formula; three sets get one spoken line only (tips L3), no figure.

## Colours (one per quantity, whole video, figure AND KaTeX)
- set **A** (dog owners; evens; soccer; "no 2" codes; multiples of 4) = blue `C.blue` #3c83f6 (circle stroke 5 px, 12 % tint fill).
- set **B** (cat owners; multiples of 5; basketball; "no 7" codes; multiples of 6) = amber `C.amber` #f59f0a.
- **both** (the overlap lens, z, multiples of 10 / 12, the 256 codes) = violet `C.violet` #7b61ff (lens tint 30 %).
- **A or B** (the union, "at least one", the 30 / 18 / 36 / 994 totals) = primary green `C.primary` #0cc281 (outer glow
  outline around both circles, never a fill that hides the lens).
- **neither** / everyone box = slate #64748b outline, label in slate. EXCEPTION in Example 3: the neither region there is the
  GOOD codes and gets a success-green tint at ex3-solve L11 (say so with the pill "neither = good").
- Kid dots at rest: neutral #cbd5e1 fill, 2 px slate outline. Traps red `C.error` #ef4343, correct answers success green.
- KaTeX formula (words, AMC 8 kids): `{\color{#0cc281}A \text{ or } B} = {\color{#3c83f6}A} + {\color{#f59f0a}B} - {\color{#7b61ff}\text{both}}`.
  Small subtitle under it (≥ 48 px, grey, formula L1 only and the summary card): `|A \cup B| = |A| + |B| - |A \cap B|`.
  Everyone row: `\text{everyone} = {\color{#0cc281}A \text{ or } B} + \text{neither}`.

## Figure V: the dot Venn (intro, says, formula, proof1, proof2, traps, tips, summary, Thumb, short) — THE key visual
Maths coords in units, y up, 80 px per unit, origin at screen (700, 470). Checked in verify.py (every dot sits in its region
with its outer sticker ring ≥ 0.1 unit inside its region):
- dog circle A: centre (−2.2, 0), r 3.6, blue, label "Dog" (≥ 56 px) above-left at (−4.6, 3.9).
- cat circle B: centre (2.2, 0), r 3.2, amber, label "Cat" above-right at (4.4, 3.6).
- lens (overlap) spans x −1.0 … 1.4.
- 30 kid dots, radius 0.20 u (16 px), rows y ∈ {−1.6, −0.8, 0, 0.8, 1.6}:
  dog only: columns x = −4.4, −3.2, −2.0 (15 dots); both: column x = 0.2 (5 dots); cat only: columns x = 3.0, 4.2 (10 dots).
- Stickers (proof1) = coloured RINGS around a dot (legible at phone size; a small disc would be a speck): the first ring a dot
  gets sits at r 0.27 u, a second ring at r 0.34 u, both 4 px stroke (outer edge 0.365 u, so rings in one column never touch;
  checked in verify.py). Dog dots get a blue inner ring; cat-only dots an amber inner ring; lens dots blue inner + amber outer.
- Everyone box (formula L4–L5, summary): rectangle x −6.4 … 6.0, y −4.2 … 4.4, slate, label "everyone" top-left inside.
Right panel for rows: x ≥ 1260 px (all KaTeX rows must end before x ≈ 1880). Stage above y ≈ 860.

- **intro** L1 (frame 0: the 30 dots on screen in a plain 6 × 5 block, centred on the stage, NO circles, header `class: 30 kids`):
  on "dog" 20 dots get blue rings one by one fast (the 15 dog-only + 5 both, left-to-right), counter `dog 20`; on "cat" 15 dots
  get amber rings (5 both + 10 cat only), counter `cat 15`. Rings only; the dots do not move yet. L2 row `20 + 15 = 35`
  with a red `35 > 30 ?!` chip; the 5 dots that wear BOTH rings pulse (no "5" label yet). Title card "Inclusion–Exclusion"
  (≥ 96 px) top left on "I'm Vantee". Do NOT show 5 as a number before formula L3.
- **says** L1 the 5 double-ringed dots glow violet with a small `×2` tag each (they wear both rings). L2 the dots glide (pure translation, ~30
  frames) into their Figure V places; the two circles draw around them (dog, then cat). Chip `Venn diagram`.
  L3 dog circle pulses blue, then cat circle pulses amber. L4 lens tints violet, label `both`; then the green union outline
  glows around both circles, label `dog OR cat`. The intro rings fade out during L2's glide (they come back as stickers in proof1).
- **formula** L1 the big formula card (≥ 96 px words, coloured), built term by term: `A or B` = `A` + `B` − `both`; subtitle row.
  L2 pills: `or = at least one (both count too)` (green) and `both = in A AND in B` (violet).
  L3 rows `20 + 15 = 35`, `35 - 30 = 5`; the lens gets label `5` (violet). L4 the everyone box draws around the circles,
  a dashed empty slot outside the circles labelled `neither`. L5 row `\text{everyone} = A \text{ or } B + \text{neither}`,
  slot shows `neither = 0`.
- **proof1** (stickers = rings, see above; each ring pops onto its dot in order, ~4 frames apart, so 20 rings ≈ 80 frames):
  L1 pill "1 sticker per pet". L2 blue stickers onto the 15 dog-only dots then the 5 lens dots; counter `blue 20`.
  L3 amber stickers onto the 5 lens dots then the 10 cat-only dots; counter `amber 15`. L4 rows `20 + 15 = 35 \text{ stickers}`,
  `30 \text{ kids}`; "?" over the lens. L5 the lens column zooms 1.3× (scale about its centre) and glows violet: each dot clearly wears a blue AND an
  amber ring; label `2 each`. L6 the outer amber ring lifts off each lens dot, one at a time (~20 frames each), drifts up
  and fades into a `−5` chip; row `35 - 5 = 30`, every dot now wears exactly one ring. L7 row
  `A + B` with a violet brace "overlap counted twice" → `A + B - \text{both}`. Hold 0.5 s.
- **proof2** (algebra on the right panel, the dot Venn stays left, stickers gone):
  L1 the three regions get letter labels: `x` (blue, dog-only region, at (−3.2, −2.6)), `z` (violet, in the lens below the dots,
  at (0.2, −2.4)), `y` (amber, cat-only, at (3.6, −2.4)). No numbers in proof2.
  L2 rows `A = x + z` (dog circle outline pulses), `B = y + z` (cat circle pulses).
  L3 row `A + B = x + y + 2z` (the two z's highlighted violet), then row `A \text{ or } B = x + y + z` (green; "one z").
  L4 row `A \text{ or } B = (A + B) - z`, then z morphs into `both`: `A \text{ or } B = A + B - \text{both}`.
  L5 tie-back card, centred, strong motion beat + soft chime at line end: "The overlap gets counted twice, so we take it away once."
  Hold 1.5 s.

## Figure G: 1 to 30 in rows of ten (ex1, ex1-solve, short `use`)
Cells 100 × 100 px, 3 rows × 10 columns, top-left at screen (160, 330): row 1 = 1–10, row 2 = 11–20, row 3 = 21–30; number
in each cell ≥ 48 px. Rows for the maths on the right (x ≥ 1240) or under the grid (y 690–840, must not collide with captions).
- ex1 L1 the grid fills in; question card above it. No shading yet.
- ex1-solve L1 chips `A = evens` (blue) and `B = multiples of 5` (amber). L2 columns 2, 4, 6, 8, 10 tint blue one by one;
  row `5 \times 3 = 15` and label `A = 15`. L3 columns 5 and 10 get an amber tint (column 10 now carries blue AND amber:
  draw it as diagonal blue/amber stripes, NOT a third colour yet); row `2 \times 3 = 6`, label `B = 6`.
  L4 column 10 turns violet, its cells 10, 20, 30 pulse in turn; label `both = 3`. L5 rows `15 + 6 = 21`, `21 - 3 = 18`
  — answer chip `18` green, chime at END of line. L6 the six shaded columns (2, 4, 5, 6, 8, 10) get green outlines, counter
  ticks 3, 6, 9, 12, 15, 18; row `6 \times 3 = 18` ✓. Do NOT show 18 before L5 or 21 before L5.

## Figure E2: the class of 40 (ex2, try2, ex2-solve)
Smaller Venn (no dots) on the left: everyone box 760 × 520 px at (120, 220); soccer circle (blue) and basketball circle
(amber) overlapping; a neither corner bottom-right inside the box (slate). Region numbers appear only when named.
- ex2 L1 card `40 students`, label `soccer 60%` on the blue circle. L2 `basketball 45%` on amber, `neither 10%` in the corner.
  L3 "?" in the lens. L4 choice chips 2, 4, 6, 12, 36 (A–E). NOTE: these choices are deliberately NOT the bank's
  (2, 4, 6, 8, 14); every wrong one has a story. Don't change them back.
- ex2-solve L1 row `60\% \times 40 = 24`, soccer label → `24`. L2 rows `45\% \times 40 = 18`, `10\% \times 40 = 4`; labels → 18, 4.
  L3 the 4 in the corner pulses slate, pill "outside the circles". L4 row `40 - 4 = 36`, green union outline, label
  `A or B = 36`. L5 rows `36 = 24 + 18 - \text{both}`, `24 + 18 = 42`. L6 row `42 - 36 = 6`, the lens "?" → `6`, chip 6 green,
  chime at END of line. Do NOT show 6 in the lens or as a result before L6 (it is only a choice chip until then).
  L7 rows `60 + 45 - 90 = 15\%`, `15\% \times 40 = 6` ✓ (the 90 = `100 - 10`, show it as a small grey note).
  L8 chip 2 grey + tag `42 − 40`; chip 4 grey + tag "neither". L9 chip 12 grey + tag `42 − 30`; chip 36 grey + tag "A or B".

## Figure E3: the codes (ex3, try3, ex3-solve)
Top: four digit slots (120 × 140 px boxes) showing the sample `0 5 2 7` (ex3 L1). Under them a digit strip 0 1 2 … 9
(10 cells, 80 px). The allowed range is a highlight bar over the strip; its length is the choice count.
Bottom-right from L5: a box-and-two-circles diagram (like Figure E2): box label `digits 2–7: 1296`, blue circle `no 2`,
amber circle `no 7`, violet lens `no 2, no 7`, region outside the circles inside the box = good codes.
- ex3 L1 slots + sample. L2 question card; chips `smallest = 2`, `largest = 7`. L3–L4 choice chips 46, 256, 302, 671, 1040 (A–E).
- ex3-solve L1 the strip highlights 2…9 then a "must use a 2" tag on the 2 cell. L2 the bar shrinks to 2…7 and "must use a 7"
  tag on the 7. L3 bar 2–7 labelled `6 choices`, each slot shows `6`. L4 rows `6^4 = 36 \times 36 = 1296` (green box label appears).
  L5 the box + circles diagram appears; pill "no 2 OR no 7 = bad". L6 bar 3–7 (blue) `5 choices`; row `5^4 = 25 \times 25 = 625`,
  blue circle label `625`. L7 bar 2–6 (amber) `5 choices`; amber circle label `625`. L8 bar 3–6 (violet) `4 choices`;
  row `4^4 = 16 \times 16 = 256`, lens label `256`. L9 row `625 + 625 = 1250`. L10 row `1250 - 256 = 994`, union outline,
  label `bad = 994`. L11 the outside-the-circles region tints success green, pill `neither = good`.
  L12 row `1296 - 994 = 302` — answer reveal, strong motion beat (the green region pops, chip 302), chime at END of line.
  Do NOT show 302 or 994 before L12 / L10 (only as choice chips for 302).
  L13 chip 46 grey + red row `1296 - 625 - 625 = 46`, the lens flashes red `−2×`. L14 chip 671 grey + `1296 - 625`.
  L15 chip 1040 grey + `1296 - 256`. L16 chip 256 grey; the lens pulses violet with tag "bad codes".

## Traps, tips, summary
- **traps** L1 Figure V again (no dots, region numbers blank). L2 red: write `20` in dog-only, `5` in lens, `15` in
  cat-only, row `20 + 5 + 15 = 40` ✗. L3 the 20 label slides to cover the WHOLE dog circle (brace), the lens `5` pulses;
  pill "fill the middle first". L4 rows `20 - 5 = 15`, `15 - 5 = 10`, `15 + 5 + 10 = 30` ✓ with the region labels corrected.
  L5 a 1–60 number strip (6 rows of 10, cells 60 px, top-left (160, 260)). L6 multiples of 4 ring blue (15), of 6 ring amber
  (10); labels `15`, `10`; red struck chip `24?`. L7 the 12, 24, 36, 48, 60 cells turn violet, row `\text{lcm}(4, 6) = 12`,
  label `both = 5`. L8 rows `15 + 10 - 5 = 20` ✓ and red `15 + 10 - 2 = 23` ✗ (2 = the multiples of 24: 24, 48).
  L9 Figure V numbers back (15, 5, 10); red row `20 + 15 - 5 - 5 = 25` ✗. L10 the lens dots fade out (they're dropped),
  tag "the 5 with both are missing".
- **tips** L1 the lens is greyed; dog-only and cat-only regions glow; row `\text{exactly one} = A + B - 2 \times \text{both}`,
  `20 + 15 - 10 = 25`. L2 rows `15 + 10 = 25` ✓. L3 a small three-circle outline (no numbers), label
  `+ singles − pairs + middle`. Nothing more on three sets.
- **summary** (the screenshot frame): card with Figure V small (circles + lens, no dots) + the formula big + the everyone row
  + memory hook "the overlap is counted twice". L3 three mini reminders: "Evens or fives: 15 + 6 − 3",
  "Class of 40: find the neither", "Codes: throw out the bad". Last line =
  `<SignOff start={at(scene, 3, 0.6)} text="Count each one once!" />` (`at` is 0-based: line 4).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Counted` / `Twice?` (96 px; check the 560 px column), figure: Figure V big
(both circles, the 30 dots), lens dots glowing violet with a large `×2` badge. The formula `A or B = A + B − both` may
appear small under the figure. Never an example's answer (no 5, 18, 6, 302).

## Meta (videos/2026-11-12-inclusion-exclusion/meta.json)
Already written; the builder adds the chapter list from `tts.py` into the description (replace `<chapters from tts.py>`).
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-inclusion-exclusion <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
- **hook** (~3 s) L1 e.g. "AMC eight formula! Twenty plus fifteen is thirty-five, in a class of thirty?" Frame 0 = Figure V
  re-laid out big (≈ 110 px per unit, circles + 30 dots, centred, y ≈ 900), the formula card `A or B = A + B − both` above
  (96 px) at y ≈ 385, header `20 + 15 = 35?` No fade-in.
- **proof** (15–18 s) reuses proof1: blue stickers pop on (counter 20), amber stickers (counter 15), the 5 lens dots zoom
  1.4 and glow (`×2`), five stickers peel off one per beat (`SFX.click` on each), row `35 − 5 = 30`, then the formula glows.
  Something changes every 2–3 s.
- **use** (~8 s) Figure G: columns tint (blue evens 15, amber fives 6, violet column 10 = 3); rows `15 + 6 − 3 = 18`;
  answer chip `18` pops on the word "eighteen" (riser 31 frames before, chime at line end).
- **reveal** (~5 s) "Save this for the AMC 8! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's figure (Venn + dots + card, same place) for a clean loop.
Every number in the short comes from the long video (20, 15, 35, 30, 5, 15, 6, 3, 18), checked in verify.py. No Example 2/3 answer.

## Shown but not spoken (deliberate, for the reviewer)
`|A ∪ B| = |A| + |B| − |A ∩ B|` subtitle; `36 × 36`, `25 × 25`, `16 × 16` working rows (ex3-solve L4/L6/L8); the `2`
multiples of 24 in traps L8; the grey `100 − 10 = 90` note (ex2-solve L7); the 3, 6, 9 … counter (ex1-solve L6).
