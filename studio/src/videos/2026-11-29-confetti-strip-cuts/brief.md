# Build brief: 2026-11-29-confetti-strip-cuts

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-944` (difficulty 5). Answer **8** (choice B,
`correct_index` 1). Variant (fold 4 times, at least 81 pieces) answer **5**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A long strip of paper is folded in half three times. Then straight cuts are
made across the folded strip, each through all the layers. What is the smallest number of cuts that gives at least \(60\)
pieces after unfolding?"
Choices (in this order, lettered A–E): 7, 8, 9, 10, 15.

Hook pattern: **person / real-world** ("Kofi wants at least sixty confetti pieces from one folded strip. How few cuts?").
Not trap-first (the tempting 7 sits next to the answer). No size claim, no method named.

Near-twins (same batch family, keep the look distinct): `2026-11-29-fold-and-snip` (square folded, grid of cuts) and
`2026-11-18-strip-folded-thrice` (same strip folding, crease directions). Here the strip is 1-D: cut marks on ONE long
strip, never a grid. Use a warm paper color (e.g. `#fff4d6` fill, `#e0b85c` edge) and confetti-colored cut marks so it
doesn't look like those two.

## Global rules
- **The answer equals the layer count (8).** "8 layers" is shown from sol1-layers on; that's fine. But never show
  "8 cuts", "k = 8", "8 × 8", 65 (as a total), a ✓ on choice B, or the formula `8k + 1 ≥ 60` solved, before sol1-many L6.
  sol1-many L4 shows `57 + 8 = 65` (the "+ 8" is pieces per cut): that row may appear, but the cut counter must NOT tick to
  8 until L6.
- Pre-pause scenes (intro, question, asked, try1): no "8", no layer count, no cut marks on an open strip, no 9/17/57/65.
  The folded packet is drawn as a solid thick block (no 8 countable layer lines), with at most 2 sample dashed cut lines.
- Never show the variant's answer 5, "5 cuts", 81 reached, or "16 × 5" before variant-answer L5. The variant/try2 cards show
  only the variant question (no choices). variant-answer L3 shows `65 + 16 = 81` but the cut counter ticks to 5 only on L5.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use "×", "+", "≥" (≥ only in the recap formula card).
- Reveals (sol1-many L6, variant-answer L5): chime at the END of the line; strong motion beat.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`.

## Shared figure: the strip
- **Open strip**: rect x 160–1760 (1600 px), y 470–550 (80 px tall). 8 equal segments of 200 px; creases (dashed, light
  grey) at x = 360, 560, 760, 960, 1160, 1360, 1560. Show creases only from sol1-onecut on (before that, a plain strip).
- **Folding animation** (question L2): halve it three times, right end over onto the left: widths 1600 → 800 → 400 → 200,
  left end fixed at x 160. Each halving thickens the packet a little (final packet ~200 × 80 px with a 24 px "thickness"
  bevel). Solid fill, NO individual layer lines.
- **Cut marks after one cut** (sol1-onecut): cut at 70 px into the 200 px packet. On the open strip, segment i (0–7) gets its
  mark at 160 + 200·i + (70 if i even, else 130): **x = 230, 490, 630, 890, 1030, 1290, 1430, 1690** (mirror pairs around
  each crease). Second cut (sol1-many L1) at 150 px into the packet: **x = 310, 410, 710, 810, 1110, 1210, 1510, 1610**.
  All 16 distinct; marks are vertical lines spanning the strip height, cut-1 in purple `#7b61ff`, cut-2 in teal `#0cc281`.
  (Checked in verify.py: the mark positions are the tent-map preimages; all creases sit at the packet's ends, so no cut hits a crease.)
- Nothing is labelled with a length, so there is no to-scale issue.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the plain open strip, then it quickly folds once into a thick packet (or start already as the thick packet with a
pair of scissors icon hovering). Small confetti bits drift. Text chip "≥ 60 pieces?" on "at least sixty". Numbers: 60.

### question, 5 lines
The full prompt card + choice row (A 7, B 8, C 9, D 10, E 15) must be **on screen by ~8 s**: bring both in on L1
("Hi, I'm Vantee."), figure on the left/top, card on the right/bottom.
- L2: play the folding animation (3 halvings) with a "fold 1 / fold 2 / fold 3" ticker. Numbers: 3.
- L3: two dashed scissor lines drop straight across the packet (sample cuts; no count shown).
- L4: highlight "smallest number of cuts" and "at least 60" in the card. Numbers: 60.
- L5: choice chips pulse in order 7, 8, 9, 10, 15.

### asked, 2 lines
- L1: on the packet, an arrow shows a cut going edge to edge, straight across, through the whole thickness. No numbers.
- L2: goal pill "fewest cuts → 60 or more pieces, opened flat". Numbers: 60.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-layers (chapter "Solution 1: open it up"), 3 lines
- L1: a side view (edge-on) of the strip, a thin line. Text "each fold doubles the layers". No numbers.
- L2: side view folds: 1 → 2 → 4 → 8 stacked lines (now the layers ARE countable), with labels "1 fold: 2", "2 folds: 4",
  "3 folds: 8" in time with the voice. Numbers: 1, 2, 4, 3, 8.
- L3: a cut line slices through all 8 layers of the side view. Badge "8 layers per cut". Numbers: 8.

### sol1-onecut, 4 lines
- L1: back to the top view packet; one purple cut at 70 px into the packet; then the strip unfolds back to full length
  (reverse of the fold animation), creases visible.
- L2: the 8 purple marks appear (pop one by one, left to right, quickly) at the cut-1 x positions; counter "marks: 8".
  Numbers: 8.
- L3: inset: a small bread loaf with 1 slice → 2 chunks, then 2 slices → 3 chunks (no numbers spoken beyond "one", "two":
  show "1 slice → 2 chunks" only). Numbers: 1, 2.
- L4: the 9 pieces of the strip get alternating confetti tints; row `8 + 1 = 9 pieces`. Numbers: 8, 1, 9.

### sol1-many, 6 lines
Strip stays at top (y ≈ 260), a table builds below: "cuts | pieces".
- L1: second cut (teal marks at the cut-2 x positions); counter "marks: 16"; table rows `1 | 9`, `2 | 17`. Numbers: 8, 16, 17.
- L2: label "+8 per cut"; table rows for 3–6 cuts appear one per spoken number: 25, 33, 41, 49 (row 1 and 2 already
  there). Numbers: 8, 9, 17, 25, 33, 41, 49.
- L3: row `7 | 8 × 7 + 1 = 57`; a progress bar to a target line at 60 shows the 3-piece gap ("3 short"). Numbers: 7, 8, 56,
  1, 57, 3, 60. (Show `8 × 7 = 56` then `+ 1 = 57`.)
- L4: "7 cuts ✗" in red; next row appears with the cut cell showing "?" (NOT 8): `57 + 8 = 65`; the bar passes 60.
  Numbers: 7, 8, 57, 65.
- L5: the "?" cell glows. No new numbers.
- L6: the "?" turns into **8**; choice B chip turns green with ✓. Chime at line end. Numbers: 8.

### sol2 (chapter "Solution 2: work backwards"), 5 lines
Big number line / bar from 1 to 60.
- L1: a single piece block labelled "1 piece (no cuts)" at the start; target flag at 60. Numbers: 60, 1.
- L2: bracket "need 59 more"; "+8 per cut" chip. Numbers: 59, 8.
- L3: 7 blocks of 8 stack up (one per beat), label `7 × 8 = 56`; gap bracket "3 short of 59". Numbers: 7, 8, 56, 3, 59.
- L4: one more block of 8 covers the gap (it overshoots: fine); row `7 + 1 = 8 cuts`. Numbers: 7, 1, 8.
- L5: "When to use it" pill: "big target: skip the table, work backwards". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed.
- L1–L2 (A, 7): row `60 ÷ 8`, then `8 × 7 = 56`, remainder 4 → "7 (rounded down)". L2: `8 × 7 + 1 = 57 < 60` struck red;
  note "check the pieces, not just the division". Numbers L1: 7, 60, 8, 56, 4. L2: 7, 57, 60.
- L3–L4 (C, 9): note "if each cut added 7 pieces" (wrong premise, red). L4: rows `7 × 8 + 1 = 57`, `7 × 9 + 1 = 64`, then
  the strip mini with 8 new marks → "+8, not +7". Numbers L3: 9, 7. L4: 8, 57, 9, 64.
- L5–L6 (D, 10): row "2 layers per fold × 3 folds = 6" (struck). L6: `6 × 9 + 1 = 55`, `6 × 10 + 1 = 61`, then the
  doubling row `2, 4, 8` in green. Numbers L5: 10, 2, 3, 6. L6: 9, 55, 10, 61.
- L7 (E, 15): "only 2 folds → 4 layers", `4 × 15 + 1 = 61`. Numbers: 15, 2, 4, 61.
- L8: habit card "Layers: double. Pieces: count on the OPEN strip." No numbers.
(Each story is checked as spoken in verify.py.)

### variant (chapter "Your turn: four folds"), 2 lines
Variant card: strip folding FOUR times (widths 1600 → 800 → 400 → 200 → 100), solid packet again (no layer lines).
L1: "fold 4 times" highlighted. Numbers: 4. L2: "≥ 81 pieces? Fewest cuts?" Numbers: 81.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Four folds: the answer"), 6 lines
- L1: doubling row `2, 4, 8, 16`; badge "+16 per cut". Numbers: 4, 2, 8, 16.
- L2: row `16 × 4 + 1 = 65` (show `16 × 4 = 64`, `+ 1 = 65`), bar to target 81 short. Numbers: 4, 16, 64, 1, 65.
- L3: next row with "?" cut cell: `65 + 16 = 81`, bar lands exactly on 81 ("exactly!"). Numbers: 16, 65, 81.
- L4: "?" glows. L5: "?" → **5**, green badge "5 cuts". Chime at line end. Numbers: 5.
- L6: grey side note "without + 1 → 6" (struck), then a small green "+ 1 decides it" tag. Numbers: 1, 6 (no 80 row: unsaid).

### recap (chapter "Recap"), 3 lines
- L1: card "Each cut through all the layers adds one piece per layer." No numbers.
- L2: card "pieces = layers × cuts + 1 → fewest cuts that reach the target". No numbers spoken beyond "one": show "+ 1".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the party!" />`.
  Exact sign-off line: "Turn an old strip of paper into confetti, and count as you cut. Enjoy the party!"

## Title + thumb options
1. **Folded Strip, 60 Pieces: Fewest Cuts? | AMC 8 Paper Folding** (59) / thumb "How Many Snips?" ← picked
2. Kofi's Confetti: How Few Cuts for 60? | AMC 8 Paper Folding (61, over) / "Fold, Snip, Count?"
3. 60 Pieces From One Folded Strip? | AMC 8 Paper Folding / "How Many Snips?"
4. Halve It 3 Times, Then Cut to 60 | AMC 8 Paper Folding / "Fewest Snips?"
5. How Few Cuts Make 60 Confetti Pieces? | AMC 8 Paper Folding / "Folded 3 Times!"
Picked 1 over 3: it names both the folded strip and the goal (fewest cuts) inside 40 chars; 3 never says what's asked.
Avoids "Fold … Times" openers used by fold-and-snip and strip-folded-thrice.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Many Snips?"**. Figure: the thick folded packet (solid, no layer lines) with a
big pair of scissors and one dashed cut line, confetti bits flying out, and a "≥ 60" tag. Never 8, no choice row, no table.

## meta.json
Written at `videos/2026-11-29-confetti-strip-cuts/meta.json`; builder adds the chapter lines to the description.
