# Builder brief: 2026-12-01-factorial-sum-forever

Question `amc_practice_amc10_mock_test_template:c4-080`. Answer **C = 2**. Variant answer **5/2**.
60 narration lines (at the limit: do not add lines). Hook pattern: real-world setup (juice poured forever). Sign-off: "Happy solving!".
`verify.py` asserts every number below (partial sums, gaps, squeeze bounds, split identity, survivors, traps, variant).
Choices (KaTeX `\dfrac`, ≥ 48 px): A 3/2, B 5/3, C 2, D 5/2, E 3.
Prompt (KaTeX): `\sum_{k=1}^{\infty}\dfrac{k^2+k-1}{(k+1)!}=\dfrac{1}{2!}+\dfrac{5}{3!}+\dfrac{11}{4!}+\dfrac{19}{5!}+\cdots`
Never show 2 (or a level/mark near 2) before the reveal lines (sol1-squeeze L6, sol2-cancel L4).

## Shared visuals
- **Jug** (intro only): a simple glass jug, NO scale marks or numbers on it (marks would hint the answer). Three pours fall in,
  each labelled with its fraction chip `\dfrac12`, `\dfrac56`, `\dfrac{11}{24}`; the juice level rises in proportion (0.5, 1.33, 1.79 of a
  "2.6-cup" jug height, so it ends ~69% full, not visibly "at a line"). A fourth, thinner trickle keeps going (loop) with "…" .
- **Row stack** (sol2, variant-answer, thumb): one row per term, pieces in fixed columns so cancelling partners line up vertically:
  ```
  row 1:  +1/0!            − 1/2!
  row 2:         +1/1!            − 1/3!
  row 3:  (+1/2!)                         − 1/4!
  row 4:                (+1/3!)                  − 1/5!
  ```
  Better layout: put each piece in the column of its factorial: columns 0!,1!,2!,3!,4!,5!,6! (x = 260 + 220·j). Row k has a green
  "+1/(k−1)!" in column k−1 and a red "−1/(k+1)!" in column k+1. Rows at y = 300 + 110·(k−1), k = 1..5, then "⋮".
  Then every column j ≥ 2 holds one minus (row j−1) and one plus (row j+1): two rows apart. Columns 0! and 1! hold only a plus.

## Scenes
- **intro** (chapter "The question"): jug on screen from frame 0. L0: three pours land one by one on "half a cup", "five sixths",
  "eleven twenty-fourths" with their chips. L1: trickle continues, a big "?" over the jug ("How much in the end?").
- **question**: full question card (prompt KaTeX + choice row) by ~8 s; jug shrinks to a corner icon. L2: highlight the general term
  `\dfrac{k^2+k-1}{(k+1)!}`. L3: highlight the four expanded terms one by one. L4: choice row A–E pops in left to right.
- **asked**: L0 a card `4! = 4\cdot3\cdot2\cdot1 = 24`. L1 two small arrows/labels under the expanded terms: tops `1, 5, 11, 19` (green "slow"),
  bottoms `2, 6, 24, 120` (red "explode"); goal pill "exact total".
- **try1**: pause card, `<Countdown seconds={5}>`, question + choices still visible.
- **sol1-table** (chapter "Solution 1: add and watch the gap"): a 3-column table "terms added | total | gap to 2" — the third column header
  appears only on L4. Rows: L1 `\dfrac12+\dfrac56=\dfrac43`; L2 `+\dfrac{11}{24}\to\dfrac{43}{24}`; L3 `+\dfrac{19}{120}\to\dfrac{39}{20}`
  (also show the row for 1 term: total `\dfrac12`, on L0). Optional: a horizontal number line 0..3 with ticks 1, 2, 3 and a dot moving to each
  total (1/2, 4/3, 43/24, 39/20) — step, don't tween past values. L4: tick at 2 highlighted, gap column header appears.
- **sol1-gaps**: L0 gap column fills: `\dfrac32, \dfrac23, \dfrac5{24}, \dfrac1{20}`. L1 next to 2/3 write `=\dfrac1{2!}+\dfrac1{3!}` (show
  `\tfrac12+\tfrac16`). L2 next to 5/24: `=\dfrac1{3!}+\dfrac1{4!}`. L3 next to 1/20: `=\dfrac1{4!}+\dfrac1{5!}`. (3/2 = 1/1! + 1/2! may be shown
  faintly on L1 too; verified.) Colour the two factorials in each row the same pair colour so the "slide by one" pattern pops. L4: the gap
  column shrinks/fades toward 0; arrow on the number line toward the tick at 2 (dot stays at 39/20, does not reach 2 yet).
- **sol1-squeeze**: L0 card: ratio of tops `\dfrac{19}{11} < 2` (term 3 → term 4); L1 bottoms `\times 5, \times 6, \times 7,\dots`, result
  `\text{next term} < \tfrac12\,\text{this term}`. L2 `\dfrac{29}{720} < \dfrac1{20}` (fifth term) and halving bars: one bar of length t5,
  then 1/2, 1/4, 1/8 … stacking to under 2·t5. L3 `\text{rest} < \dfrac1{10}`. L4 number line zoom: shaded window from 39/20 to 41/20
  (1.95 to 2.05) with the five choices as dots: 3/2, 5/3 left of the window, 5/2, 3 right of it, and 2 inside — keep the "2" dot unlabelled/grey
  until L5. L5–L6: the dot inside turns green, Answer badge "C  2" with chime at END of L6.
- **sol2-split** (chapter "Solution 2: split and cancel"): equation rows on a right panel, one per line:
  L1 `k^2+k-1 = k(k+1) - 1`; L2 `\dfrac{k(k+1)}{(k+1)!} - \dfrac{1}{(k+1)!}`; L3 `(k+1)! = (k+1)\cdot k\cdot (k-1)!`;
  L4 strike (`\cancel`) BOTH `(k+1)` and `k` top and bottom → `\dfrac{1}{(k-1)!}`; L5 boxed `\dfrac{1}{(k-1)!} - \dfrac{1}{(k+1)!}`;
  L6 `k=2:\ \dfrac1{1!}-\dfrac1{3!} = 1-\dfrac16 = \dfrac56` ✓; L7 `0! = 1` chip, `k=1:\ \dfrac1{0!}-\dfrac1{2!} = 1-\dfrac12=\dfrac12` ✓.
- **sol2-cancel**: the row stack (above), rows 1–5 drawn on L0. L0: a curved arrow from row 1's `−1/2!` down to row 3's `+1/2!`, both fade/strike.
  L1: the same arrow for every column ≥ 2 (rows 2↔4, 3↔5, …) one after another, label "two apart" on the arrows; a faint "not next door"
  cross on a row-1→row-2 arrow. L2: highlight (green box) `+1/0!` and `+1/1!` in rows 1–2. L3: the trailing unmatched minus pieces at the bottom
  (`−1/5!`, `−1/6!` for 5 rows) fade to 0 with "→ 0". L4: `1 + 1 = 2`, Answer badge "C  2", chime at end of line.
  L5: show the two trailing minus pieces next to the Solution-1 gap `\dfrac1{4!}+\dfrac1{5!}` (for 4 rows: the unmatched minus pieces are
  `−1/4!`, `−1/5!`, matching gap after 4 terms, verified). L6: tip card "factorials on the bottom → split the top".
- **traps** (chapter "Common traps"): trap cards (red `#ef4343` border), one per choice:
  L0–L1 D: `1 + 1 + \dfrac12 = \dfrac52` with the row-stack leftovers `1/0!, 1/1!, 1/2!` — the third crossed out (1/2! is cancelled by row 1's minus).
  L2–L3 A and B: number line, dots at 3/2 and 5/3, partial-sum dot at 43/24 already to the right of both (3/2 = 1.5, 5/3 ≈ 1.67, 43/24 ≈ 1.79);
  all terms positive so the sum only grows.
  L4 E: dot at 3, the squeeze ceiling 41/20 drawn as a wall left of it.
- **variant** (chapter "Your turn: three apart"): card `\sum_{k=1}^{\infty}\dfrac{k(k+1)(k+2)-1}{(k+2)!} = \dfrac{5}{3!}+\dfrac{23}{4!}+\dfrac{59}{5!}+\cdots`
  L0 highlight `(k+2)!`; L1 highlight the top; L2 the expanded terms 5/3!, 23/4! (59/5! may be shown on screen with "+⋯").
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-answer** (chapter "Three apart: the answer"): L0 `\dfrac{1}{(k-1)!} - \dfrac{1}{(k+2)!}`; L1 a small row stack (columns 0!..5!, 4 rows,
  row k: plus in column k−1, minus in column k+2) with arrows labelled "three apart"; L2 green boxes on `1/0!, 1/1!, 1/2!`;
  L3 `1 + 1 + \dfrac12`; L4 answer badge `\dfrac52` (chime at end). L5 a callback chip: "Choice D before: trap. Here: right!"
- **recap** (chapter "Recap"): L0 `\dfrac{1}{(k-1)!}-\dfrac{1}{(k+1)!}` card "split → telescope"; L1 "cancel n apart → n leftovers" with two
  mini examples (two apart → 2, three apart → 3). L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb
Chip "AMC 10 Practice". Hook (96 px): **"Where Does It Land?"** (shares no word with the title).
Figure: the series `\dfrac{1}{2!}+\dfrac{5}{3!}+\dfrac{11}{4!}+\cdots` big on top, under it 3 rows of the row stack with one bold curved
"two apart" cancel arrow (red minus → green plus) — no `1+1`, no 2, no choices.

## Title choice (meta.json)
Chosen: "1/2! + 5/3! + 11/4! + ⋯ = ? | AMC 10 Factorial Series" + thumb "Where Does It Land?". Runner-up "Infinite Factorial Sum: Think It's 5/2?"
lost: the series itself is the stronger hook and carries the search words (factorial series, infinite sum); the trap is saved for the video.
