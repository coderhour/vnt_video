# Build brief: 2026-11-12-three-set-inclusion-exclusion

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`; sibling (two-set, AMC 8, same sticker proof):
`2026-11-12-inclusion-exclusion` (reuse its sticker-ring look and code where it fits, but never its examples). No `question_id`:
`meta.json` has `"contest": "AMC 10"`, `"formula": "amc10-pie3"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (68 lines, ~950 words, ≈ 8.5–9 min) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene. Every working row's RESULT appears on the word where it is spoken, not at the row start.

## Colours (one per quantity, whole video, figure AND KaTeX)
- set **A** (Art; multiples of 2; multiples of 6; soccer) = blue `C.blue` #3c83f6 (circle stroke 5 px, 10 % tint fill).
- set **B** (Band; multiples of 3; of 10; basketball) = amber `C.amber` #f59f0a.
- set **C** (Chess; multiples of 5; of 15; tennis) = pink #ec4899 (new token, add it locally; NOT red).
- **pairs** (pair terms, the three lens regions, "exactly two", the 15/9/6 and pair 33s) = violet `C.violet` #7b61ff.
- **all three** (the middle region, the triple term, the 3 / 33 / 7 middles, the add-back) = primary green `C.primary` #0cc281.
- **at least one** (the union, 66, 266) = ink #333 outline glow around all three circles (never a fill).
- Kid dots at rest: neutral #cbd5e1 fill, 2 px slate outline. Traps red `C.red` #ef4343, correct answers success green `C.green`.
- KaTeX formula card, three rows, each with a grey word label on its right (≥ 48 px):
  1. `|A \cup B \cup C| = {\color{#3c83f6}|A|} + {\color{#f59f0a}|B|} + {\color{#ec4899}|C|}` — label "singles"
  2. `{\color{#7b61ff} - |A \cap B| - |A \cap C| - |B \cap C|}` — label "pairs"
  3. `{\color{#0cc281} + |A \cap B \cap C|}` — label "all three"
  ≥ 72 px; rows 2–3 right-aligned under the `=` sign's right side. Two-set recap row (says L1 only, 56 px, grey):
  `|A \cup B| = |A| + |B| - |A \cap B|`.

## Figure V: the three-club dot Venn (intro, says, formula, proof, traps L1–L2, summary, Thumb, short) — THE key visual
Maths coords in units, y up, **75 px per unit**, origin at screen **(520, 480)**. All checked in verify.py (each dot with its outer
sticker ring sits ≥ 0.45 u inside its own region and ≥ 0.45 u outside the other circles; dots ≥ 0.8 u apart).
- circles r = 3.0: **A Art** centre (−1.5, 0.9); **B Band** centre (1.5, 0.9); **C Chess** centre (0, −1.7).
  Labels (≥ 56 px, set colour): "Art" at (−4.3, 3.6), "Band" at (4.3, 3.6), "Chess" at (3.0, −4.3).
- 17 kid dots, radius 0.18 u:
  - Art only (4): (−3.6, 1.2), (−2.6, 1.2), (−3.2, 2.2), (−2.2, 2.4)
  - Band only (3): (3.6, 1.2), (2.6, 1.2), (3.2, 2.2)
  - Chess only (3): (−0.6, −3.4), (0.6, −3.4), (0, −4.2)
  - Art & Band only (2): (0, 1.78), (0, 2.78)
  - Art & Chess only (2): (−1.52, −0.84), (−2.38, −1.34)
  - Band & Chess only (2): (1.52, −0.84), (2.38, −1.34)
  - middle, all three (1): (0, 0.03)
- **Stickers** = coloured RINGS around a dot (as in the sibling video), 3 px stroke, radii 0.25 / 0.30 / 0.35 u from inside out,
  in club order Art (blue) → Band (amber) → Chess (pink). So an Art&Chess dot = blue inner + pink second ring; the middle dot = 3 rings.
  A peeled ring lifts 0.4 u, fades (~20 frames). The add-back ring (proof L8) is green at r 0.25.
- Region labels (when needed) sit at: middle (0, −0.55) — below the dot; AB-only (0.75, 2.3); AC-only (−1.25, −1.75);
  BC-only (1.25, −1.75); A-only (−3.0, 0.3); B-only (3.0, 0.3); C-only (1.3, −3.9). Without dots (examples) region numbers
  go at the dot-cluster centres instead: middle (0, 0.03), AB (0, 2.2), AC (−1.95, −1.1), BC (1.95, −1.1),
  A (−2.9, 1.7), B (2.9, 1.7), C (0, −3.7).
Figure spans screen x ≈ 220–820, y ≈ 190–830. Right panel for rows/cards: x 900–1880 (all KaTeX rows end before 1880). Stage above y ≈ 860.

- **intro** L1 (frame 0: Figure V with all 17 dots and the three circles, no rings yet; title chip "3-Set Inclusion–Exclusion"
  ≥ 72 px top-right): on "Add up three clubs" the circles pulse Art → Band → Chess and each dot gets its rings (club order, fast,
  ~3 frames apart); on "take away the overlaps" the three lenses flash violet and one ring lifts off each of the 6 pair-only dots
  and THREE rings lift off the middle dot (one per lens flash); on "vanished" the middle dot turns into a dashed ghost with a red
  "?!" tag. L2 the ghost pulses; nothing else new. Do NOT show any number in the intro.
- **says** L1 rings fade, dot back to normal; the two-set recap row appears top-right, then a third circle outline "+ one more" chip.
  L2 circles + labels Art / Band / Chess pulse in turn; chip `1 dot = 1 kid`. L3 the seven regions flash one at a time
  (A only, B only, C only, AB, AC, BC, middle) with a counter `1 … 7` (counter numbers are not spoken except "seven": show only the
  final `7 regions` chip); the middle region glows green, label "all three".
- **formula** (figure scales to 0.8 about its centre and moves left so the card fits at x 880–1880):
  L1 the formula card built row by row on "Add the three clubs" / "Subtract the three pairs" / "add back all three".
  L2 pill `pair = in both clubs` (violet); the Art∩Band lens outline (both its parts: AB-only + middle) glows violet, the middle dot pulses inside it.
  L3 pill `counts: at least one`; ink union glow around all three circles; a slate dashed slot outside labelled `no club` (empty).
  L4 circle labels get counts `Art 9`, `Band 8`, `Chess 8` (each circle's dots flash as its number appears); row `9 + 8 + 8 = 25`.
  L5 each lens flashes in turn with `3`; rows `3 + 3 + 3 = 9`, `25 - 9 = 16`. L6 row `16 + 1 = 17` (green 1); then the
  17 dots tick a counter `1 … 17` fast (~1 s), counter ends `17 kids` ✓. Do NOT show 17 before L6.

## Proof (scene `proof`) — build it exactly
Figure V full size, left; right panel = the **sticker table** (≥ 56 px, cells 170 × 90 px), header row `+ singles | − pairs | + all three`,
row labels `in 1 club`, `in 2 clubs`, `in 3 clubs`. Cells fill only when spoken.
- L1 pill "1 sticker per club". L2 rings pop on the 10 single-region dots (club colour, ~4 frames apart); cell (1 club, + singles) = `1`.
- L3 rings pop on the 6 pair-only dots (2 each: inner then outer), cell (2 clubs, + singles) = `2`; then the middle dot gets 3 rings
  one at a time, cell (3 clubs, + singles) = `3`. The middle dot zooms 1.3× while it gets them, then back.
- L4 pill "− 1 sticker per pair"; the three lenses outline violet in turn.
- L5 the OUTER ring lifts off each of the 6 pair-only dots (one lens at a time, ~20 frames each); cell (2 clubs, − pairs) `2 − 1 = 1`
  with the `1` on "one sticker"; single dots unchanged, cell (1 club, − pairs) `1`. Green check on "Fixed!".
- L6 the middle dot zooms 1.4×. On "Art and Band" the AB lens flashes violet and the middle dot's outer (pink) ring lifts;
  "Art and Chess" → AC lens, amber ring lifts; "Band and Chess" → BC lens, blue ring lifts. (Pure ring removal; the dot never moves.)
- L7 cell (3 clubs, − pairs) red `3 − 3 = 0`; the middle dot becomes the dashed ghost (as in the intro), red tag "0 stickers".
- L8 green ring pops on the middle dot (dot solid again); cell (3 clubs, + all three) `0 + 1 = 1` (green); the other two rows'
  last cells `1`; the whole last column glows green: `1, 1, 1`. Chip `every kid: 1 sticker`.
- L9 tie-back card, centred, strong motion beat + soft chime at line end: "Each step fixes the count from the step before."
  Hold 1.5 s.

## Figure E1: two, three or five (ex1, ex1-solve, short `use`)
Figure V circles WITHOUT dots (same coords), circle labels `÷2` (blue), `÷3` (amber), `÷5` (pink); header card "1 to 90".
- ex1 L1 question card top-right (≥ 48 px); circles draw. No numbers yet.
- ex1-solve L1 chip `at least one → 3-set formula`; ink union glow. L2 rows `90 \div 2 = 45`, `90 \div 3 = 30`, `90 \div 5 = 18`
  (each result on its word), circle labels → `÷2: 45` etc.
- L3 AB lens violet, label `÷6`, row `90 \div 6 = 15`. L4 AC lens `÷10`, row `90 \div 10 = 9`; BC lens `÷15`, row `90 \div 15 = 6`.
- L5 middle green `÷30`, chips `30, 60, 90` pop in turn, label `3`.
- L6 rows `45 + 30 + 18 = 93`, `15 + 9 + 6 = 30` (violet). L7 rows `93 - 30 = 63`, `63 + 3 = 66` — answer chip `66` green,
  chime at END of line. Do NOT show 66 or 63 before L7. Region-only numbers (24, 12, 6, 12, 6, 3, 3) are NOT used in the long video.

## Figure E2: exactly one of 6, 10, 15 (ex2, try2, ex2-solve)
Figure V circles without dots, labels `÷6` (blue), `÷10` (amber), `÷15` (pink); header "1 to 1000".
- ex2 L1 header + circles. L2 question card; the three OUTER regions (A only, B only, C only) hatch lightly with chip `exactly one`.
  L3–L4 choice chips 200, 233, 266, 299, 332 (A–E) appear as said. try2: pause card, question + circles stay visible.
- ex2-solve L1 the outer regions glow in turn (`6 alone`, `10 alone`, `15 alone`); arrow "fill from the middle out".
- L2 middle green, mini rows `30 \div 6 = 5`, `30 \div 10 = 3`, `30 \div 15 = 2` (grey, small, ≥ 48 px) → chip `smallest: 30`.
- L3 row `1000 \div 30 = 33 \text{ r } 10`; middle label `33` on "thirty-three".
- L4 AB lens (both parts) violet, row `\text{lcm}(6, 10) = 30` → label `6 & 10: 33`. L5 AC and BC lenses likewise
  (`\text{lcm}(6,15) = 30`, `\text{lcm}(10,15) = 30`); the three pair-only parts get `0` and a grey "empty" tag.
- L6 rows `1000 \div 6 = 166 \text{ r } 4`, `166 - 33 = 133` → A-only label `133`. L7 `100 - 33 = 67` → B-only `67`.
  L8 `66 - 33 = 33` → C-only `33` (show `1000 \div 15 = 66 \text{ r } 10` as a small grey note on this line).
- L9 row `133 + 67 + 33 = 233` — answer reveal, chip 233 green, chime at END of line. Do NOT show 233 earlier (only as a choice chip).
- L10 chip 332 grey + tag `166 + 100 + 66`; chip 266 grey + tag `332 - 99 + 33` "at least one" (ink union glow; 99 = `33 \times 3`
  shown in the tag). L11 chip 299 grey + tag `332 - 33`; chip 200 grey + red tag `332 - 99 - 33` with the `- 33` circled.

## Figure E3: the sports (ex3, try3, ex3-solve)
Figure V circles without dots, labels `Soccer 30` (blue), `Basketball 25` (amber), `Tennis 20` (pink); header `50 students`.
Every region shows `?`. Right panel: an **extra-stickers table** like the proof's: rows `1 sport`, `2 sports`, `3 sports`,
columns `stickers` | `extra`.
- ex3 L1 header + circles; slate box around them with tag "nobody outside". L2 circle labels as said; a violet bracket over the
  three pair-only regions `exactly two: 11`. L3 middle `?` pulses green. L4 choice chips 3, 7, 11, 14, 25.
- ex3-solve L1 pill "count stickers". L2 row `30 + 25 + 20 = 75` stickers. L3 row `75 - 50 = 25` extra (each student's first sticker).
- L4 table row `2 sports | 2 | 1`; row `11 \times 1 = 11` extras. L5 table row `3 sports | 3 | 2` (the `2` big, red-ringed on "TWO");
  row `25 - 11 = 14` (`14` on "fourteen"). Table row `1 sport | 1 | 0` fills on L3.
- L6 rows `14 \div 2 = 7`; middle `?` → `7` — answer reveal, strong motion beat (middle region pops, chip 7), chime at END of line.
  Do NOT show 7 earlier (only as a choice chip).
- L7 rows `7 + 11 = 18`, `50 - 18 = 32`; bracket over the single regions `one sport: 32`.
- L8 rows `32 \times 1 + 11 \times 2 + 7 \times 3`, `= 32 + 22 + 21 = 75` ✓.
- L9 chip 14 grey + tag `25 - 11` "1 extra each?"; chip 25 grey + tag `75 - 50` "stickers". L10 chip 11 grey + tag "exactly two";
  chip 3 grey + red tag `25 - 2 \times 11`.

## Traps, tip, summary
- **traps** L1 Figure V with dots back (no rings); the AB lens (both parts) glows violet with label `Art & Band: 3`; a red `3?`
  in the AB-only region. L2 the middle dot pulses green, label `1`; row `3 - 1 = 2` (2 on "two"); AB-only label → `2` ✓, red `3?` struck.
- L3 a number line 0…120 (ticks every 6 blue above, every 10 amber below; scale 12 px per unit, at y ≈ 420, x 260–1700); a red
  struck chip `6 × 10 = 60`; on "thirty already works" the shared ticks 30, 60, 90, 120 turn violet and 30 pops.
- L4 row `\text{lcm}(6, 10) = 30`, `1000 \div 30 = 33` ✓. L5 red row `1000 \div 60 = 16` ✗.
- L6 (pro tip, no figure numbers) pill "Pro tip"; row `+\,\text{singles} - \text{pairs} + \text{triples} - \text{all four}`
  with the four sign chips popping on their words.
- **summary** (the screenshot frame): card with Figure V small (circles + middle glowing green, no dots) + the formula card (3 rows)
  + chip "counts: at least one" + memory hook "fill the middle first". L2 three mini reminders appear as said:
  "2, 3 or 5: 93 − 30 + 3", "Exactly one: middle out", "Sports: count stickers". Last line =
  `<SignOff start={at(scene, 2, 0.6)} text="See you next time!" />` (`at` is 0-based: line 3).

## Answer-leak rules
No 17 before formula L6; no 66/63 before ex1-solve L7; no 233 before ex2-solve L9 (no 133/67 before their lines either);
no 7 before ex3-solve L6, and the try2/try3 pause cards show ONLY the question, circles and choices (no region numbers, no table).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Who` / `Vanished?` (96 px; check the 560 px column), figure: Figure V big
(three circles, 17 dots, the 6 pair dots with two rings, the middle dot as the dashed ghost with a red "?"). The formula's three
row labels `+ singles − pairs + all three` may appear small under the figure. Never an example's answer (no 17, 66, 233, 7).

## Meta (videos/2026-11-12-three-set-inclusion-exclusion/meta.json)
Already written; the builder adds the chapter list from `tts.py` into the description (replace `<chapters from tts.py>`).
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-three-set-inclusion-exclusion <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
- **hook** (~3 s) L1 e.g. "AMC ten formula! Add three clubs, subtract the overlaps. Where did the middle kid go?" Frame 0 = Figure V
  re-laid out big (≈ 115 px per unit, circles + 17 dots, centred, y ≈ 950), the formula as three short rows
  `+ singles  − pairs  + all three` above (≥ 80 px) at y ≈ 380. No fade-in.
- **proof** (15–18 s) reuses the proof: rings pop on (1 / 2 / 3 by region, `SFX.click` on every 2nd), pair dots lose one ring each,
  the middle dot zooms 1.4 and loses three rings on three lens flashes → ghost "0", then the green ring pops back → "1".
  A compact table `1 → 1 → 1`, `2 → 1 → 1`, `3 → 0 → 1` builds alongside. Something changes every 2–3 s.
- **use** (~8 s) = Example 1 (Figure E1, "1 to 90"): rows `45 + 30 + 18 = 93`, `15 + 9 + 6 = 30`, `93 - 30 + 3 = 66`;
  answer chip `66` pops on the word "sixty-six" (riser 31 frames before, chime at line end).
- **reveal** (~5 s) "Save this for the AMC 10! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's figure (Venn + dots + rows, same place) for a clean loop.
Every number in the short comes from the long video (1, 2, 3, 0, 45, 30, 18, 93, 15, 9, 6, 3, 66), checked in verify.py.
No Example 2/3 answer.

## Shown but not spoken (deliberate, for the reviewer)
The `|A ∪ B ∪ C|` symbols on the formula card (spoken as words); `r 10`, `r 4` remainders; the small `30 ÷ 6 = 5` etc. rows
(ex2-solve L2); the `1000 ÷ 15 = 66 r 10` note (ex2-solve L8); `99 = 33 × 3` in the 266 tag; the `32 + 22 + 21` row (L8 says
"times one, two, three" and "seventy-five"); the number-line ticks in traps L3; the `0` "empty" pair-only labels (spoken "empty").
