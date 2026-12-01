# Builder brief: 2026-11-30-six-terms-under-1000

Question `amc_practice_amc10_mixed_template:c1-297` (AMC 10, level 5). Answer **39 = choice C** (A 31, B 35, C 39, D 40, E 43).
verify.py asserts everything below (run: `python3 studio/src/videos/2026-11-30-six-terms-under-1000/verify.py`; brute force over all first-two-term pairs).
59 narration lines. Hook pattern: real-world setup (marble pile). Sign-off: "Keep that pencil moving!" (`<SignOff text="Keep that pencil moving!" />` on the last recap line).
Related older video: `2026-10-31-geometric-144` (3 terms, fixed last term 144). Same lowest-terms idea, different problem; reuse its chain look if handy.

Notation on screen: ratio `r = \dfrac{p}{q}` (lowest terms), first term `k\,q^5`, last term `k\,p^5 \le 1000`.
Colours: ratio 2 family primary `#0cc281`; ratio 3 family secondary `#7b61ff`; ratio 3/2 family amber/orange (e.g. `#f59e0b`) as "the hidden one"; traps/too-big `#ef4343`; correct `#21c45d`.

## Shared figure: the six-box chain
Six rounded boxes in a row, left to right, with "× r" arrow labels between them (arrows above the gaps).
Box w = 200, h = 120, gap 70 → box i (0..5) at x = 80 + 270·i, y = 300 (top). Last box ends at x = 1630 (fits).
A dashed red "1000" ceiling line can sit above the chain (label "≤ 1000" at the right end, ≥ 48 px).
Numbers inside boxes ≥ 56 px. For the bar view (optional, intro/traps): bars under each box with height ∝ value,
max height 400 px = 1000, baseline y = 840; 1024 pokes 10 px above the ceiling line (show it red).
No misleading coincidences: bar heights must be to scale (value/1000·400).

## Scenes

**intro** (chapter "The question", ≤ 8 s) — figure from frame 0: six marble jars (or the six boxes) with a day label
"Day 1 … Day 6" under each. Line 1: values 1, 2, 4, 8, 16, 32 pop into the jars one per number spoken, "×2" on each arrow.
Line 2: the dashed "≤ 1000" ceiling line drops in above; a "how many?" badge. Do not show 31/35/39 or any other chain.

**question** — full question card by ~8 s: "How many increasing geometric sequences of six positive integers have every term at most 1000?"
(KaTeX `\le 1000`). Choice row A 31 · B 35 · C 39 · D 40 · E 43 (≥ 48 px). Highlight "six", "positive integers", "at most 1000" as read.
"Hi, I'm Vantee." plain line.

**asked** — line 1: the empty chain `a → ar → ar² → … → ar⁵` with "× r" on every arrow; label "r = ratio".
Line 2: chips "r > 1 (increasing)", "all whole", "all ≤ 1000". (Do NOT show 3/2 here; it is the reveal in sol1-fraction.)

**try1** — PauseCard `<Countdown seconds={5}>`, question visible.

**sol1-whole** (chapter "Solution 1: whole ratios, then fractions") — chain in the top band, a tally panel on the right (x 1300–1880) that builds:
- L1 chip "whole ratios first"; first box labelled `a`.
- L2 boxes fill `a, 2a, 4a, 8a, 16a, 32a`, arrows "×2" (green).
- L3 Mark-highlight the last box `32a` and row `32a \le 1000`.
- L4 row `a \le \dfrac{1000}{32} = 31\tfrac14` → `a = 1, 2, …, 31`.
- L5 tally row "ratio 2: 31" (green); example chain `31, 62, 124, 248, 496, 992` shown briefly in the boxes (992 under the ceiling).
  (NB: this example chain is on screen while only 992 is spoken. If you want strict say=show, show only the last box 992 highlighted.)
- L6 chain relabels `a, 3a, 9a, 27a, 81a, 243a`, "×3" (purple); row `243a \le 1000`.
- L7 `a = 1, 2, 3, 4` → tally "ratio 3: 4".
- L8 `4^5 = 1024 > 1000` in red; tally "ratio 4: 0" (struck/grey). Tally running total "35".

**sol1-fraction** —
- L1 tally total "35" with a "?" wobble; text "ratio can be a fraction!".
- L2–L3 the hidden chain fills one box per number: `32 → 48 → 72 → 108 → 162 → 243`, arrows "× 3/2" (`\dfrac32`, amber) appear on L3's "times three over two". Strong motion beat (the aha).
- L4 row `r = \dfrac{p}{q}` with note "lowest terms" (e.g. `\dfrac{6}{4} \to \dfrac{3}{2}`).
- L5 row: term n = `a \cdot \dfrac{p^n}{q^n}`; under the chain, a "÷q" marker on each of the 5 arrows, then `q^5` gathered at the left.
- L6 note "p and q share no factor → p's can't cancel q's".
- L7 first box relabels `k\,q^5`; L8 last box relabels `k\,p^5`, row `k\,p^5 \le 1000`.
- L9 row `p^5 \le 1000`: list `2^5 = 32`, `3^5 = 243`, `4^5 = 1024 ✗` → `p \le 3`.
- L10 row `2 \le q < p \le 3` → `p = 3, q = 2` (amber chip `\dfrac32`). (q = 1 is the whole-ratio case already counted.)
- L11 row `243k \le 1000 → k = 1,2,3,4`; show the four first terms `32, 64, 96, 128` small under the first box (these are `32k`). Tally "ratio 3/2: 4".
- L12 big row `31 + 4 + 4 = 39`, answer badge 39, choice C highlighted green, chime at END of line.

**sol2** (chapter "Solution 2: work from the top") — focus on the last box (the "top").
- L1 highlight the last box; L2 label it `k\,p^5` ("a multiple of a fifth power").
- L3 row of fifth powers: `2^5 = 32`, `3^5 = 243`, `4^5 = 1024` (red, crossed). (1⁵ is excluded: p ≥ 2; no need to show it.)
- L4 card "32 → p = 2 → q = 1 → ratio 2".
- L5 number line 0–1000 with tick marks at multiples of 32 (32, 64, …, 992): slide one marker along leaving ghosts, counter ×31 (don't pop all at once). Label "31 tops".
- L6 card "243 → p = 3 → q = 1 or 2 → ratios 3 and 3/2".
- L7 on the same number line, purple ticks at 243, 486, 729, 972 (one per number spoken).
- L8 each purple tick gets two small chips "×3" and "×3/2" → "4 × 2 = 8".
- L9 row `32 \times 243 > 1000` → "no top counted twice" (green and purple ticks never coincide; make sure no purple tick sits on a green one: 243/486/729/972 are not multiples of 32 — true).
- L10 `31 + 8 = 39` (badge, soft chime at end).
- L11 chip "pick it when the limit is on the biggest term".

**traps** (chapter "Common traps") — trap cards, one per choice, red header, sum on each:
- A 31: card "ratio 2 only: 31" — missing chips "×3", "×3/2" greyed.
- B 35: card "31 + 4 = 35" — missing "×3/2" (amber chip with a "?" ).
- D 40: card "31 + 4 + 4 + 1 = 40"; L4 shows the chain `1, 4, 16, 64, 256, 1024` with 1024 in red above the 1000 ceiling.
- E 43: card "31 + 4 + 4 + 4 = 43" with the extra "+4" labelled `\dfrac{6}{2}`; L6 `\dfrac{6}{2} = 3` → the extra 4 strikes through ("same as ratio 3").
Order spoken: A, B, D, E (C is the answer, done).

**variant** (chapter "Your turn: a variant") — card: "Five positive whole numbers, increasing, geometric, every term ≤ 500. How many?" FIVE emphasised; five-box chain (box w 220, gap 80 → x = 140 + 300·i).
**try2** — PauseCard `<Countdown seconds={5}>`, variant card visible.
**variant-answer** —
- L1 row `k\,p^4 \le 500`.
- L2 fourth powers `2^4 = 16`, `3^4 = 81`, `4^4 = 256` (and `5^4 = 625` red ✗ may show small) → `p = 2, 3, 4`.
- L3 tally rows "×2: 31" (500 // 16), "×3: 6", "×3/2: 6".
- L4 rows "×4: 1", "×4/3: 1" (note: 4/2 is not lowest terms; optional small grey chip "4/2 = 2").
- L5 chain `81 → 108 → 144 → 192 → 256` with "×4/3" arrows.
- L6 `31 + 6 + 6 + 1 + 1 = 45` badge, chime at end.

**recap** (chapter "Recap") — card: `r = \dfrac{p}{q}` lowest terms · last term `k\,p^5` · "the limit sets the count". Last line → SignOff "Keep that pencil moving!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Only ×2 and ×3?"** (the "?" in red). Figure: the six-box chain big, boxes showing `?` except
the first box empty and a dashed "≤ 1000" ceiling over them; arrow labels "×2", "×3" crossed between, and one amber "×?" on the middle arrow.
No 39, no 3/2 written out, no choice row. Shares no word with the title ("Think It's 35? Six Terms to 1000 | AMC 10 Geometric Sequence").

## meta.json
Title chosen: "Think It's 35? Six Terms to 1000 | AMC 10 Geometric Sequence" (60 chars) + thumb "Only ×2 and ×3?". Beat the runner-up
"Hidden Ratio 3/2: Did You Count It?" because that one gives away the key trick and runs over 60 chars with the search words.
Description has the placeholder line `CHAPTERS` — replace with the chapter lines from tts.py.
