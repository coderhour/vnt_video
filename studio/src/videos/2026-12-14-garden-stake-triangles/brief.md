# Build brief: 2026-12-14-garden-stake-triangles

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-537` (difficulty 5). Answer **200** (Choice B,
index 1). Variant (3 rows of 5 dots) answer **412**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different, space them apart when publishing):**
- `2026-11-18-hexagon-midpoint-triangles`: same method (12 points, 220 groups minus flat ones) on a hexagon. Don't reuse its
  hexagon look or its "pick first/second/third dot" layout; our Solution 2 (sort by rows) is new.
- `2026-11-29-eight-dot-right-triangles` (Leo, 2×4 dot grid, right triangles): different question; don't copy its grid style.

Bank prompt (verbatim on the question card): "The figure shows \(12\) dots in \(3\) rows of \(4\), equally spaced. How many
triangles have all three corners at these dots?"
Choices (in this order, lettered A–E): 196, 200, 204, 208, 220.

Hook pattern: **real-world setup** (Hal ropes off triangles between garden stakes), then the question. No size claim, no
choice ruled out, no method named.

## Global rules
- Never show 200, a ✓ on the 200 chip, "20 flat", "12 + 4 + 4" or any slanted line through three dots before sol1-total L3.
  The 4 slanted flat lines first appear in sol1-slant L3. "220 groups" first appears in sol1-all L3.
- Never show the variant answer 412, nor 455, 30, 43 or any variant flat line before variant-answer. The variant and try2
  cards show only the variant question + its 15-dot grid (no choices).
- Pre-pause scenes (intro, question, asked, try1) may show ONE row-of-three flat example (asked L2) and nothing else flat.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions (never `\tfrac`).
  No chained equations (`12×11×10=1320÷6=220` is forbidden; write separate rows).
- Answer reveals (sol1-total L3, variant-answer L8): chime at the END of the line.
- Traps in error red `#ef4343`; triangles that count in success `#21c45d`; flat groups get a red line through the three
  dots plus a strike; slanted flat lines in secondary `#7b61ff` until counted.
- Direction words: "slant right" = going DOWN to the right on screen (top-left to bottom-right); "slant left" = top-right to
  bottom-left.

## Shared visual: the stake grid
4 columns × 3 rows, **square spacing 150 px** (equally spaced both ways, as the prompt says: this figure has no lengths, so
there is no off-scale concern; keep spacing equal so diagonals really are straight lines through 3 dots).
Main position: columns x = 735, 885, 1035, 1185; rows y = 300, 450, 600. Dots r = 16, dark `#333333`.
Garden look (only in intro and thumb): pale green ground patch behind the grid, each dot drawn as a short wooden stake top
(brown circle with a lighter ring); the "rope" is a 6 px tan line. From the question scene on, plain dots on the light
background (the stakes "become" the dots on question L2). Label columns/rows nowhere (no coordinates on screen).
Small version (solutions): scale 0.6, spacing 90 px, placed left (center x ≈ 420, y ≈ 450) with equation rows on the right
(x ≥ 800).
Variant grid: 5 columns × 3 rows, same spacing rule.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the stake grid in the garden look, big, centered. On "ropes off triangles" a rope triangle draws through 3 stakes
(top-left, top-right-ish, bottom-middle: e.g. dots (col0,row0), (col3,row0), (col1,row2)), green. No numbers besides 12, 3.

### question, 4 lines (full question card + choice row on screen by ~8 s)
- L1 ("Hi, I'm Vantee."): grid shrinks to the left (center x ≈ 480); prompt card appears on the right with the full prompt.
- L2: highlight "12 dots in 3 rows of 4, equally spaced"; stakes fade to plain dots. Numbers: 12, 3, 4.
- L3: highlight "How many triangles"; the rope triangle from intro flashes once.
- L4: choice chips slide in one per value: (A) 196, (B) 200, (C) 204, (D) 208, (E) 220. The chip row must be visible by ~8 s:
  if timing runs late, bring the chips in at the start of L4 together.

### asked, 2 lines
- L1: three dots pop (col0,row0), (col2,row1), (col1,row2); join with a green triangle. Caption-only number: 3.
- L2: a second example: three dots of the TOP row (col0..col2,row0) get a red line through them and a "not a triangle"
  strike tag. Numbers: 3. (This is the only flat example before the pause; no columns, no slants.)

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips + grid still visible, calm.

### sol1-all (chapter "Solution 1: all groups minus flat ones"), 3 lines
Small grid left. Rows on the right:
- L1: title pill "All groups − flat groups".
- L2: three slot boxes `12 × 11 × 10` filling in as said (a dot lights per slot). Numbers: 12, 11, 10.
- L3: row `\dfrac{12 × 11 × 10}{6} = 220`, plus a small "6 orders" chip showing one triangle's 3 dots relabelled
  (1-2-3 shuffled) — no extra numbers beyond 6 and 220. "220 groups" stays pinned top-right for the rest of Solution 1.

### sol1-rows, 2 lines
- L1: top row lights; ONE flat group at a time: each of its 4 dots greys out in turn (leave out one), red line through the
  other 3; a ×4 counter. Numbers: 4.
- L2: the counter becomes "3 rows × 4 = 12" (the other two rows flash). Then each column lights in turn with a red vertical
  line, counter "4 columns → 4". Numbers: 3, 4, 12, 4.

### sol1-slant, 4 lines
- L1: a purple slanted line sweeps across; each row it crosses gets a small tick, one per row. No number.
- L2: on the diagonal (col0,row0)-(col1,row1)-(col2,row2), show two equal step arrows "1 across, 1 down" twice, middle dot
  halfway. Numbers: none new.
- L3: slide ONE slanted line through its spots: right-down lines (col0→col2) and (col1→col3), then left-down lines
  (col3→col1) and (col2→col0); faint ghosts stay, counter ×4 ("2 slant right + 2 slant left"). Numbers: 1, 2, 2.
- L4: a ghost "2 across" step from (col0,row0) to (col2,row1) to (col4,row2): the third dot lands OFF the grid (red dashed
  empty circle at x = col3+150); a "5 columns needed" tag. Numbers: 2, 5, 4.

### sol1-total, 3 lines
- L1: row `12 + 4 + 4 = 20` (flat). Numbers: 12, 4, 20.
- L2: row `220 − 20`. Numbers: 220, 20.
- L3: `= 200` big in success green; the (B) 200 chip lights with ✓. Chime at end.

### sol2 (chapter "Solution 2: sort by rows"), 7 lines
Grid left, three row bands tinted (row0 light mint, row1 light violet, row2 light grey).
- L1: title "Sort by rows used".
- L2: two mini cards: "3 in one row → flat" (red) and "2 + 1 → always a triangle" (green example: (col0,row0), (col2,row0),
  (col1,row2)). Numbers: 3, 2, 1.
- L3: slot row `3 × 6 × 8` filling as said (row band pulses, then two dots, then one of the other 8 dots). Numbers: 3, 4, 6, 8.
- L4: `3 × 6 × 8 = 144`. Numbers: 144.
- L5: `4 × 4 × 4 = 64` (one dot per band). Numbers: 4, 64.
- L6: two rows: `64 − 8 = 56` (4 columns + 4 slants flash), then `144 + 56 = 200` in green. Numbers: 4, 64, 8, 56, 144, 200.
- L7: tip chip "Few rows? Sort by rows." No new numbers.

### traps (chapter "Common traps"), 6 lines
Choice chips row at top; each trap gets a red card with its computation.
- L1: (E) 220: `220 − 0`. Numbers: 220.
- L2: (D) 208: `220 − 12 = 208`, only rows struck. Numbers: 208, 12, 220.
- L3: (C) 204: `220 − 12 − 4 = 204`, slants left unstruck (purple, pulsing). Numbers: 204, 220, 12, 4.
- L4: (A) 196 card. Numbers: 196.
- L5: grid with each of the 4 top dots showing TWO slant arrows (8, some pointing off the grid); `220 − 12 − 4 − 8 = 196`.
  Numbers: 8 (and 196, 220, 12, 4 on the card). This trap story isn't in the bank's notes: keep the "That's what you'd get
  if…" wording.
- L6: the off-grid arrows fade red (dashed empty circles where they leave the grid); one arrow per top dot remains: "4, not
  8". Numbers: 4, 8.

### variant (chapter "Your turn: a variant"), 2 lines
5 × 3 grid (spacing 150, centered x ≈ 960). Card: "3 rows of 5 dots, equally spaced. How many triangles have all three
corners at these dots?" Numbers: 3, 5. No choices.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the variant card + grid.

### variant-answer, 8 lines
Small 5 × 3 grid left, rows right.
- L1: `\dfrac{15 × 14 × 13}{6} = 455`. Numbers: 15, 14, 13, 6, 455.
- L2: `10 × 3 = 30` (one row: grey out two dots, red line through three; ×10 counter). Numbers: 2, 5, 10, 3, 30.
- L3: 5 columns flash: `5`. Numbers: 5.
- L4: slide one slanted line (1 across, 1 down): 3 right-down + 3 left-down: `6`. Numbers: 1, 3, 6.
- L5: the 2-across lines now fit: (col0,row0)-(col2,row1)-(col4,row2) and its mirror; `2`. Numbers: 2.
- L6: `30 + 5 + 6 + 2 = 43`. Numbers: 30, 5, 6, 2, 43.
- L7: `455 − 43`. Numbers: 455, 43.
- L8: `= 412` in green. Chime at end.

### recap (chapter "Recap"), 3 lines
- L1: key-idea card "All groups of three − groups on one straight line".
- L2: three icons: row, column, slant (with a "step size?" tag).
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Line up three buttons on a table tonight, and see why flat groups don't count. Happy hunting!" />`

## Thumb (`lib/Thumb.tsx` ThumbFrame, chip "AMC 8 Practice")
Hook (96 px): **"Which Ropes Work?"** (replaces "Count Them All?", fixer 2026-12-14) (title words "How Many Triangles" not repeated). Figure: the 3 × 4 stake grid, big, with
two or three overlapping green/violet rope triangles (no flat line, no numbers, no answer, no choices).

## Title + thumb-hook pairs
1. "12 Dots in 3 Rows: How Many Triangles? | AMC 8 Counting" / "Count Them All?"  ← picked
2. "3×4 Dot Grid: How Many Triangles? | AMC 8 Counting" / "Spot Every One?"
3. "Hal's 12 Garden Stakes: How Many Triangles? | AMC 8 Counting" / "Rope Them All?"
4. "Triangles on 12 Grid Dots: Which Count? | AMC 8 Counting" / "All 220?"
5. "3 Rows of 4 Dots: Triangles Galore | AMC 8 Counting" / "How Many Fit?"
Picked 1 over 2: "12 dots in 3 rows" reads as plain words a parent would type, where "3×4" is easier to miss; #4's thumb
leaks the 220 trap as a number and #3 runs to 60 chars.
