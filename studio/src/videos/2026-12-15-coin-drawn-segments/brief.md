# Build brief: 2026-12-15-coin-drawn-segments

AMC 10-style explainer (app-first), question `amc_practice_amc10_counting_template:c5-111` (difficulty 5). Answer
**19/32** (fourth choice, index 3). Variant (same setup: chance you can travel from A to B) answer **3/4**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-12-01-friends-enemies-linked`** (6 people, friends AND enemies both connected). Its `table` scene computes
this exact count in one line (8, 6, 12 → 38 of 64) with a green/purple two-colour dot graph and a build-up table. Keep visuals
different: ONE ink colour for drawn segments (dark `#333333`), faint dashed grey for undrawn ones, case cards (no table),
and the words "dots / segments / piece / connected" (never "group", "linked", "friends").

Bank prompt (verbatim on the question card): "Four points \(A,B,C,D\) are marked. Each of the \(6\) segments joining two of
them is drawn with probability \(\dfrac12\), independently. What is the probability that you can travel from any of the four
points to any other along drawn segments?"
Choices (in this order): \(\dfrac14\), \(\dfrac38\), \(\dfrac12\), \(\dfrac{19}{32}\), \(\dfrac58\).

Hook pattern: **direct challenge** (a plain question to the viewer), character **Alaric** (not in the bank prompt; he flips
the coin). No size claim, no method, no comparison with 1/2.

## LETTER COLLISION (most important rule)
The points are A, B, C, D and choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Choice row: five value chips **without letters** (no A–E labels anywhere). Reveals highlight chips by value.
- Point labels A, B, C, D: italic, brand secondary `#7b61ff`, ≥ 48 px, always the points.
- TTS: lines say "the point A" / "piece holding A" so no line starts with a bare letter. If `--check` hears "a" for A or
  "see" for C, reword minimally and list it.

## Global rules
- Never show 19/32, 38, a ✓ on the 19/32 chip, "16 of 20" or "26 fall apart" before their lines (16 first in sol1-three L3;
  38 first in sol1-answer L1; 19/32 only on sol1-answer L3).
- Never show the variant answer 3/4, 48, or "16 fail" before variant-answer L5/L6. The variant and try2 cards show only the
  variant question (no choices).
- The pre-pause scenes (intro, question, asked, try1) show no counts by segment number, no triangles highlighted, no "64".
- Shown == said: numbers listed per line are the full set of NEW numbers for that line. Every spoken result stays on screen
  ≥ 2 s.
- Numbers ≥ 48 px, KaTeX ≥ 56 px, `\dfrac` for fractions (never `\tfrac`). One equation per row, never chained
  (`8+6+12=26` and `64−26=38` are two rows).
- Reveals (sol1-answer L3, variant-answer L6): chime at the END of the line, the one strong motion beat.
- Traps in error red `#ef4343`; correct in success `#21c45d`.

## Shared figure: the four dots (no lengths, so off-scale doesn't apply)
**Three outer dots + one inside**, so no two segments cross (crossings would read as junctions). Main figure coordinates
(scale freely, keep the shape): A (960, 170), B (700, 640), C (1260, 600), D (1010, 460) — D inside triangle ABC, deliberately
not at the centroid (avoid symmetry / accidental right angles). Dots r = 22, dark fill; labels outside each dot.
Segment states: drawn = solid `#333333` 8 px; undrawn = dashed light grey `#cfcfcf` 3 px. A coin icon (heads = draw) is the
"Alaric" motif; no person drawing needed (a name chip "Alaric" next to the coin is enough).
Mini-figure (scale ~0.28) for drawing grids/case cards, same shape.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the four dots big, six dashed segments. A coin flips beside each segment in turn (fast, ~0.4 s each); heads →
segment turns solid, tails → stays dashed. End on some partial drawing that is NOT connected and NOT a triangle-only (e.g.
AB, BD drawn; C alone). Name chip "Alaric" with the coin. A "?" pulses over the dots on "name the chance his four dots end up joined".
Numbers: 4.

### question, 5 lines — full question card AND the choice row on screen by ~8 s
Figure shrinks to the left (x ≈ 380); the prompt card appears on the right on L1 and the 5 choice chips appear under it
right away (on L1, not waiting for L5), so both are up by ~8 s.
- L2: highlight "Four points A, B, C, D"; label the dots. Numbers: 4.
- L3: highlight "6 segments" and "probability 1/2, independently"; all six segments flash once. Numbers: 6, 1/2.
- L4: highlight "travel from any of the four points to any other".
- L5: each chip pulses as it is said: 1/4, 3/8, 1/2, 19/32, 5/8.

### asked, 2 lines
- L1: coin icon: "Heads → draw" (segment goes solid), "Tails → leave out" (stays dashed). Demo on one segment.
- L2: two mini-figures side by side: a connected one (a chain A–D–B–C… any tree) with a green "connected" tag, and a split one
  (two pairs, AB and CD) with a red "not connected" tag. Numbers: none new.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-count (chapter "Solution 1: sort by number of segments"), 3 lines
- L1: row `2^6 = 64` drawings, with a small 8×8 grid of tiny mini-figure dots (or plain squares) filling in. Numbers: 6, 2, 64.
- L2: seven empty bins along the bottom labelled `0, 1, 2, 3, 4, 5, 6 segments`. Numbers: 0–6 as bin labels.
- L3: example: a 2-segment drawing with a dot left alone; bins 0, 1, 2 get a grey "never" stamp; row "connect 4 dots → at least
  3 segments". Numbers: 4, 3, 0, 1, 2.

### sol1-three, 3 lines
- L1: bin 3 opens: row `\binom{6}{3} = 20` (or "6 choose 3 = 20"). A 5×4 grid of the 20 three-segment mini-figures appears.
  Numbers: 6, 3, 20.
- L2: the 4 triangle drawings in the grid turn red, the dot left out gets a red ring. Numbers: 3.
- L3: row `20 − 4 = 16`, the 16 others turn green. Numbers: 4, 16, 20.

### sol1-more, 4 lines
- L1: bins 4, 5, 6 glow; question tag "split → which segments missing?". Numbers: 4.
- L2: two mini-figures: a lonely dot with its 3 segments crossed out red (tag "3 missing"), and two pairs with the 4 segments
  between them crossed out (tag "4 missing"). Numbers: 3, 4 (and "two pairs" as words).
- L3: tag "at most 3 left" then the tag "4 or more segments → always connected" in green. Numbers: 3, 4.
- L4: bins fill: `\binom{6}{4} = 15`, `\binom{6}{5} = 6`, `\binom{6}{6} = 1`, one per phrase. Numbers: 15, 6, 1 (bin labels 4, 5).

### sol1-answer, 3 lines
- L1: bins 3–6 counts gather: row `16 + 15 + 6 + 1 = 38`, then `38 / 64` shown as `\dfrac{38}{64}`. Numbers: 16, 15, 6, 1, 38, 64.
- L2: "÷ 2" arrows on top and bottom (no result yet). Numbers: 2.
- L3: `\dfrac{19}{32}`; the 19/32 chip turns green with ✓ (strong beat). Chime at line end.

### sol2 (chapter "Solution 2: follow the piece with A"), 8 lines
Three case cards in a row (size 1 / size 2 / size 3), each with a mini-figure where the piece holding A is shaded in a soft
purple blob (`#7b61ff` at 15%).
- L1: row "connected = all − fall apart". No numbers.
- L2: A pulses; blob grows over the dots A can reach; three empty cards labelled "1 dot", "2 dots", "3 dots". Numbers: 1, 2, 3.
- L3: card 1: A alone, its 3 segments red-crossed, the other 3 (BC, BD, CD) shown as "free" (half-solid/half-dashed shimmer);
  row "free: 8". Numbers: 3, 8.
- L4: card 2: A+partner (cycle partner B/C/D, "× 3"), the segment inside the pair solid with a small "must be drawn" tag, 4 outside segments red-crossed, last segment free;
  row "6". Numbers: 3, 4, 6.
- L5: card 3: the dot left out (cycle B/C/D, "× 3") with its 3 segments red-crossed. Numbers: 3.
- L6: inside card 3: the 4 connected drawings of a triangle (all three sides, or any two) as tiny icons; row `3 × 4 = 12`.
  Numbers: 4, 8, 3, 12.
- L7: two rows: `8 + 6 + 12 = 26`, `64 − 26 = 38`; a green "same answer!" tag on 38. Numbers: 8, 6, 12, 26, 64, 38.
- L8: tag "more dots → use this". No numbers.

### traps (chapter "Common traps"), 8 lines — each trap's chip goes red as it's discussed
- L1: 1/4 chip red; row `\dfrac{16}{64} = \dfrac14` next to the 16 green three-segment icons. Numbers: 1/4, 16, 64.
- L2: bins 4, 5, 6 (15, 6, 1) flash with "missed!" tag.
- L3: 1/2 chip red; row `4 × 8 = 32` with 4 lonely-dot mini-figures. Numbers: 1/2, 4, 8, 32.
- L4: row `64 − 32 = 32` (= 1/2); then the two-pairs mini-figure with a red "no lonely dot" tag. Numbers: 64, 32.
- L5: a mini-figure with two lonely dots (only CD drawn, so A and B are lonely) tagged "thrown out twice".
- L6: 5/8 chip red; rows: B, C, D each with `\dfrac18`. Numbers: 5/8, 1/8.
- L7: row `1 − \dfrac38 = \dfrac58`; A gets a red "forgotten" ring; two-pairs mini-figure again. Numbers: 1, 3/8, 5/8.
- L8: 3/8 chip red; rows `\dfrac38 = \dfrac{24}{64}` and `16 + 15 = 31`, tag "31 > 24". Numbers: 3/8, 24, 16, 15, 31.
  (This trap is a size check, not a story about a slip; verify.py checks 24 and 31.)

### variant (chapter "Your turn: from A to B"), 1 line
Fresh four-dot figure, A and B highlighted with a "?" path between them. Card: "Same coin flips. Chance you can travel from
A to B?" No choices.

### try2 (pause, hold 5) — `<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "From A to B: the answer"), 6 lines
Reuse the three case cards with the purple blob around A; B gets a red ring "outside".
- L1: tag "fails ⇔ B outside A's piece".
- L2: card 1: A alone, `8`. Numbers: 8.
- L3: card 2: {A, C} and {A, D} (two mini-figures), the pair's own segment solid with a "must be drawn" tag, 4 crossed, 1 free; row `2 × 2 = 4`. Numbers: 2, 4, 1.
- L4: card 3: {A, C, D}, B's 3 segments crossed, 4 connected triangles; row `4`. Numbers: 4, 3.
- L5: rows `8 + 4 + 4 = 16`, `64 − 16 = 48`, `\dfrac{48}{64}`. Numbers: 8, 4, 16, 48, 64.
- L6: `\dfrac34` big in green (strong beat, chime at line end).

### recap (chapter "Recap"), 2 lines, hold 1.5
- L1: one card: "Falls apart? Sort by the piece holding A." (mini-figure with the purple blob).
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Look at a subway map with a few lines closed, and see where you can still ride. Happy exploring!" />`

## Thumb (`Thumb`, 1280×720, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Still in One Piece?" (96 px). Figure: the four dots big with a coin, some segments solid, some
dashed (a drawing that is NOT connected, e.g. AB, AD, BD drawn, C alone — no answer shown). No choices, no captions.

## Title + thumb pairs (picked #1)
1. "4 Dots, Coin-Flip Lines: All Connected? | AMC 10 Probability" (60) + "Still in One Piece?" ← picked: numbers + coin in the
   first 40 chars, and the thumb says the same promise in other words.
2. "6 Random Segments, 4 Dots: One Piece? | AMC 10 Probability" + "Coin Decides Each Line" (runner-up: "One Piece" would clash
   with the best thumb hook).
3. "Random Segments: Can You Reach Every Dot? | AMC 10 Probability" (62, too long) + "Heads Draws a Line".
4. "Coin-Flip Segments: Do All 4 Dots Connect? | AMC 10 Probability" (63, too long) + "Fall Apart?".
5. "Flip a Coin per Segment: All 4 Dots Linked? | AMC 10 Probability" (64, too long) + "Reach Every Dot?".
