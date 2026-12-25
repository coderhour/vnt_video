# Builder brief: 2026-12-24-two-spy-primes

Question `amc_practice_amc10_number_theory_template:c4-056` (AMC 10, level 4): Primes p < q have the property that p divides
6q − 1 and q divides 6p − 1. What is the sum of p + q over all such pairs? Choices A 24, B 48, C 60, **D 72** (correct_index 3), E 84.
Pairs: (7, 41) and (11, 13). Answer **72 (D)**. Variant (6 → 4): only pair **(5, 19)**.
`verify.py` asserts every number (independent double loop, both solutions, traps, variant). 59 lines, `caption_digits` + `captions` map.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Put the chapter lines from tts.py in place of `CHAPTERS` in meta.json.
Hook pattern: **real-world setup** (two spies checking badges), as assigned. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
Duplicate check: no existing video or 2026-12-24 brief has two primes dividing each other's expression.
`2026-11-30-square-plus-one-divides` is polynomial division, a different trick.

Title: "Two Spy Primes: Find Every Pair | AMC 10 Number Theory" (54). Thumb hook: **"Only One Match?"** ("Only One" in red `#ef4343`).
Pairs considered: (1) chosen; (2) "6p − 1 and 6q − 1: Which Primes Work? | AMC 10 Number Theory" / "Think It's 24?" (over 60);
(3) "Two Primes That Divide Each Other's Rule | AMC 10 Primes" / "Only One Match?" (hard to parse);
(4) "Only 5 Numbers to Check | AMC 10 Number Theory" / "Too Many Primes?" (spends the method);
(5) "Think One Pair Is Enough? | AMC 10 Number Theory" / "Two Spies, Two Primes" (names the trap, but says nothing of the puzzle).
(1) beat (5): it states the task and the story in 31 characters, and the thumb still names the trap with no shared key word.

## Global rules
- Never show 72, or "48 + 24", before `sol1-total` L2. (The choices row in `question`/`try1` is the only exception.)
- Never show 7, 41, 11, 13 as badge values before the line in `sol1-k1` / `sol1-k5` that finds them. Until then badges read p, q or "?".
- Do not state or hint how many pairs there are before `sol1-total` L1. Never show 5 and 19 as a pair before `var-sol` L2 (L5 has the final reveal chime).
- Colours: p = green `#0cc281`, q = purple `#7b61ff`, k = `#333333` in a rounded chip, fails = red `#ef4343`, passes = `#21c45d`.
- "divides" on screen is the word (or "goes into"), never the bar symbol `p | 6q-1`: kids don't know it.
- Maths ≥ 48 px, main rows ≥ 60 px, stage above y = 860. One row per step; keep finished rows visible, dimmed.

## Reused figure: the two badges
Two simple agent figures (circle head, rounded-body, hat brim; no text apart from the badge): left centre (560, 430), right centre (1360, 430).
Each wears a big badge, a 220×220 rounded square at the same centre; letter 110 px, green p on the left, purple q on the right.
Two curved arrows: top arrow from p to q's card, label `p divides 6q − 1` centred at (960, 250);
bottom arrow from q to p's card, label `q divides 6p − 1` centred at (960, 640). `p < q` chip at (960, 440).
Same badge size for both: size must not hint at values. In solution scenes use a mini version (badges 110 px) at top right, x 1500..1840, y 70..220;
no equation row may enter that box.

## Scenes (lines 1-based; `at()` is 0-indexed)
**intro** (from frame 0): both spies, badges showing "?". L1: badges bob once. L2: the two curved arrows draw, one each way, unlabelled.

**question**: full question text card at the top (y 60..200, 44–48 px) from L1; the badge figure below, scaled to fit y 230..700. L1: "?" → p and q, `p < q` chip.
L2: top arrow + label on "p divides", bottom arrow + label on "q divides". L3: Mark sweep on "sum of p + q over all such pairs".
L4 name line: no change. L5–L6: choices row at y ≈ 780, each choice appears as spoken.

**asked**: L1: mini example 12 ÷ 3 = 4, remainder 0 (label "example"). L2: checklist: "both tests pass" → "add p + q for EVERY pair" (EVERY underlined).

**try1**: question + choices + `<Countdown seconds={5}>`.

**sol1-bound** (chapter): fit-bar figure. Long bar outlined, x 200..1400, y 430..510, label `6p − 1`.
L1: purple blocks "q" slide in from the left under it, then a "?" chip for how many. L2: row `6p − 1 = k × q`.
L3: a second longer bar below of 6 equal q blocks, x 200..1640 (240 px per block), label `6 × q`, with `6p − 1 < 6p < 6q`.
Bar for 6p − 1 must therefore be shorter than 6 blocks: 1200 px = 5 blocks. Add tag "sketch, not to scale".
L4: `k < 6`, five chips `k = 1 2 3 4 5` at y ≈ 740.

**sol1-cut**: keep the five chips. L1: number line with multiples of 6 (…, 6p − 6, 6p) and a dot one step left of 6p, labelled `6p − 1`.
L2: tags "odd" and "not a multiple of 3". L3: chips 2, 3, 4 struck red one by one with reasons under them ("even", "multiple of 3", "even"); 1 and 5 glow.

**sol1-k1**: L1 `q = 6p − 1`. L2 in-between row `6q − 1 = 6(6p − 1) − 1 = 36p − 6 − 1`, then `= 36p − 7`; q's block visibly becomes `(6p − 1)`.
L3 number line: ticks at `36p − 7` and `36p`, both tagged "multiple of p" in green, a brace of 7 between them → `p divides 7`. (Aha beat.)
L4 `p = 7` (7 is prime, only 1 and 7 divide it), `q = 6 × 7 − 1 = 41`; badges fill 7 and 41. L5 `6 × 41 − 1 = 245 = 7 × 35` with green check; pair card "7, 41" parks at bottom left.

**sol1-k5**: L1 `5q = 6p − 1`. L2 `5 × (6q − 1) = 6 × 5q − 5` with side note "p divides 6q − 1, so it divides 5 times it too".
L3 `= 6(6p − 1) − 5 = 36p − 6 − 5 = 36p − 11`. L4 same number line, gap 11 → `p divides 11` → `p = 11`. L5 `5q = 6 × 11 − 1 = 65`, `q = 13`.
L6 `6 × 13 − 1 = 77 = 11 × 7` green check; pair card "11, 13" parks beside the first.

**sol1-total**: L1 under the cards `7 + 41 = 48`, `11 + 13 = 24`. L2 `48 + 24 = 72`, Answer badge "72 (D)", chime at the END of the line.

**sol2-combine** (chapter): L1 big `6p + 6q − 1`. L2 bracket it as `6p + (6q − 1)`: green check under each part, "p goes into both".
L3 regroup (terms travel) as `6q + (6p − 1)`: purple check under each part, "q goes into both".

**sol2-bound**: L1 `p × q divides 6p + 6q − 1`, note "different primes, so both fit together". L2 `p × q ≤ 6p + 6q − 1 < 6q + 6q = 12q`.
L3 cancel q from `p × q < 12 × q` (strike BOTH q's) → `p < 12`; prime chips 2, 3, 5, 7, 11.

**sol2-list**: table, columns `p | 6p − 1 | q | 6q − 1 | p goes in?`, rows revealed on the words.
L1: chips 2 and 3 struck (6q − 1 is one below a multiple of 6). L2: 5 | 29 | 29. L3: 173, red cross (173 = 5 × 34 + 3).
L4: 7 | 41 | 41 | 245 | check, then 11 | 65 = 5 × 13 | 13 | 77 | check (5 dimmed with "5 < 11"). L5: `48 + 24 = 72`, no second badge. L6: "short list" vs "algebra" tag.

**traps** (chapter): cards with sums. L1 A: `11 + 13 = 24` with an empty slot "+ ?". L2 B: `7 + 41 = 48`, empty slot "+ ?"; both slots then fill with the missing pair.
L3 C: `48 + 12 = 60`, then E: `48 + 24 + 12 = 84`, the 12 in red as `5 + 7`. L4 test 5 and 7: `6 × 7 − 1 = 41`, `41 = 5 × 8 + 1`, red cross on the 12 in both cards.

**variant** (chapter): badge figure again. L1: both 6s flip to 4 (`4q − 1`, `4p − 1`). L2: labels highlighted one at a time, `p < q` chip. L3: "exactly one pair". **try2**: same card + Countdown 5.

**var-sol**: L1 `4p − 1 = k × q`, chips k = 1, 2, 3, the 2 struck ("odd"). L2 `4q − 1 = 4(4p − 1) − 1 = 16p − 5`, gap 5 → `p = 5`, `q = 19`.
L3 `4 × 19 − 1 = 75 = 5 × 15` check. L4 `3 × (4q − 1) = 4(4p − 1) − 3 = 16p − 7`, gap 7 → `p = 7`, `3q = 27`, `q = 9 = 3 × 3`, red cross "not prime".
L5 badges fill 5 and 19, chime at the end of the line.

**recap** (chapter): L1 the fit bar with a few q blocks. L2 "try each fit → check every pair". L3 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Only One Match?" at 96 px, "Only One" in red. Figure: the two spies with big badges p (green) and q (purple),
curved arrows both ways, labels `6q − 1` on the top arrow and `6p − 1` on the bottom one, large. No numbers from the pairs, no choices, no 72.
