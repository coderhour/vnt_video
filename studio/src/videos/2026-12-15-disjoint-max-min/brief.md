# Build brief: 2026-12-15-disjoint-max-min

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c3-029` (difficulty 5). Answer **473**
(fourth choice, index 3). Variant (same rules on {1, 2, 3, 4, 5}) answer **131**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin check: nearest by wording was `2026-11-16-unit-fractions-sixth` (unit fractions, different topic); no existing
video counts disjoint subset pairs. Not a twin.

**No figure.** The bank has no SVG. Visuals: a row of six number tiles 1–6 that get coloured A (green) / B (violet) /
out (grey), equation rows, a k-table, a size table, and a three-pile bar. Nothing is drawn to a scale before the pause,
so there's no off-scale concern; the three-pile bar (129 / 344 / 129) is in `traps`, after the reveal, and may be
proportional.

Bank prompt (verbatim on the question card): "How many ordered pairs \((A, B)\) of non-empty subsets of
\(\{1, 2, 3, 4, 5, 6\}\) satisfy \(A \cap B = \emptyset\) and \(\max(A) > \min(B)\)?"
Choices (in this order): 129, 301, 442, 473, 600.

Hook pattern: **trap-first** (301 = half of 602, the bank's "concept" trap). 301 is choice B; the answer is D, so the
trap isn't adjacent to the answer. Intro is one line, 14 words, names no method and no size claim.

## LETTER COLLISION (most important rule)
The puzzle's sets are A and B, and choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Show the five choice values as chips **without letters** everywhere (no A–E labels), so no chip reads "B" next to set B.
- The reveal (sol1-answer L2) highlights the **473** chip by value; trap cards are keyed by value too.
- Set A is always green `#0cc281`, set B always violet `#7b61ff`, "sit out" grey `#c9ced6`. Use these colours for the
  letters A and B in every equation, tile and label.

## TTS notes
- The narration says "set A" / "set B" on purpose (a bare "A" is heard as the article). If `--check` still mishears,
  reword minimally and list it.
- "k" is a single-letter variable ("Call it k."). If it's heard as "okay"/"Kay", use "the letter k" once and list it.

## Global rules
- Never show 473 or a ✓ on its chip before sol1-answer L2. Never show "344", "mixed", "3 piles" before traps L3.
- Never show the variant numbers 243, 180, 49, 131 or the variant's k-table before variant-answer (the variant and try2
  cards show only the variant question, no choices).
- Pre-pause scenes (intro, question, asked, try1) must not show 602, 729, 129-as-a-result, k, or any formula.
  (The values 129, 301, 442, 473, 600 appear only as choice chips; 301 also in the intro.)
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears. Every spoken
  result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction, never `\tfrac`.
- Never chain equations (`729 − 128 + 1 = 602` is fine as one row; never `3^6 = 729 − 128 = …`).
- Answer reveals (sol1-answer L2, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.

## Shared visual: the tile row
Six rounded tiles `1 2 3 4 5 6`, ~120 px wide, 20 px gap, centered. A tile in A = green fill + small "A" tag above it; in
B = violet fill + "B" tag; out = light grey. Reuse it scaled ~0.6 at the top (y ≈ 130) in solution scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the tile row big, center, coloured as an example that SATISFIES the rule but is not special:
A = {2, 5}, B = {3, 6}, out = {1, 4} (max A = 5 > min B = 3). Beside it a hand-written-style red "301?" note with
"Gideon" label. On "Find the flaw", a red question-mark/magnifier pulse over "301?". Numbers on screen: 1–6, 301.

### question, 6 lines
Tile row slides up (y ≈ 170, scale 0.7); the full prompt card appears under it on L1 ("Hi, I'm Vantee."), and the
**choice chip row (129, 301, 442, 473, 600, no letters) appears with it on L1**, so the full question and choices are on
screen by ~6–8 s. Then highlight as they're read:
- L2: highlight "non-empty subsets" and "{1, 2, 3, 4, 5, 6}"; show small "AMC 10-style" pill.
- L3: highlight "A ∩ B = ∅" then "max(A) > min(B)".
- L4: highlight "ordered pairs (A, B)".
- L5: pulse chips 129, 301, 442 as said. L6: pulse 473, 600 as said (same pulse for all, no hint).

### asked, 2 lines
Right panel "What we know".
- L1: show two pairs side by side: (A = {2, 5}, B = {3, 6}) and (A = {3, 6}, B = {2, 5}) with "≠" between: "2 different
  pairs". Numbers: 2, 3, 5, 6 only as tile labels.
- L2: rows "no shared numbers" and "top of A > bottom of B", with the example tiles: an arrow from tile 5 (top of A)
  to tile 3 (bottom of B) labelled "5 > 3".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-all (chapter "Solution 1: count the opposite"), 6 lines
Tile row at top. Equation rows on the right.
- L1: "Welcome back!"; title chip "Count the opposite".
- L2: under each tile a little 3-way switch "A / B / out"; animate one tile cycling through its 3 states.
- L3: row `3^6 = 729`.
- L4: all tiles turn violet/grey only (no green); row `A empty: 2^6 = 64`.
- L5: row `B empty: 2^6 = 64`; then row `both empty: +1` (tiles all grey for a moment).
- L6: row `729 − 128 + 1 = 602` (602 boxed, neutral blue/dark; it's a step, not the answer).

### sol1-bad, 8 lines
- L1: example pair A = {1, 2}, B = {4, 6}: arrow "top of A" at 2, "bottom of B" at 4; note "can't be equal: no shared
  number".
- L2: a vertical divider between the A block and the B block: "all of A below all of B" → label this pile "bad pairs" (red outline).
- L3: header "k = largest in A"; put a crown/marker on tile k (use k = 3 as the illustration: tile 3 green with marker).
- L4: tiles 1, 2 (below k) show switches "A / out" only; label "2 choices each".
- L5: tiles 4, 5, 6 (above k) show "B / out", with a note "B not empty". 
- L6–L7: build a table, one row per k as spoken: columns k | below | above | pairs:
  `1 | 1 | 31 | 31`, `2 | 2 | 15 | 30` (L6), `3 | 4 | 7 | 28`, `4 | 8 | 3 | 24`, `5 | 16 | 1 | 16` (L7), then on
  "At k equal to six" a greyed row `6 | 32 | 0 | 0` with "B gets nothing". Show the below/above columns as `2^{k-1}`
  and `2^{6-k} − 1` in the header.
- L8: sum row `31 + 30 + 28 + 24 + 16 = 129`, boxed red "bad pairs".

### sol1-answer, 2 lines
- L1: row `602 − 129 =` with an empty slot (no answer).
- L2: slot fills with **473** (success green), the 473 chip gets ✓, chime at end of line. Hold 1.5 s.

### sol2 (chapter "Solution 2: line them up"), 6 lines
- L1: from the tile row, lift four tiles (2, 3, 5, 6) into a line below; the others fade. Label "4 used numbers".
- L2: row `2^4 − 2 = 14` "splits into two non-empty sets" (the −2 = "all A" and "all B").
- L3: show the three bad splits as a cut line between neighbours: `2 | 3 5 6`, `2 3 | 5 6`, `2 3 5 | 6` (left green,
  right violet). Label "3 cuts".
- L4: row `14 − 3 = 11` and row `ways to pick 4 of 6: 15`.
- L5: table by size m = 2…6: `C(6,m)` × good splits = total: `15 × 1 = 15`, `20 × 4 = 80`, `15 × 11 = 165`,
  `6 × 26 = 156`, `1 × 57 = 57`, each total appearing as it is said.
- L6: sum `15 + 80 + 165 + 156 + 57 = 473` (green); small tip card "Use it as a check that skips the opposite count".

### traps (chapter "Common traps"), 7 lines
Trap cards in red, keyed by value (no letters).
- L1: card "129": "that's the bad pile, stopping there counts the wrong side".
- L2: card "301": `602 ÷ 2 = 301`, "Gideon's shortcut".
- L3: a horizontal bar of width ∝ 602 splits into three piles, labelled as said: "A all below B", "B all below A", "mixed".
  Use tiny tile examples under each: A={1,2},B={4,6} | A={4,6},B={1,2} | A={2,5},B={3,6}.
- L4: numbers appear on the piles: 129 | 129 | 344 (proportional widths are fine here).
- L5: highlight "B all below A" + "mixed" together in green with a bracket: 344 + 129 (= 473 already revealed); a dashed
  "half" line at 301 sits clearly left of the bracket end. Text: "more than half".
- L6: card "442": `bad count with B empty allowed: 160`, then `602 − 160 = 442`; "160, not 129".
- L7: card "600": `729 − 129 = 600`; "empty sets never removed".

### variant (chapter "Your turn: a variant"), 1 line
Card: "Same rules, numbers {1, 2, 3, 4, 5}. How many ordered pairs (A, B)?" Five tiles. No choices.

### try2 (pause, hold 5)
`<Countdown seconds={5}>` with the variant card visible.

### variant-answer, 4 lines
- L1: rows `3^5 = 243`, `243 − 64 + 1 = 180`.
- L2: mini k-table totals `15 + 14 + 12 + 8 = 49` (red "bad").
- L3: row `180 − 49 =` with an empty slot.
- L4: slot fills **131** (green), chime at end of line. Hold 1.5 s.

### recap (chapter "Recap"), 2 lines
- L1: one card: "Messy condition? Count the opposite. Then sort by the largest number in A." with tiny tile row.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Keep puzzling!" />`.
  Exact spoken sign-off: "Next time you pick two teams, try counting the opposite first. Keep puzzling!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook **"Where's the Flaw?"** at 96 px (red on "Flaw"). Figure: the six tiles big, A = {2, 5} green,
B = {3, 6} violet, with big "max(A) > min(B)" under them. No answer, no choices, no captions.

## Title + thumb-hook candidates
1. "Max(A) > Min(B): How Many Subset Pairs? | AMC 10 Counting" (57) + "Where's the Flaw?"  ← **picked**
2. "Gideon Says 301. Where Is the Flaw? | AMC 10 Counting" (54) + "Who's on Top?"
3. "Two Subsets of 1 to 6, No Overlap: How Many? | AMC 10 Counting" (62, too long) + "A Above B?"
4. "Top of A Above Bottom of B: Count the Pairs | AMC 10 Counting" + "Half of 602?"  (thumb leaks a step)
5. "Split 1 to 6 Into Two Teams: How Many Ways? | AMC 10 Counting" + "Who's on Top?"
Why 1 beat 2: it carries the problem's own notation, which is what a kid searching this problem types; 2 names a
character nobody searches for, and the trap "301" works better inside the video than in the title.
Query test: "AMC 10 subsets counting", "max A greater than min B subsets", "disjoint subsets count": key words in title +
description lines 1 and 4.
