# Review: 2026-12-14-beads-square-shares (Opus, independent)

Verdict: **FIXES 3 MUST + 5 NICE**. Math is correct.

## Checked and clean
- **Math**: re-solved blind. 720 = 2⁴·3²·5, so the share is a square divisor 2^a·3^b with a ∈ {0,2,4} and b ∈ {0,2}: 3·2 = 6 (C).
  The squares 1, 4, 9, 16, 36, 144 give d = 720, 180, 80, 45, 20, 5. The variant 1800 = 2³·3²·5² gives 2·2·2 = 8, and the squares
  1, 4, 9, 25, 36, 100, 225, 900 are right. `verify.py` passes. Every trap is true as spoken: A = 3, B (2³·3²·5) = 2·2 = 4,
  D = 2³ block moves, E = 30 divisors. The "quotient under 5" argument (bigger squares give 720, 360, 240, 180) holds.
- **No leak**: there are no 6 piles before the pause and no list of squares. The 6 and the ✓ on C come only on "Six!", with the chime at the line end.
  The variant shows no choices, and 8 and 2×2×2 come only on "Eight!". The 900 chip lands on "nine hundred" (frame 383 of 414).
- **Packaging**: the card and the full choice row are on screen at about 9 s (the intro is 6.9 s). The hook leaks nothing, and "Greta" is used in no other
  hooks.txt video. The title is 55 chars, hook first, and ends "| AMC 8 Number Theory". The thumb ("Which Divisors Work?") shares no word
  with the title, reads at phone size and shows no answer. The description passes the query test, ends "(Level 5 of 5)", and all 7 chapters are ≥ 18 s.
  `pinned_comment` is present, meta.json is valid, the runtime is 5:30 and `"mp4": "pending"` is set.
- **Near-twin** `2026-11-16-square-divisors-9-factorial`: no copied scenes or wording. This video uses dials and bead piles, the twin uses a table.

## Fixes
1. **MUST, kid test: sol1-list L4** ("Forty-nine, sixty-four, eighty-one, one hundred and one hundred twenty-one all fail.")
   gives no reason. A kid can't see why 64 or 81 fails, because 720's factorization hasn't been shown yet. Re-voice the line as:
   "Forty-nine, sixty-four, eighty-one, one hundred and one hundred twenty-one don't divide seven hundred twenty evenly. They all fail."
   Add a red tag at the end of the grey row: `<Label x={770} y={RYL(6) + 6} center={false} size={48} color={RED} start={w(3, 'divide')}>don't divide 720</Label>`,
   and keep the ✗ at x=700 on `w(3, 'fail')`. The tag ends at about x 1170, clear of the right panel, which starts at about x 1270.
2. **MUST, empty card: traps D L4**. The 16 | 9 | 5 "?" blocks pop on `w(3, 'blocks')`, the last word, so the big red D card is
   empty for about 3.5 s. Start the blocks' opacity and pop at `w(3, 'eight', 0, 6)`. Do the same for card A L1, which stays empty until "powers"
   (about 2.5 s): start the 2-dial at `w(0, 'three')`.
3. **MUST, shown ≠ said: traps D L6** "a share of four gets missed". The dashed ghost tile at `LX(7)` is empty. Put the number in it:
   give that div the child `4` (it already has fontSize 56 and color RED).
4. **NICE, reveal labels show for under 1 s** because each one starts on its line's last word and its `Win` ends at the next line:
   - trap A "forgot these": start it at `w(0, 'forget')`, not `'threes'`.
   - trap B "2 × 2 = 4" (the "= 4" shows for about 0.8 s): change the B2 `Win` `to={L3}` and `hdr('B', …, L3)` to `w(3, 'eight')`, and start D's
     header there too. The D blocks come after that (see item 2).
   - trap D "not a square" / "missing!": end the D `Win` and its labels at `w(6, 'thirty')`, not `L6`.
   - sol1-list L7 "not a square": start it at `w(6, 'none')`.
5. **NICE, trap D adds up wrong for a kid**: 8 − 1 + 1 is still 8, not 6. Reword L6 as "But shares like five or eighty aren't squares, and shares
   like four or thirty-six get missed." Fill a second red leaf with "80" (leaf k=6, at `w(5, 'eighty')`) and put "36" in a second
   dashed ghost tile under "missing!" (at `LX(6)`, y 640, start `w(5, 'thirty-six')`). Keep the ✗ labels at 48 px.
6. **NICE, pause cards (try1, try2)**: the prompt wraps as "… make 720/d a ⏎ perfect square?", which leaves "a" alone at the end of the line. Widen `QCard`
   from `w={1260}` to `w={1480}` in both pause scenes. The countdown circle spans about x 1670–1850, so they don't overlap.
7. **NICE, sol1-list row pitch**: `RYL = 225 + k*66` with 60 px KaTeX puts the rows nearly on top of each other (`720 ÷ 4 = 180` / `720 ÷ 9 = 80`).
   Use `RYL = (k) => 215 + k * 72`. The 144 row and its pile then end at about y 840, still above 860.
8. **NICE, KaTeX spacing**: `EqSplit` parts that start with `\times` render as unary operators, with no space before them ("2⁴ ×3² ×5" in sol2 L1,
   "8 ×9 ×10" in trap B, "2³ ×3² ×5²" in variant-answer). Prefix each one with `{}`: `T\`{}\times 3^2\``, `T\`{}\times 9\``, and so on.

## Fixed
1. done: sol1-list L4 re-voiced ("...don't divide 720 evenly. They all fail."), red "don't divide 720" tag added.
2. done: D blocks pop at 'eight'+6 frames; A card 2-dial starts at 'three'.
3. done: ghost tile at LX(7) shows 4.
4. done: A label at 'forget'; B/D windows and headers moved to 'eight'; D ends and E starts at 'thirty'; sol1-list "not a square" at 'none'.
5. done: L6 reworded ("shares like five or eighty aren't squares, and shares like four or thirty-six get missed"), leaf 80 and ghost 36 added.
6. done: pause QCards widened (1700 / 1780, one line); try2 countdown moved down to y=660 so its label clears the card.
7. done: RYL = 215 + k*72.
8. done: `{}` prefix on every EqSplit `\times` part.
Extra: voice re-checked (all lines match), name_check ok, words.json regenerated, meta.json chapter times updated (runtime now 5:34), all stills re-read.
