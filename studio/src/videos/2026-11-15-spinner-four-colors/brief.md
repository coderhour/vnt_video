# Builder brief: 2026-11-15-spinner-four-colors

Contract: `narration.json` + `verify.py` (re-run `python3 verify.py` after any reword). Don't change any maths or meaning.
Question: bank `amc_practice_amc8_counting_template:c1-736` (has a figure). AMC 8-style, Level 5.
Hook pattern = real-world setup (Leo painting a game-night spinner). 60 lines (~6:45).
Copy structure from `2026-11-15-marbles-red-ahead` / `2026-11-15-sat-median-doubling` (newest layout) and
`2026-10-29-dot-grid-squares` (counting visuals).

## The figure (bank SVG, scale it up)
Bank: viewBox 220×220, circle c = (110,110), r = 90, two diagonal cuts making an X (lines from the center to
(46.4,46.4), (173.6,46.4), (173.6,173.6), (46.4,173.6)). So the four parts are wedges named by position:
- **top** `M110,110 L46.4,46.4 A90,90 0 0 1 173.6,46.4 Z`
- **right** `M110,110 L173.6,46.4 A90,90 0 0 1 173.6,173.6 Z`
- **bottom** `M110,110 L173.6,173.6 A90,90 0 0 1 46.4,173.6 Z`
- **left** `M110,110 L46.4,173.6 A90,90 0 0 1 46.4,46.4 Z`
Draw at ~3× (r ≈ 270 px) as a `Spinner` component taking `colors: [top,right,bottom,left]` (null = white / "?").
A small spinner arrow/pointer at the center makes it read as a spinner (keep it out of the wedges' paint).
Borders (ring): top–right, right–bottom, bottom–left, left–top. Top/bottom and left/right meet ONLY at the center point.

**Paints** (4, none of them the trap red `#ef4343` or success green `#21c45d`): yellow `#f5b301`, blue `#3b82f6`,
purple `#7b61ff`, pink `#ec4899`. Colour-blind safety: each paint also has a small white symbol drawn in the wedge
(● ▲ ■ ◆). A paint tray of 4 swatches (with the symbols) sits beside the spinner whenever painting is shown.
Variant uses only the first 3 paints. Fractions with `\dfrac`, ≥ 48 px. Every spoken product = a KaTeX row on screen.

## THE ANSWER LEAK (most important)
- No 84, no 21/64, no highlighted choice C before sol1-cases L11. (36 on L5, 48 on L8, 84 on L9, 84/256 on L10, 21/64 + C on L11.)
- No "good"/✓ verdict on any intro/question demo paint job that would let a kid count; a clash ✗ on a bad demo is fine.
- Variant: no 81 before variant-sol L1, no 12/6/18/2/9 before their lines.
- Thumb: no numbers at all (no 84, no 21/64, no choice row).

## Scenes (key visuals per line)
- **intro** (frame 0, figure on screen at once): big blank spinner + paint tray, a tiny "game night" tag (dice icon ok).
  L1: the four wedges fill one by one with random paints (seeded), e.g. top yellow, right blue, bottom yellow, left blue
  (a valid one: don't mark it). L2: repaint once to top yellow, right yellow, … and flash a red ✗ on the top–right border
  "neighbors match" — then a big "P(no neighbors match) = ?".
- **question**: full prompt card + choices by ~8 s; spinner shrinks to the left (blank again, the bank figure look).
  Prompt: "A spinner is cut into 4 equal parts, as shown. Each part is painted one of 4 colors at random, each color equally
  likely. What is the probability that no two parts that share a border are the same color?"
  Choices: A `\dfrac{3}{32}` B `\dfrac{81}{256}` C `\dfrac{21}{64}` D `\dfrac{27}{64}` E `\dfrac{3}{4}`. Answer **C**.
  L5 highlights A, B in turn; L6 C, D, E (all neutral). L7 "Hi, I'm Vantee." nothing new.
- **asked**: L1 wedge labels "top", "right", "bottom", "left" (≥ 48 px, outside the circle). L2 the 4 borders (cut lines)
  glow green one by one; top's two borders (top–right, top–left) pulse. L3 a dot pulses at the center; tag "point ≠ border";
  a dashed grey double arrow top↔bottom "may match". L4 goal row "all 4 borders: different colors".
- **try1**: PauseCard, `Countdown seconds={5}`, prompt + choices visible.
- **sol1**: title "Split into cases". L1 blank spinner + tray. L2 a "4" chip on each wedge, row `4 \times 4 \times 4 \times 4 = 256`
  (256 appears on "two hundred fifty-six"). L3 tag "256 equal chances". L4 top and bottom outlined, question chip
  "top = bottom?" with two branch arrows "same" / "different".
- **sol1-cases**: two columns (Case 1 left, Case 2 right), each with its own small spinner.
  Case 1: L1 top + bottom both yellow, chip "4" on top, "1" on bottom ("copies"). L2 left gets chip "3" (yellow greyed in a
  mini tray: it must dodge just one colour). L3 right gets "3". L4 dashed grey line between left and right with "don't touch".
  L5 row `4 \times 3 \times 3 = 36` exactly as spoken (bottom's "1 way" stays as its chip, not in the row).
  Case 2: L6 top yellow, bottom blue, chips "4", "3". L7 left "2", right "2" (yellow + blue greyed in their mini trays).
  L8 row `4 \times 3 \times 2 \times 2 = 48`. L9 row `36 + 48 = 84` centered under both columns.
  L10 `\dfrac{84}{256}` then `\div 4` on top and bottom. L11 `= \dfrac{21}{64}` Answer chip + choice C highlight; chime at END.
- **sol2**: title "Unroll the ring". L1 a scissor/cut mark on the left–top border (the upper-left cut line). L2 animate the
  wedges sliding out into a row of 4 boxes left→right: top, right, bottom, left (keep each wedge's label).
  L3 arrows between neighbours in the row (3 arrows) "differ from the one before". L4 chips 4, 3, 3, 3 under the boxes.
  L5 row `4 \times 3 \times 3 \times 3 = 108`. L6 a curved red dashed arc from the last box (left) back to the first (top):
  "left touches top!". L7 example bad row: top yellow … left yellow, red ✗ on the arc. L8 in the bad row, bottom must avoid
  right and top: left shows "= top" (L8 only highlights bottom avoiding right and top). L9 chips "4, 3, 2" on top, right, bottom, then row `4 \times 3 \times 2 = 24` "bad rows".
  L10 row `108 - 24 = 84` + small "same answer" ✓ (no chime). L11 two badges "cases: small rings" / "unroll: bigger rings".
- **traps**: four cards, wrong value in red, fix underneath (all trap stories are "what you'd get if…").
  L1–L2 D: `\dfrac{108}{256} = \dfrac{27}{64}` red; the row with the missing red arc "left–top border forgotten".
  L3–L4 A: four wedges in four different paints; row `4 \times 3 \times 2 \times 1 = 24`, `\dfrac{24}{256} = \dfrac{3}{32}` red;
  fix: a spinner with top = bottom (yellow/blue/yellow/purple) and green ✓ "top and bottom may match".
  L5 B: four border chips each `\dfrac{3}{4}`, row `\left(\dfrac{3}{4}\right)^4 = \dfrac{81}{256}` red.
  L6 the unrolled row with its 3 arrows, each labelled `\dfrac{3}{4}`, row `\left(\dfrac{3}{4}\right)^3 = \dfrac{108}{256}` ✓
  (this is true; it ties to D). L7 the red closing arc (left → top) appears, tag "84 of 108 pass" — not ¾ (no 7/9 on screen).
  L8 E: only the top–right border glows, `\dfrac{3}{4}` red; then all 4 borders glow "4 borders to check".
- **variant**: card "Same spinner, only 3 colors. P(no neighbors match)?" + spinner + 3-paint tray. try2 PauseCard seconds=5.
- **variant-sol**: L1 row `3 \times 3 \times 3 \times 3 = 81`. L2 Case 1 spinner (top = bottom), row `3 \times 2 \times 2 = 12`.
  L3 Case 2 spinner (top ≠ bottom), row `3 \times 2 \times 1 \times 1 = 6`. L4 `12 + 6 = 18`.
  L5 `\dfrac{18}{81} = \dfrac{2}{9}` Answer chip, chime at END. L6 check row `3 \times 2 \times 2 \times 2 = 24`, `24 - 6 = 18` ✓
  (show the 24 and 6 as spoken: "twenty-four rows, minus six bad ones").
- **recap**: 2 rule rows ("Ring? Split: do opposite parts match?" / "Or unroll to a row, take away rows whose ends clash")
  + a small 2-column case spinner pair, then row "good ÷ all" on L3 and
  `<SignOff start={at(scene, 2, 0.1)} text="Keep spinning!" />` on the last line (line index 2).

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"No neighbors match?"** Figure: the big spinner, top yellow, right blue, left purple,
bottom white with a big "?" and the 4-paint tray beside it. NO numbers, no 21/64, no choice row.

## Packaging (write `videos/2026-11-15-spinner-four-colors/meta.json`)
- title: `AMC 8 Practice: Spinner Coloring Probability — No Neighbors Match?` (66 chars)
- description:
  ```
  AMC 8 practice problem on coloring probability, solved by splitting into cases and by unrolling the ring into a row (Level 5 of 5).
  A spinner has four equal parts, each painted one of four colors at random. What's the chance no two neighboring parts match?
  We split on whether the opposite parts match, then check it a second way by cutting the ring open into a row.
  Plus the traps behind every wrong choice, and a three-color variant to try yourself.

  CHAPTERS
  ```
  (replace the literal CHAPTERS line with the tts.py chapter list)
- pinned_comment: `A spinner is cut into 4 equal parts. Each part is painted one of 4 colors at random. What's the probability that no two parts sharing a border are the same color? Comment your answer before you watch the solution!`
- created `2026-11-15`, question_id `amc_practice_amc8_counting_template:c1-736`, posts `[]`, no `status`.
