# Builder brief: 2026-12-24-five-ways-square-gap

Question `amc_practice_amc10_number_theory_template:c2-063` (AMC 10, level 4). Smallest positive integer that is a² − b² (a, b positive
integers) in exactly 5 ways. Choices A 48, B 96, C 192, D 240, E 405. Answer **192 = choice C**. Variant (exactly 3 ways) = **45**.
58 lines. `verify.py` asserts every number below.
Hook pattern: **trap-first**, as assigned (48). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

Nearest sibling: `2026-12-01-square-gap-two-ways` (how many n in 1..100 have exactly two ways, counted on a hundred chart). It shares the
factor-pair idea, but it asks for a count in a range. Here the work is the reverse: build the SMALLEST number from its factor count, then
compare families. Kept as not a duplicate. Don't reuse its hundred chart or gap rows.

Title: "Think It's 48? Difference of Squares | AMC 10 Number Theory" (59). Thumb hook: **"Only 5 Ways?"**
Pairs considered: this one; "Not 48! Smallest Number, 5 Ways | AMC 10 Number Theory" + "Square − Square"; "405 Works, But It's Not Smallest | AMC 10" +
"Go Lower?"; "Cut a Corner Off a Square | AMC 10 Number Theory" + "How Many Ways?"; "Two Bad Pairs Ruin 48 | AMC 10 Factors" + "Which Two?".
The winner beats "Not 48! Smallest Number, 5 Ways" because it names the trap AND holds the search words "difference of squares".

Line numbers below are 0-based (as in `at(scene, i)`).

## Global rules
- Colours: a − b (smaller factor) = green `#0cc281`; a + b (bigger factor) = purple `#7b61ff`; mixed pairs / traps = red `#ef4343`;
  surviving pairs get a `#21c45d` check. Keep these all video.
- **Pair list** = one component used everywhere: rows "d × e", smaller factor left, in increasing order. A mixed row gets a red strike and an
  "odd × even" tag. A surviving row gets a check. Reuse it for 48, 96, 192, 240, 405, 45.
- KaTeX a, b, n in italics. Digits ≥ 48 px on stage, exponents readable. Stage above y ≈ 860.
- A "way" = one pair (a, b). A "tie" = two equal factors (b = 0). Never call a tie a way.
- **Never before the line:**
  - 192 appears only as an unmarked choice until `sol1-climb` L2. No green or "C" highlight on it before `sol1-climb` L4.
    No `4 × 48` before `sol2-finish` L0.
  - "3 ways" for 48 not before `sol1-48` L6. The intro says only "5 factor pairs".
  - 405 = 3⁴·5 not before `sol2-finish` L1. 240's count (6) only in `traps` L2.
  - Variant: no 45 before `variant-solve` L2, and nothing marks 48 as wrong there before L4.
  - `sol1-key` never lists the other pairs of 48.
- Captions are overridden in `narration.json` (key = line text). If a line is reworded for TTS, reword its key too.
- The bank has no figure.

## Scenes
**intro** (frame 0 has the figure): big "48" at left; at right the plain pair list 1 × 48, 2 × 24, 3 × 16, 4 × 12, 6 × 8, no strikes.
L0: red X stamps on 48. L1: pill "5 factor pairs", then "?" beside the list.

**question**: full prompt card from the scene's first frame: "What is the smallest positive integer that can be written as \(a^2-b^2\), with \(a\)
and \(b\) positive integers, in exactly \(5\) different ways?" L0 highlights "smallest", L1 "a² − b²" then "exactly 5". L2: choice row,
each chip pulses as it is read, none stays lit. L3 name line.

**asked**: L0 `8² − 4² = 64 − 16 = 48` with labels a = 8, b = 4. L1: "way 1 for 48" badge; goal pill "smallest n with exactly 5 ways".

**try1**: calm pause card, question + choices visible, `<Countdown seconds={5}>`.

**sol1-key** (chapter): unit-square figure, cell u = 56 px, y up. Shape = 8 × 8 square minus its top-right 4 × 4 corner.
- L0: the 8 × 8 square on x 0..8, y 0..8; cells x 4..8, y 4..8 fade to a dashed outline labelled 4². Side labels 8. `8² − 4²`.
  Put the origin at px (200, 780), so the final 4 × 12 strip ends at x = 872, and equations use x ≥ 960.
- L1: top block (x 0..4, y 4..8) gets a cut line on y = 4, lifts, and slides to x 8..12, y 0..4 (pure translation, step path: right, then down).
  Result: strip x 0..12, y 0..4, labels 4 and 12, "still 48 squares".
- L2: `4 = 8 − 4` in green on the short side, `12 = 8 + 4` in purple on the long side, then `4 × 12 = 48`.
- L3: boxed `a² − b² = (a − b)(a + b)`; small check row under it `a² + ab − ab − b²` with ab − ab struck (this is the "always").
- L4: `n = (a − b) × (a + b)` with tags "smaller" and "bigger" (bigger, because b is positive).

**sol1-48**: pair list of 48 at left; number-line panel at right (x 900..1820).
- L0: list appears, "a, b whole?" header.
- L1: row 2 × 24 lights. Number line 0..26 to scale, dots at 2 (green, "a − b") and 24 (purple, "a + b"), middle dot 13 labelled a.
  Side row `(2 + 24) ÷ 2 = 13`.
- L2: two equal arrows of 11 from 13 to 2 and 13 to 24, labelled b. Then `13² − 11² = 169 − 121 = 48` and a check on the row.
- L3: row 1 × 48. New number line 0..50, dots at 1 and 48, middle 24½ in red, "not whole".
- L4: rule card "odd + odd = even, even + even = even → middle is whole; odd + even = odd → it isn't".
- L5: 1 × 48 and 3 × 16 struck in red, tag "odd × even".
- L6: checks on 2 × 24, 4 × 12, 6 × 8 (small side notes 13² − 11², 8² − 4², 7² − 1²); badge "48: 3 ways, not 5".

**sol1-climb**: two columns, 96 then 192; small finished "48 → 3 ways" chip top left.
- L0: 1 × 96, 2 × 48, 3 × 32, 4 × 24, 6 × 16, 8 × 12. L1: strike 1 × 96, 3 × 32; "96 → 4 ways".
- L2: 1 × 192, 2 × 96, 3 × 64, 4 × 48, 6 × 32, 8 × 24, 12 × 16; strike the 1st and 3rd on "mixed".
- L3: checks tick down the other five, "5 ways". Choice row 48 (3), 96 (4), then the third chip pulses; note "choices in increasing order".
- L4: choice C goes green, Answer chime at line END. The strong motion beat. Then show the five ways in small rows:
  49² − 47², 26² − 22², 19² − 13², 16² − 8², 14² − 2².

**sol2-families** (chapter): three lanes. Lane titles "odd", "2 more than a multiple of 4", "multiple of 4".
- L0: choice row fades out, three empty lanes. L1: odd lane, example 15: 1 × 15, 3 × 5, both checked, "every pair works".
- L2: lane two with 6, 10, 14. L3: 6 → 1 × 6, 2 × 3; 10 → 1 × 10, 2 × 5; all struck; lane stamped "0 ways".
  Small reason: `n = 2 × odd`, "only one 2 to share".
- L4: lane three, example 48: 4 × 12 = (2·2) × (2·6); the two 2s lift out as one "4". Small reason: "n is even, so odd × odd is out".
- L5: `n = 4 × (n/4)`; `48/4 = 12`: pairs 1 × 12, 2 × 6, 3 × 4 beside 2 × 24, 4 × 12, 6 × 8 with "×2 each" arrows. Highlight 1 × 12 and 3 × 4 as mixed and fine.
- L6: `144 = 12 × 12`, `144/4 = 36 = 6 × 6` greyed, "tie: a = 12, b = 0 ✗".

**sol2-count**:
- L0: five pair slots → "5 × 2 = 10 factors", and a sixth lone slot "tie: +1 → 11". Heading "odd family: n itself; multiples of 4: n/4".
- L1: `48 = 2⁴ × 3`, tiles 2 2 2 2 3.
- L2–L3: factor table that fills: columns 2⁰..2⁴. L2 row "no 3": 1, 2, 4, 8, 16. L3 row "one 3": 3, 6, 12, 24, 48. Then `5 × 2 = 10`.
- L4: `10 = 5 × 2 → p⁴ × q`, `10 = 10 → p⁹` (exponent + 1 = options). Example `2⁹ = 512`.
- L5: `11 = 11 → p¹⁰`, `2¹⁰ = 1024`.
- L6: compare chips `2⁴ × 3 = 48`, `3⁴ × 2 = 162`, `512`, `1024`; 48 glows. Tip "small prime gets the big exponent".

**sol2-finish**:
- L0: lane three: `n/4 = 48`, then `n = 4 × 48 = 192`. L1: odd lane: `3⁴ × 5 = 81 × 5 = 405`. Middle lane stays "none".
- L2: `192 < 405`, 192 chip green, "same answer"; bar of 192 cut into four equal 48s.
- L3: two tip cards: "Choices? Test them." / "No choices? Build it."

**traps** (chapter): one red card per choice, all rows visible at size.
- L0 A 48: `5 pairs − 2 mixed = 3 ways` with 1 × 48 and 3 × 16 struck.
- L1 B 96: `2 × 48 = 96` struck, `4 × 48` beside it; "both factors give back a 2"; `96: 6 − 2 = 4 ways`.
- L2 D 240: `5 × 48 = 240`; pairs `10 − 4 mixed = 6 ways` (mixed: 1 × 240, 3 × 80, 5 × 48, 15 × 16).
- L3 E 405: 1 × 405, 3 × 135, 5 × 81, 9 × 45, 15 × 27, five checks; then `192 < 405`.

**variant** (chapter): card "What is the smallest positive integer that can be written as \(a^2-b^2\), with \(a\) and \(b\) positive integers, in exactly
\(3\) different ways?" with 3 highlighted. No choices.

**try2**: pause card, variant visible, `<Countdown seconds={5}>`. Three empty family lanes as a hint.

**variant-solve**: the three lanes again.
- L0: "3 pairs → 6 factors (or 7 with a tie)", `6 = 3 × 2 → p² × q`.
- L1: multiples-of-4 lane: `2² × 3 = 12`, `4 × 12 = 48`. L2: odd lane: `3² × 5 = 45`.
- L3: 1 × 45, 3 × 15, 5 × 9 with checks (small: 23² − 22², 9² − 6², 7² − 2²). L4: `45 < 48`, 45 green, Answer chime at line END.

**recap** (chapter): L0 boxed `n = (a − b)(a + b)` with "odd × odd or even × even". L1 the three lanes as icons: "n / none / n over 4", then "compare".
L2 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook on two lines at 96 px: "Only" / "5 Ways?" ("5 Ways?" in red). Figure on the right, big: one green square with its
top-right corner square missing (dashed red outline). Big square side 460 px, missing corner 200 px (not half, so it isn't the 8 and 4 example).
Labels a² on the green part's lower left and b² in the hole, with a white "−" between them on the diagonal. No numbers, so nothing leaks. It must read at 0.25 scale.

## Packaging
`videos/2026-12-24-five-ways-square-gap/meta.json` is written, `"mp4": "pending"`. Replace the line `CHAPTERS` in the description with the lines from `tts.py`.
