# Build brief: 2026-12-15-fountain-flower-ring

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c4-131` (difficulty 5). Answer **5544** (choice B,
index 1). Variant (ring of 6 beds, 4 kinds, neighbors differ, all 4 used) answer **480**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-12-01-round-table-hats`** (AMC 8, 6-seat round table, 3 hat colors, same ring core). Keep visuals
different: that one used seats/hats, odd-seat cases and a row-minus-glued-seat chain. Here: flower beds as ring wedges around a
fountain, an inclusion-exclusion "take away / add back" ledger, and a "sort by number of kinds" bar of groups. Also same
topic (inclusion-exclusion) as `2026-12-01-twin-cards-apart`.

Bank prompt (verbatim on the question card): "Eight flower beds form a ring around a fountain, so each bed has two neighbors.
Each bed gets one of \(4\) kinds of flowers so that neighboring beds have different kinds and all \(4\) kinds are used. In how
many ways can this be done?"
Choices (in this order): A 5532, B 5544, C 6561, D 6564, E 8748.

Hook pattern: **real-world setup** (assigned), one story line with the assigned name Sabine, then the question card. It makes
no size claim, rules out no choice and names no method.

## Global rules
- **Question card + all five choice chips on screen by ~8 s** (by question L2 at the latest), NOT when L5 reads the choices.
  L5 only highlights each chip as it is said.
- Never show 5544, a ✓ on chip B, or "choice B" before sol1-total L2. The lead-in sol1-total L1 shows only
  `6564 − 1032 + 12 =` with an empty answer box.
- **Never show the running subtotal 5532** anywhere in sol1 (it's unsaid and it's choice A). Never show 5556 in sol2-total.
- Chips C (6561) and D (6564) stay unlit/neutral when 6561 and 6564 come up in sol1-four and sol2. Chips only change state
  at the reveal (B green ✓) and in traps (each trap chip red as it's discussed), except the neutral read-out pulse in
  question L5.
- Never show the variant's answer 480, nor 732 / 66 / 264 for the 6-ring, before variant-answer. variant + try2 cards show
  only the variant question (6-bed ring, 4 kinds, no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line. Every spoken result stays on
  screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Never chain false equations
  (`3^8 + 3 = 6561 + 3 = 6564` is a true chain and fine; never `4 × 258 = 1032 − …`). Use `\dfrac` if any fraction (none
  needed), never `\tfrac`.
- Ring rule on screen exactly: `(k-1)^8 + (k-1)` with a small tag "8 beds (any even ring: n instead of 8)". Spoken
  "k minus one to the eighth, plus k minus one".
- Answer reveals (sol1-total L2, sol2-total L2, variant-answer L4): soft chime at the END of the line.
- Trap cards use error red `#ef4343`; correct answer success `#21c45d`.

## Flower kinds (shared palette; none may read as error red or success green)
- Roses `R`: pink `#ec4899` · Tulips `T`: violet `#7b61ff` · Sunflowers `S`: amber `#f5a524` · Bluebells `B`: blue `#3b82f6`.
- Each bed = a wedge filled with the kind's colour plus a small flower glyph (simple 5-petal circle cluster) so colour is not
  the only cue. A legend chip row (4 swatches + names) sits top-right whenever the ring is coloured.
- Narration names roses, tulips, sunflowers only; bluebells is the 4th kind on screen (legend only).

## Shared figure: the fountain ring
Centre (620, 470). Fountain = circle r 110, pale blue `#dff3ff` with a few ripple arcs. Eight equal annular wedges, inner r 130,
outer r 300, thin white gaps (4 px). Bed 1 at the top (centred at −90°), numbered 1–8 **clockwise**, numbers (48 px, dark
`#333`) just outside the outer edge (r ≈ 340). Uncoloured beds = light grey `#eceff3`. The figure is a symmetric ring with no
lengths or areas, so there is nothing to keep off-scale. Keep the ring on the left half; equations/ledger on the right
(x 1080–1860).

Example colourings (all checked in verify.py; beds 1→8):
- 2-kind rings: `RTRTRTRT` and `TRTRTRTR`.
- valid 4-kind ring: `RTSBRTST`.
- ring skipping bluebells: `RTSRTSRT`.
- trap row (bed 8 = bed 1): `RTSBRTSR`.
Never animate a colouring through an invalid state (equal neighbours) except the trap row, where the clash is the point.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the fountain ring (scale 1, centred at (960, 470)), beds grey, plus four seed packets / swatches below (the 4 kinds,
no names). L1: beds fill one by one with the valid ring `RTSBRTST` (stepping bed to bed, ~0.4 s each); a small name tag
"Sabine" by the fountain. Numbers on screen: 8 (bed numbers 1–8 are labels, fine).

### question, 5 lines
Ring moves left to (620, 470) (scale 0.8), beds stay coloured. The full prompt card (right) AND the 5 choice chips appear on
L1 ("Hi, I'm Vantee.") so both are up by ~8 s.
- L2: highlight "Eight flower beds form a ring around a fountain".
- L3: highlight "one of 4 kinds" and "neighboring beds have different kinds".
- L4: highlight "all 4 kinds are used".
- L5: each chip pulses as it's read: 5532, 5544, 6561, 6564, 8748.

### asked, 2 lines
Ring centre stage-left with the bed numbers bold.
- L1: a short arc between bed 8 and bed 1 glows (violet) with a "touch!" tag; a ≠ sign on 3 sample neighbour pairs including
  8–1. Numbers: 1, 8.
- L2: legend row with 4 checkboxes that tick one by one ("each kind at least once"). Numbers: 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-rule (chapter "Solution 1: take away, add back"), 5 lines
- L1: the "all 4 kinds" checkbox row greys out with a small "set aside" tag. Numbers: 4.
- L2: the ring-rule card appears big (centre right): `(k-1)^8 + (k-1)`, with labels "k = number of kinds", "8 beds". Numbers: 8.
- L3: small tag under it: "any even ring" + a faint row of 8 beds whose ends bend together into the ring (a 1 s morph, no numbers).
  No numbers.
- L4: ring recolours stepping bed by bed to `RTRTRTRT`, then a ghost copy beside it shows `TRTRTRTR`; counter "2 rings".
  Numbers: 2.
- L5: under the rule, `1^8 + 1 = 2` with a green tick. Numbers: 1, 8, 1, 2.

### sol1-four, 2 lines
Ledger column on the right starts (title "Ledger"). Ring shows `RTSBRTST`.
- L1: row `k = 4:\; 3^8 + 3`. Numbers: 4, 3, 8, 3.
- L2: same row continues `= 6561 + 3 = 6564` and the ledger's first line becomes `+\,6564` "rings, neighbours differ".
  Numbers: 6561, 3, 6564. Chips C and D do NOT light.

### sol1-miss, 3 lines
- L1: ring recolours to `RTSRTSRT`; the bluebell swatch in the legend is struck through (grey). Tag "skips bluebells".
  No numbers.
- L2: row `k = 3:\; 2^8 + 2 = 258`. Numbers: 3, 2, 8, 2, 258.
- L3: the four swatches each get struck in turn (one at a time, 4 small ghost rings or 4 strike marks) with a ×4 counter;
  first the row `4 \times 258 = 1032`, then a SEPARATE ledger line 2 `-\,1032` in red (never write `-4 × 258 = 1032`). Numbers: 4, 258, 1032.
  Do NOT show 6564 − 1032 as a result.

### sol1-addback, 4 lines
- L1: ring recolours to `RTRTRTRT`; legend shows sunflowers AND bluebells struck. Tag "misses 2 kinds". Numbers: 2.
- L2: two little copies of this ring slide into two buckets labelled "skips sunflowers" and "skips bluebells", each with a red
  "taken away" stamp → "taken away twice". Then a green "+ back once" arrow. No numbers beyond 2 (implicit "twice": OK, no
  digit shown).
- L3: the 6 pairs of kinds as 6 small swatch pairs (RT, RS, RB, TS, TB, SB) appear one by one, each "×2"; ledger line 3:
  `+\,6 \times 2 = 12`. Numbers: 2, 2, 6, 6, 2, 12.
- L4: a single-kind ring (all roses) flashes with red ≠ marks on every touching pair, then is crossed out: "1 kind: none".
  Numbers: 1, 0 (show "0 rings").

### sol1-total, 2 lines (hold 1.2)
- L1: ledger collapses into one row `6564 - 1032 + 12 =` with an empty answer box. Numbers: 6564, 1032, 12.
- L2: box fills `5544` (green), chip B gets the ✓ and turns green; strong motion beat. Chime at line end.
  Numbers: 5544.

### sol2-groups (chapter "Solution 2: count each group"), 2 lines
New visual: a wide bar (x 1000–1860, y 300) labelled `6564` split into three segments labelled "2 kinds", "3 kinds",
"4 kinds" (sizes NOT to scale with a readable label; the "4 kinds" segment is the biggest and carries a "?").
- L1: bar appears with 6564 and the three empty segment labels. Numbers: 6564, 2, 3, 4.
- L2: "4 kinds" segment gets a target pin "we want this"; "2 kinds" segment fills with the 6 swatch pairs ×2 → `12`.
  Numbers: 4, 6, 2, 12.

### sol2-three, 4 lines
Ring on the left shows `RTSRTSRT`, legend R/T/S lit, B greyed.
- L1: `\{R, T, S\}:\; 2^8 + 2 = 258` (show 2^8 + 2 again so 258 has its source). Numbers: 3, 2, 8, 2, 258.
- L2: the 3 pairs RT, RS, TS each "×2" → `6` (two-kind rings inside these 3 kinds). Numbers: 6, 2, 3, 2.
- L3: `258 - 6 = 252` "exactly these 3 kinds". Numbers: 258, 6, 252, 3.
- L4: four trios slide in (RTS, RTB, RSB, TSB), `4 \times 252 = 1008`; the "3 kinds" bar segment fills with `1008`.
  Numbers: 4, 3, 4, 252, 1008.

### sol2-total, 3 lines (hold 1.0)
- L1: `6564 - 1008 - 12 =` with an empty box (never show 5556). Numbers: 6564, 1008, 12.
- L2: box fills `5544`, "4 kinds" segment gets `5544` and a green tick. Chime at line end. Numbers: 5544.
- L3: small side note "see every group, no adding back". No numbers.

### traps (chapter "Common traps"), 5 lines
Choice chips row at top; each trap chip turns red as its line starts, a red card below explains it.
- L1: chip D `6564`: card "every ring with neighbours different, but all 4 kinds not required"; a ring missing bluebells
  (`RTSRTSRT`) shown with a red "only 3 kinds!" tag. Numbers: 6564, 4.
- L2: chip A `5532`: card "stopped after taking away: the rings with two kinds never come back" (no equation: 6564 and
  1032 are not said on this line). Numbers: 5532, 2.
- L3: chip C `6561`: card `3^8 = 6561`, the "+3" of the rule shown struck in red. Numbers: 6561, 3, 8, 3.
- L4: chip E `8748`: card `4 \times 3^7 = 8748`. Numbers: 8748, 4, 3, 7.
- L5: the ring unrolls into a straight row of 8 beds `RTSBRTSR`; bed 1 and bed 8 are both roses, a red "≠ needed!" arc
  shows they would touch in the ring. Numbers: 8, 1.

### variant (chapter "Your turn"), 2 lines
New ring of **6** beds (same style, wedges 60°, beds numbered 1–6 clockwise, grey), legend of 4 kinds.
- L1: ring appears. Numbers: 6, 4.
- L2: card "neighbours differ · all 4 kinds used · how many ways?". Numbers: 4.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, variant card visible, no choices.

### variant-answer, 4 lines (hold 1.0)
Ledger again (right side), ring of 6 on the left coloured `RTSBRT` (a valid 6-ring using all 4 kinds, checked in verify.py).
- L1: `3^6 + 3 = 732`. Numbers: 4, 3, 6, 3, 732.
- L2: `2^6 + 2 = 66`, then the row `4 \times 66 = 264` and a separate ledger entry `-\,264` (red). Numbers: 3, 2, 6, 2, 66, 4, 264.
- L3: `+\,6 \times 2 = 12` (green), then the row `732 - 264 + 12 =` with an empty box. Numbers: 6, 2, 12, 732, 264, 12.
- L4: box fills `480` (green). Chime at line end. Numbers: 480.

### recap (chapter "Recap"), 2 lines (hold 1.5)
- L1: three icons in a row: "count freely" (ring), "take away: missing a kind" (red minus), "add back: taken twice"
  (green plus). No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Enjoy the garden!" />`. Sign-off line text: "Draw your own flower ring at
  home and try it with three kinds. Enjoy the garden!"

## Packaging
Title + thumb-hook pairs:
1. "Ring of 8 Flower Beds: Use All 4 Kinds | AMC 10 Counting" + "No Twin Neighbors?"  ← **picked**
2. "8 Beds Around a Fountain, Every Kind Used | AMC 10 Counting" + "Four Flowers, One Ring"
3. "Every Flower Must Bloom: 8-Bed Ring | AMC 10 Counting" + "Fountain Puzzle"
4. "No Two Neighbors Match, All 4 Used | AMC 10 Counting" + "Sabine's Garden"
5. "Flower Ring Around a Fountain: How Many Ways? | AMC 10 Counting" (63 chars, too long) + "Plant Them All?"
Pick 1 beat 2: "ring", "flower beds" and "all 4 kinds" are the search words (circle/ring colouring, all colours used) and it reads on
its own in ~40 chars; 2 is 59 chars and buries "ring".

**Thumb** (`lib/Thumb.tsx` `ThumbFrame`): chip "AMC 10 Practice", hook "No Twin Neighbors?" at 96 px (no word shared with the
title), the fountain ring big on the right with 6 beds coloured (valid, e.g. beds 1–6 `RTSBRT`) and beds 7–8 grey with a "?"
on each. No answer, no choices, no captions.
