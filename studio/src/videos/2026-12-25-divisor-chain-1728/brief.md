# Builder brief: 2026-12-25-divisor-chain-1728

Question id: `amc_practice_amc10_number_theory_template:c1-048` (AMC 10, level 4)

Prompt: How many ordered triples \((a, b, c)\) of positive integers satisfy \(abc = 1728\), where \(a\) divides \(b\) and \(b\) divides \(c\)?

Choices A 10 · B 21 · C 28 · D 84 · E 280. **Answer B, 21.** Variant: abc = 2000, same rule → **12**.
Core trick: 1728 = 2⁶ · 3³; share out each prime so its count never goes down from a to b to c (7 ways and 3 ways), then multiply.
Hook pattern: **trap-first** (assigned): 280 is tempting. Paid off in `traps` L0–L2.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
`verify.py` asserts every number. 60 lines. Line numbers L0, L1… are 0-based within a scene.
APP-FIRST: meta.json has `"mp4": "pending"`; do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the lines from tts.py.
`captions` in narration.json overrides captions by the exact line text: if you reword a line, change its key too.

Nearest siblings (different questions): `2026-12-24-each-divides-the-next-100` (same rule but a SUM, no primes), `2026-12-22-six-fourth-no-common-factor`
(a product, but the condition is gcd 1), `2026-12-24-lcm-360-gcd-1-triples`.

## Packaging
Title: "2, 12, 72 Works. How Many More? | AMC 10 Number Theory" (54). Thumb hook: **"Find Every Chain"**
Pairs considered (title hook / thumb hook):
1. "2, 12, 72 Works. How Many More?" / "Find Every Chain" (chosen)
2. "21 or 84? Count the Triples in 1728" / "Which One?"
3. "Three Numbers Make 1728. How Many?" / "Each Divides the Next"
4. "It Looks Easy: a × b × c = 1728" / "Count Them All"
5. "The Shuffle Trap: Triples of 1728" / "Order Matters?"
1 beats 3 because it gives one real answer to copy and asks for the rest, so the viewer can start at once; 2 shows the answer as a choice; 5 hints at the trap.
Search test: "ordered triples abc = 1728", "a divides b and b divides c", "AMC 10 number theory prime factorization": all in the title or the first description lines.

## Global rules
- Before `sol1-answer` L2, 21 shows only as one of the five equal, unmarked choices. No "7 × 3" and no filled 7 × 3 grid before that line.
- No prime factorization (2⁶ · 3³, tokens, 12 × 12 × 12) before `sol1-primes` L0. In `intro`, `question`, `asked` only plain numbers and arrows.
- 7 (ways for the 2s) first at `sol1-twos` L6; 3 (ways for the 3s) first at `sol1-threes` L1. In sol2 each count only on its own line, and the sum at `sol2-count` L6.
- 28 and 10 as shuffle counts, and 28 × 10, first at `traps` L1 / L2. Variant: no 4 before `variant-solve` L2, no 12 before L4.
- Colours: a = green `#0cc281`, b = purple `#7b61ff`, c = amber `#f5a524` (box outline and letter). Tokens: a "2" is a blue disc, a "3" a pink disc,
  a "5" (variant) a teal disc, number inside. Red `#ef4343` for traps and failed tries only, success `#21c45d`.
- **Three boxes** (reused): 300 × 260 px, tops at y = 300, centres x = 440, 960, 1480, always in the order a, b, c, with "a", "b", "c" above.
  Tokens sit in rows inside, 56 px discs, at most 4 per row; 2s in the top rows, 3s below them. The number goes under the box at y ≈ 610.
- "divides" is drawn as an arrow from a number to the next, labelled with the multiplier ("× 6"). Bank notation on the question card stays in words, "a divides b".
- Change splits by moving whole tokens or by a cut; never tween to a count that isn't a whole token.
- Maths ≥ 48 px, KaTeX. Rows end before x = 1880. Stage above y = 860.

## Scenes
**intro** (figure from frame 0): three boxes a, b, c, each holding "?", with × between them and "= 1728" at the right.
L0: chip "280" pops in, then a red cross on "wrong". L1: the arrows a → b → c draw in, label "divides" on each.

**question** L0: full question card with the five choices from the first frame, in the bank's words; sweep "ordered triples (a, b, c) of positive integers".
L1: sweep "abc = 1728", then "a divides b", then "b divides c", on the words. L2: sweep "How many", then each choice lights as it is read, none favoured.
L3: name line, nothing new.

**asked** (one row per line, each with a small product check)
- L0: "a → b → c, each a multiple of the one before".
- L1: 2 → 12 → 72, arrows "× 6" and "× 6", check "2 · 12 · 72 = 1728", green tick.
- L2: 12 → 12 → 12, arrows "× 1" and "× 1", check "12 · 12 · 12 = 1728", green tick, tag "equal is fine".
- L3: 8 → 12 → 18, check "8 · 12 · 18 = 1728" ticked, first arrow red and broken, "12 ÷ 8 = 1.5".

**try1**: pause, `<Countdown seconds={5}>`, question card and choices visible.

**sol1-primes**
- L0: 1728 = 12 × 12 × 12. L1: each 12 opens into tokens 2, 2, 3; they gather into a pile: six 2s, three 3s; row "1728 = 2⁶ · 3³".
- L2: the empty boxes a, b, c appear under the pile, dashed lines from the pile to the boxes.
- L3: two number cards side by side: 12 = [2 2 | 3], 72 = [2 2 2 | 3 3] (72 = 2³ · 3²). Match lines join 12's tokens to tokens in 72; the spare 2 and 3 stay
  unmatched and give "72 = 12 × 6". Green tick.
- L4: 8 = [2 2 2] next to 12 = [2 2 | 3]: two 2s matched, the third 2 has no partner, red.
- L5: rule card "number of 2s: a ≤ b ≤ c" and "number of 3s: a ≤ b ≤ c".

**sol1-twos**: list on the right, columns a | b | c = how many 2s, x = 1240, 1400, 1560, row pitch 72, first row y = 220. The three boxes shrink to 60 % on the left
(centres x = 260, 560, 860) and show the newest row in tokens.
- L0: six 2-tokens above the boxes. L1: rows (0, 0, 6), (0, 1, 5), (0, 2, 4), (0, 3, 3), one on each spoken pair.
- L2: ghost row (0, 4, 2) in red, "4 > 2", then it leaves; bracket "4 ways".
- L3: rows (1, 1, 4), (1, 2, 3), small note "b gets at least 1"; bracket "2 ways". L4: row (2, 2, 2), bracket "1 way".
- L5: on the left "3 + 3 + 3 = 9 > 6" in red; no new row. L6: "4 + 2 + 1 = 7", then "7 ways for the 2s".

**sol1-threes**: same layout with three 3-tokens. L0: rows (0, 0, 3), (0, 1, 2). L1: row (1, 1, 1), then "2 + 1 = 3 ways for the 3s".

**sol1-answer**
- L0: the seven rows of the 2s stand at the left, the three rows of the 3s along the top; an empty 7 × 3 grid between them.
- L1: row (1, 2, 3) and column (0, 1, 2) light up; full-size boxes on top of a dimmed grid get [2], [2 2 | 3], [2 2 2 | 3 3] → 2, 12, 72; the triple drops into its cell.
- L2: the other cells fill in quickly, "7 × 3 = 21", choice B green, chime at the END of the line. Grid (rows = 2s, columns = 3s):

| 2s \ 3s | 0,0,3 | 0,1,2 | 1,1,1 |
|---|---|---|---|
| 0,0,6 | 1, 1, 1728 | 1, 3, 576 | 3, 3, 192 |
| 0,1,5 | 1, 2, 864 | 1, 6, 288 | 3, 6, 96 |
| 0,2,4 | 1, 4, 432 | 1, 12, 144 | 3, 12, 48 |
| 0,3,3 | 1, 8, 216 | 1, 24, 72 | 3, 24, 24 |
| 1,1,4 | 2, 2, 432 | 2, 6, 144 | 6, 6, 48 |
| 1,2,3 | 2, 4, 216 | 2, 12, 72 | 6, 12, 24 |
| 2,2,2 | 4, 4, 108 | 4, 12, 36 | 12, 12, 12 |

  Cells 400 px wide, 80 px pitch, x from 420 to 1620, y from 200 to 760.

**sol2-build**
- L0: a → b → c with empty arrows. L1: arrow labels "× m", "× n"; under them "b = a · m", then "c = b · n = a · m · n".
- L2: row "a × (a · m) × (a · m · n)"; the three a's pulse, then the two m's, then the n; next row "a³ · m² · n = 1728".
- L3: tags "pick a", "pick m", "n is forced", with "n = 1728 ÷ (a³ · m²)".
- L4: the token pile (six 2s, three 3s) with outlines round (2 2 2), (2 2 2), (3 3 3). One group gives a one 2 (or one 3).
- L5: small table: 0, 1 or 2 groups of 2s → 1, 2, 4; 0 or 1 group of 3s → × 1 or × 3; list "a = 1, 2, 3, 4, 6, 12".

**sol2-count**: table, columns a | left: 1728 ÷ a³ | m | how many. The a column is filled from the start, other cells on their line:

| a | 1728 ÷ a³ | m | how many |
|---|---|---|---|
| 1 | 1728 = 2⁶ · 3³ | 1, 2, 3, 4, 6, 8, 12, 24 | 8 |
| 2 | 216 = 2³ · 3³ | 1, 2, 3, 6 | 4 |
| 3 | 64 = 2⁶ | 1, 2, 4, 8 | 4 |
| 4 | 27 = 3³ | 1, 3 | 2 |
| 6 | 8 = 2³ | 1, 2 | 2 |
| 12 | 1 | 1 | 1 |

Row 1 on L0 / L1: L0 shows the pile with pairs outlined: three pairs of 2s, one pair of 3s, one 3 left over. L1: "pairs of 2s: 0, 1, 2, 3" (4 ways), "pairs of 3s: 0, 1" (2 ways),
"4 × 2 = 8", m list. L2 row 2 (small check 1728 ÷ 8 = 216; one pair of each prime, 2 × 2 = 4). L3 row 3 (1728 ÷ 27 = 64; three pairs of 2s). L4 rows 4 and 6, each on its number
(1728 ÷ 64 = 27, 1728 ÷ 216 = 8). L5 row 12 (1728 ÷ 1728 = 1).
L6: "8 + 4 + 4 + 2 + 2 + 1 = 21", choice B green, chime at the end. L7: card "few cubes fit → build up from a".

**traps**: the five choices on a side row, B in green; one red card per choice.
- L0 E 280: "a divides b, b divides c" crossed out.
- L1: the two lists again, with the number of orders after each row. 2s: (0,0,6) 3, (0,1,5) 6, (0,2,4) 6, (0,3,3) 3, (1,1,4) 3, (1,2,3) 6, (2,2,2) 1, sum 28.
  3s: (0,0,3) 3, (0,1,2) 6, (1,1,1) 1, sum 10. Show one row really shuffling: (0,0,6), (0,6,0), (6,0,0).
- L2: "28 × 10 = 280"; card 8 → 12 → 18 with the broken red arrow from `asked`.
- L3 D 84: "28 × 3 = 84", 28 in red, 3 in green. L4 C 28: "28 × (3s?)", the second slot empty and dashed. L5 A 10: "7 + 3 = 10" in red, "7 × 3" in green next to it.

**variant** L0: question card with abc = 2000 highlighted and the two "divides" rules. L1: sweep "How many". **try2**: pause, `<Countdown seconds={5}>`, the variant visible.

**variant-solve** L0: 2000 = 2 × 10 × 10 × 10, each 10 opens into 2, 5; pile of four 2s and three 5s; "2000 = 2⁴ · 5³".
L1: rows (0, 0, 4), (0, 1, 3), (0, 2, 2). L2: row (1, 1, 2), "3 + 1 = 4 ways". L3: 5s list (0, 0, 3), (0, 1, 2), (1, 1, 1), "3 ways".
L4: "4 × 3 = 12", chime at the end.

**recap** L0: boxes with tokens 1, 2, 3 of the 2s as a rising staircase, label "never goes down". L1: "ways for the 2s × ways for the 3s". L2: SignOff.

## Thumb
Chip "AMC 10 Practice". Hook "Find Every Chain" at 96 px, "Chain" in red. Figure, big: three boxes 2 → 12 → 72 (a green, b purple, c amber outlines) joined by arrows, "= 1728"
pill under them with × signs, and below it a second row of three boxes "?" → "?" → "?" in grey. No prime tokens, no factorization, no count, no choice row.
