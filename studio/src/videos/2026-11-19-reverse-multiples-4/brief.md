# Builder brief: 2026-11-19-reverse-multiples-4

Question `amc_practice_amc8_mock_test_template:c2-134` (no bank figure; number theory / counting).
Answer **D = 40** (list of two-digit endings: 10 rows × 2 × 2; or odd/even middle: 20 + 20).
Variant (four-digit numbers, last digit not 0, number and reverse both multiples of 4) answer **400** (20 × 20).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: trap-first on 20 (choice B,
not adjacent to the answer 40). `caption_digits: true` (captions show digits, voice reads words). Watch the auto
captions where number words are DIGITS, not numbers: "a, b, c", "four or eight", "two or six", "one, three, five,
eight", "zero, eight, four" (asked L2) are digits (fine as 4, 8, ... / "0, 8, 4").

Choices (letters fixed): A `16`, B `20`, C `32`, D `40`, E `45`.
Prompt on screen (bank text): "For how many three-digit numbers whose last digit is not 0 are both the number and
the number with its digits reversed multiples of 4?"

## Global rules
- Never show 40 / "D" as the answer before `sol1-count` L4 (after the short pause). In sol1-count L3 show
  `10 × 2 × 2 =` with the result EMPTY until L4.
- Never show 400 or any variant working before `variant-answer`; 400 only on `variant-answer` L3 after the pause.
  In `variant-answer` L2 show `20 × 20 =` with the result empty until L3.
- 16 and 32 unavoidably sit in the ending table as the endings `12 16` / `32 36` (sol1-list L2–L3). Keep them small,
  inside the table, styled exactly like every other ending chip; never lift them out or style them like a count.
  The skipped-endings strip shows ONLY `60 80` (said) plus a `_0` pattern chip, never 20 or 40 (choices B, D).
- 20 appears as a correct part-count in sol2-count (after the reveal): fine. Before the reveal, 20 appears only
  as the red hook chip in intro. No running counter passing 16, 20, 32, 40, 45 before its line.
- No geometry, no lengths, no figure to measure: nothing needs to be drawn off-scale.
- Notation: plain digits, `×`, `+`, `÷`. No "mod", no "≡", no "!" . Write "leaves 2" / "= 28 + 2", not remainders notation.
- Colors: middle digit b always secondary `#7b61ff` (purple); end digits a and c primary `#0cc281` (green).
  Traps red `#ef4343`, answer success `#21c45d`. Strike-throughs strike the whole row, result included.
- Shown == said: the numbers listed per line must be on screen during that line.

## Central visuals
- **Digit tiles + flip:** three big tiles `a b c` (≥ 120 px), middle purple, ends green. The flip animation: the two
  end tiles swap places along arcs over/under the middle (the middle tile stays put) → `c b a`. Brackets under the
  last two tiles of each number label the endings: under `a b c` → "b c", under `c b a` → "b a". The middle tile
  is in both brackets (pulse it purple on sol1-test L3).
- **Ending table** (sol1): 10 rows, tens digit 0–9 on the left (purple cell), then the two endings as chips:
  `0 | 04 08`, `1 | 12 16`, `2 | 24 28`, `3 | 32 36`, `4 | 44 48`, `5 | 52 56`, `6 | 64 68`, `7 | 72 76`,
  `8 | 84 88`, `9 | 92 96`. Show the tens-0 row as `04 08` (two digits, so it reads as an ending). Two columns of
  5 rows if height is tight; must stay above y ≈ 860, chips ≥ 48 px.
  Skipped endings (sol1-list L1): grey struck chips `60 80` and a `_0` pattern chip beside the table.

## intro (1 line, ≤ 8 s, chapter "The question" at 0:00)
- From frame 0: the tiles `? ? ?` → flip → `? ? ?` (mystery digits), with a big red chip **"20?"** that gets a red X
  on "trap". Shown: 20. Nothing else (no size cue, no arrow up/down).

## question (4 lines)
- L0: FULL prompt card (bank text) on screen from L0's start, "AMC 8-style" chip. Highlight "last digit is not 0".
  Shown: 0 (in the prompt).
- L1: highlight "both", "reversed", "multiples of 4". Shown: 4.
- L2: choice row A–E: 16, 20, 32, 40, 45 (each pops on its word). Use `Choices`.
- L3 ("Hi, I'm Vantee."): question + choices stay; no extra text.

## asked (3 lines)
- L0: tiles `4 1 2` flip to `2 1 4`. Shown: 412, 214.
- L1: under 412: `4 × 103 = 412` green check; under 214: `214 ÷ 4 → leaves 2` red X; label "412 doesn't count".
  Shown: 412, 4, 103, 214, 4, 2.
- L2: tiles `4 8 0` flip to `0 8 4`; the leading 0 tile shakes red, label "not three-digit". Shown: 480, 0, 8, 4.

## try1 (pause, hold 5, `<Countdown seconds={5}>`): question + choices visible.

## sol1-test (4 lines, chapter "Solution 1: make a list")
- L0: card "Test for 4". No numbers.
- L1: `100 = 4 × 25`; then a number like `7|36` with the hundreds digit greyed: "only the last two digits".
  Keep it to `100 = 4 × 25` + greyed hundreds (if you show a sample number, use a non-choice one, e.g. 736, and do
  not say it; or show just `□ | □□` boxes). Shown: 100, 4, 25.
- L2: tiles `a b c` → flip → `c b a`, brackets "b c" under the number, "b a" under the reverse. No numbers.
- L3: both brackets glow; middle tile b pulses purple, label "b is in both!". Shown: 4 ("both multiples of 4" text).

## sol1-list (4 lines)
- L0: empty ending table appears, header "tens digit | endings". No numbers yet beyond the row labels (fade the
  row labels 0–9 in on this line).
- L1: strip of skipped chips `60`, `80`, `_0`, struck grey, "no zero at the end". Shown: 60, 80, 0.
- L2: rows 0, 1, 2 fill on their words: `04 08`, `12 16`, `24 28`. Shown: 0, 4, 8, 1, 12, 16, 2, 24, 28.
- L3: rows 3–9 fill quickly top to bottom, ending on `92 96` as said; then a "×2" badge on every row: "exactly two".
  Shown: 92, 96, 2.

## sol1-count (5 lines)
- L0: one row (row 5) lifts and highlights, purple tens cell; "10 rows" label. Shown: 10.
- L1: tiles `a b c`: c's tile picks from the row's two chips "2 choices", then a's tile "2 choices" (arrows from the
  same row). Shown: 2, 2.
- L2: row 5 `52 56`: tiles `2 5 6` (ending 56 bracketed) with a green check, then flip to `6 5 2` (ending 52
  bracketed) with a green check. Shown: 5, 52, 56, 256, 652.
- L3: row `10 × 2 × 2 =` (result empty). Shown: 10, 2, 2.
- L4: result **40** after the short pause, success green; choice D highlights; soft chime at END of line.
  Shown: 40, D.

## sol2 (5 lines, chapter "Solution 2: odd or even middle")
- L0: table splits into two colored groups: even tens rows (0, 2, 4, 6, 8) and odd tens rows (1, 3, 5, 7, 9).
  Shown: (the row labels, already there).
- L1: "even middle" panel: tens parts `0, 20, 40, 60, 80` with `40 = 4 × 10` highlighted, all with a green
  "multiple of 4" check. Shown: 40, 4, 10.
- L2: end-digit dial 1–9 (no 0): 4 and 8 light green; a 0 chip greyed "not allowed". Shown: 4, 8, 0.
- L3: "odd middle" panel: tens parts `10, 30, 50, 70, 90` each as `8 + 2`, `28 + 2`, `48 + 2`, `68 + 2`, `88 + 2`;
  `30 = 28 + 2` highlighted. Shown: 30, 28, 2.
- L4: dial: 2 and 6 light green; rows `2 + 2 = 4`, `6 + 2 = 8`. Shown: 2, 6, 4, 8.

## sol2-count (4 lines)
- L0: tiles `c b a`: bracket "b a" glows, the a tile gets the same rule ("even b → 4 or 8, odd b → 2 or 6").
  No new numbers (4, 8, 2, 6 already up).
- L1: `5 × 2 × 2 = 20` labelled "even middles 0–8". Shown: 5, 0, 8, 2, 2, 20.
- L2: `5 × 2 × 2 = 20` labelled "odd middles 1–9", then `20 + 20 = 40` green. Shown: 5, 1, 9, 20, 40.
- L3: two mini cards "Make a list" / "Odd or even middle" with "flipped digits → find the rule". No numbers.

## traps (7 lines, chapter "Common traps"), one red card per choice
- L0: B `20`: the even-middle box `5 × 2 × 2 = 20` alone; the odd-middle box greyed with "count too!". Shown: B, 20.
- L1: A `16`: middles `2 4 6 8` (0 struck), `4 × 4 = 16` with "4 end pairs" under the second 4. Shown: A, 16, 0, 4, 4.
- L2: tiles `4 0 4`, `404 = 4 × 101` green check; the struck 0 middle un-strikes. Shown: 404, 4, 101, 0.
- L3: C `32`: middle chips `1 2 3 4 5 6 7 8` ("1 through 8"). Shown: C, 32, 1, 8.
- L4: red-outlined 0 and 9 chips pop in at the two ends of the chip row, "missed!"; `8 × 4 = 32` ("8 middles × 4 end
  pairs"); then the row is struck red. Shown: 0, 9, 8, 4, 32.
- L5: E `45`: tiles `a b a` (both ends the same letter), label "reads the same both ways". Shown: E, 45.
- L6: `9 × 5 = 45` with "end digits 1–9" under 9 and "even middles" under 5, and a red "no test for 4!" tag;
  row struck red. Shown: 9, 1, 9, 5, 45, 4.

## variant (2 lines, chapter "Your turn: four digits")
- L0: card "Four digits!" with four tiles `? ? ? ?`, last tile "≠ 0". Shown: 0.
- L1: the variant prompt: "How many four-digit numbers whose last digit is not 0 are both the number and the number
  with its digits reversed multiples of 4?" Shown: 4, 0 (in the prompt).

## try2 (pause, hold 5, `<Countdown seconds={5}>`): variant card visible.

## variant-answer (4 lines)
- L0: tiles `a b c d` flip to `d c b a` (outer pair swaps, inner pair swaps). Brackets "c d" and "b a". No numbers.
- L1: the two brackets separate, "no shared digit!"; mini ending table (10 rows × 2) with `10 × 2 = 20 endings`.
  Shown: 10, 2, 20.
- L2: `20 × 20 =` (result empty), labels "c d" and "b a". Shown: 20, 20.
- L3: result **400** after the short pause, green, chime at END of line. Shown: 400.

## recap (4 lines, chapter "Recap")
- L0: rule card "Test for 4: last two digits only" with greyed hundreds box. Shown: 4 (and 2 in "two digits").
- L1: tiles `a b c` / `c b a` with the purple middle in both brackets: "sort by the middle digit". No numbers.
- L2: two-column rule card: "even middle → ends 4 or 8", "odd middle → ends 2 or 6", small note "no zero at the
  ends". Shown: 4, 8, 2, 6, 0.
- L3: `<SignOff start={at(scene, 3, 0.1)} text="Flip a few yourself!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook at 96 px: **"Forwards AND Backwards?"** (no trap value, no answer; "Flip" is already
  used by other titles).
- Figure: three big digit tiles `? ? ?` (purple middle, green ends) with curved swap arrows between the end tiles,
  and the flipped `? ? ?` below, small "multiple of 4" tags on both. No other numbers, no captions, no choice row.

## meta.json (videos/<slug>/meta.json, no `status`)
- `title`: `Works Forwards AND Backwards? | AMC 8 Number Theory` (51 chars)
- `description`:
  ```
  How many three-digit numbers (last digit not 0) are multiples of 4 both forwards and with their digits reversed?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on divisibility by 4 and reversed digits, solved with the last-two-digits test, a list of endings, and cases on the middle digit. (Level 5 of 5)
  See why the hundreds digit never matters for a multiple of 4, and why one digit sits in both endings.
  Then try the four-digit version yourself!

  <chapter lines from tts.py>
  ```
- `pinned_comment`: `For how many three-digit numbers whose last digit is not 0 are both the number and the number with its digits reversed multiples of 4? A) 16  B) 20  C) 32  D) 40  E) 45. Comment your answer before you watch the solution!`
- `created`: `2026-11-19`, `question_id`: `amc_practice_amc8_mock_test_template:c2-134`, `posts`: [].
