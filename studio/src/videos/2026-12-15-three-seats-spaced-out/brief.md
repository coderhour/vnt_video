# Build brief: 2026-12-15-three-seats-spaced-out

AMC 10-style explainer (app-first), question `amc_practice_amc10_mock_test_template:c3-027` (difficulty 5, counting +
remainders). Answer **680** (choice A, index 0). Variant (same set 1..30, sum divisible by 3, both gaps ≥ 7) answer **276**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin check: nearest by wording `2026-12-01-remainder-one-cube-lines` is a different problem (lines in a cube).
Related topic: `2026-11-30-subset-sums-by-three` (subset sums mod 3, AMC 10) — keep visuals different (no 4096-subsets
grid, no generating-function look). `2026-12-01-yara-raffle-tickets` used raffle tickets, so this one is SEATS.

Bank prompt (verbatim on the question card): "How many \(3\)-element subsets \(\{x, y, z\}\) of \(\{1, 2, \ldots, 30\}\)
with \(x < y < z\) satisfy \(y - x \ge 4\), \(z - y \ge 4\), and \(x + y + z\) divisible by \(3\)?"
Choices (in this order, lettered A–E): 680, 736, 848, 981, 1360.

Hook pattern: **real-world setup** (one story line: Ramona saving seats). It makes no size claim, rules out no choice and
names no method (never say or show "squeeze", "shift" or "24" before sol1-squeeze).

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (question L2–L3 at the latest; choices row may be on the card
  from question L1 and get highlighted as they are read in L5–L6).
- Never show 680, a ✓ on choice A, "168", "512" or a green highlight before sol1-count L4. The 168 appears at sol1-count L1,
  512 at L2. Reveal (sol1-count L4): chime at the END of the line, choice A chip turns success green `#21c45d`.
- Never show "1 to 24", "24", "−3", "−6" or any pile before sol1-squeeze. No pile colors before sol1-piles.
- Never show the variant answer 276, its "18", "6 per pile", 60 or 216 before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: numbers on screen in a line = numbers spoken in it (exceptions listed per scene). Every spoken result stays
  on screen ≥ 2 s.
- No "mod", no "≡". Write "remainder", "+", "×", "−", "=". Use `\dbinom{8}{3}` or write "8 choose 3" as text; if KaTeX,
  rows ≥ 56 px, never `\tfrac`. No chained equations (`3 × 56 = 168 + 512 = 680` is forbidden: two rows).
- Trap cards use error red `#ef4343`; correct counts `#21c45d`. Math text ≥ 48 px.

## Pile colors (used from sol1-piles on)
- remainder 0 pile: violet `#7b61ff` — 3, 6, 9, 12, 15, 18, 21, 24
- remainder 1 pile: green `#0cc281` — 1, 4, 7, 10, 13, 16, 19, 22
- remainder 2 pile: amber `#f59e0b` — 2, 5, 8, 11, 14, 17, 20, 23

## Shared visual: the seat row
A row of 30 small numbered seat tiles (rounded squares ~54 px wide, 6 px gap → 30×60 = 1800 px, x from 60 to 1860,
y ≈ 300 in intro). Picked seats: filled `#0cc281` with white number, a small person/pin icon above. Gaps between picked
seats: a bracket under the row labelled with the gap. Uniform spacing (no length is a ruler here, no off-scale concern).
Example set everywhere before the squeeze: seats **4, 8, 27** (sum 39, valid; it does not hint the answer).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the seat row (1..30) with seats 4, 8, 27 picked and "Ramona" name tag above the row. Bracket "≥ 4" between 4 and
8 and between 8 and 27 appears on "at least four apart". Numbers on screen: 1–30 seat numbers (labels), 4.

### question, 6 lines
Seat row slides to top (y ≈ 130, scale 0.8). Prompt card (verbatim bank prompt, KaTeX) appears on L1 with the A–E choice
row under it (by ~8 s).
- L2: highlight "x < y < z" and "{1, 2, …, 30}".
- L3: highlight "y − x ≥ 4", "z − y ≥ 4" and "divisible by 3".
- L4: pulse "How many".
- L5–L6: each choice chip lights as read: A 680, B 736, C 848, D 981, E 1360 (neutral color, no tick).

### asked, 2 lines
Seat row back to center; card shrinks right.
- L1: labels x, y, z appear over seats 4, 8, 27 (small to big).
- L2: bracket between 4 and 8 reads "4 apart ✓ allowed"; then a chip "total: multiple of 3" (do NOT show the total 39
  here, it is unsaid). Numbers: 4, 8, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choices visible, calm.

### sol1-squeeze (chapter "Solution 1: squeeze out the gaps"), 7 lines
Two rows: top row 1..30 (y ≈ 260), the squeezed row will appear below (y ≈ 560).
- L1: gap brackets pulse red-ish (they're "the hard part").
- L2: x stays; y's token slides LEFT by 3 seats ("−3" label), z's token slides left by 6 ("−6"). Animate seat by seat
  (step, not a smooth tween through between-seats). Numbers: 3, 6.
- L3: gap brackets shrink: "≥ 4" → "≥ 1". The bottom row appears with only seats 1..24 (seats 25–30 fade out grey from the
  top row's right end, labelled "z ≤ 30 → z − 6 ≤ 24"). Numbers: 3, 1, 30, 24.
- L4: example: top row 4, 8, 27 → bottom row 4, 5, 21 with arrows (8 → 5, 27 → 21). Numbers: 4, 8, 27, 5, 21.
- L5: arrows reverse (bottom → top) for the same example, then a caption chip "any 3 of 1–24 ↔ one good set". Numbers: 1, 24.
- L6: equation row: `3 + 6 = 9` and `9 = 3 × 3` chip "multiple of 3" (two rows, not chained). Numbers: 3, 6, 9.
- L7: row `4 + 8 + 27 = 39` above `4 + 5 + 21 = 30`, both tagged "multiple of 3" in green. Numbers: 39, 30, 3
  (the addends 4, 8, 27, 4, 5, 21 are already on screen from L4).

### sol1-piles, 4 lines
Three pile columns (colors above), each 8 number chips stacked, centered at x ≈ 560 / 960 / 1360, header "remainder 0/1/2".
- L1: the 24 seats of the bottom row fly into their pile, one pile at a time (step by step, no simultaneous pop).
  Header "8 each". Numbers: 24, 0, 1, 2, 8.
- L2: mix chips (three colored dots each) on the right: ●●● violet ✓, ●●● green ✓, ●●● amber ✓. Dots only.
- L3: chip ● ● ● one of each color ✓ with `0 + 1 + 2 = 3`. Numbers: 0, 1, 2, 3.
- L4: six chips of "two same + one other" color dots (VV G, VV A, GG V, GG A, AA V, AA G), each gets a red ✗ in turn.
  No digits on these chips. Number spoken: 6 → show "6 mixes" label.

### sol1-count, 4 lines
- L1: `\dbinom{8}{3} = 56` under one pile, then `3 × 56 = 168` (second row). Numbers: 8, 3, 56, 168.
- L2: `8 × 8 × 8 = 512` with one chip lifted from each pile. Numbers: 8, 512.
- L3: `168 + 512 = ?` Numbers: 168, 512.
- L4: `= 680` lands, choice A chip ✓ green, chime at line END. Answer card stays ≥ 2 s.

### sol2 (chapter "Solution 2: count the misses"), 7 lines
- L1: `\dbinom{24}{3} = 2024` "all squeezed sets". Numbers: 24, 3, 2024.
- L2: a miss chip: two dots same color + one other (red frame). Numbers: 2.
- L3: `3` ways (pile glows) and `\dbinom{8}{2} = 28`. Numbers: 3, 8, 28.
- L4: other two piles glow, `16`. Numbers: 16.
- L5: `3 × 28 × 16 = 1344` "misses". Numbers: 3, 28, 16, 1344.
- L6: `2024 − 1344 = 680` ✓ green. Numbers: 2024, 1344, 680.
- L7: small "use it: misses easy to count / quick check" card. No numbers.

### traps (chapter "Common traps"), 5 lines — each wrong choice chip turns red with its story card
- L1–L2: E 1360. Card: "gap rule skipped: 1 to 30, 10 per pile", rows `3 × 120` and `+ 1000` → `= 1360` (360 is unsaid,
  so show the single equation `3 × 120 + 1000 = 1360`). Numbers: 1360, 1, 30, 10,
  3, 120, 1000.
- L3: D 981. Card: z token slides only 3 (red "−3" instead of "−6"), row ends at 27, "9 per pile". Numbers: 981, 3, 27, 9.
- L4: C 848. Card `336 + 512 = 848`, the 168 chip shown doubled ("× 2" not spoken → show the 168 chip twice instead).
  Numbers: 848, 336, 512.
- L5: B 736. A fourth grey pile appears with a "?" and gets crossed out; `224 + 512 = 736`; "only 3 piles". Numbers:
  736, 4, 224, 512, 3.

### variant (chapter "Your turn"), 2 lines
Fresh seat row 1..30 with "≥ 7" brackets (example picks 2, 9, 16; do NOT show their total). Question card:
"Same rules: 1 to 30, x + y + z divisible by 3, but y − x ≥ 7 and z − y ≥ 7. How many sets?" No choices.
- L1: numbers 1, 30, 3. L2: numbers 7.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer (chapter "Your turn: the answer"), 5 lines
- L1: y slides −6, z slides −12 (step), rows `6 + 12 = 18`, "multiple of 3". Numbers: 6, 12, 18, 3.
- L2: row 1..18, three piles of 6. Numbers: 1, 18, 6.
- L3: `\dbinom{6}{3} = 20`, `3 × 20 = 60`; `6 × 6 × 6 = 216` (shown as `6³ = 216` is fine). Numbers: 6, 3, 20, 60, 216.
- L4: `60 + 216 = ?`.
- L5: `= 276` green, chime at line END, stays ≥ 2 s.

### recap (chapter "Recap"), 3 lines
- L1: the squeeze arrows (−3, −6) over the two rows, chip "slide by multiples of 3 → remainder stays". Numbers: 3.
- L2: the two winning mix chips (●●● same pile, ●●● one of each). Numbers: 3.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Leave room to squeeze!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook (96 px): **"Seats Spaced Out?"**. Figure: the seat row, big (about 15 seats visible is fine,
e.g. 1..15 with 3 picked 3, 8, 13 and "≥ 4" brackets), plus a small "÷ 3" badge. No answer, no choices, no captions.

## Title / thumb pairs (picked: #1)
1. "3 Numbers 4 Apart, Sum Divisible by 3 | AMC 10 Counting" / "Seats Spaced Out?" — picked: numbers from the problem,
   matches searches "sum divisible by 3 subsets", "AMC 10 counting gaps"; beats #2 because "Numbers" + "Sum" are what parents type.
2. "3 Seats, 4 Apart, Total Divisible by 3? | AMC 10 Counting" / "Leave a Gap?"
3. "Pick 3 of 1 to 30, Gaps of 4+, Sum ÷ 3 | AMC 10 Counting" / "Room Between?"
4. "Gaps of 4+, Sum Divisible by 3: How Many? | AMC 10 Counting" (too long) / "Seats Spaced Out?"
5. "x, y, z at Least 4 Apart, Sum Divisible by 3 | AMC 10 Counting" (62, too long) / "Ramona's Seats?"
