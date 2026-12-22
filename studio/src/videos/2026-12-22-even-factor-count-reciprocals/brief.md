# Builder brief: 2026-12-22-even-factor-count-reciprocals

Question `amc_practice_amc10_algebra_template:c4-101` (AMC 10, level 4, algebra / infinite geometric series, no bank figure).
"S = positive integers whose only prime factors are 2, 3, 5 with an EVEN number of prime factors counted with repetition (1, 4, 6, 10, 9, 15, 25, 16, … are in).
Sum of reciprocals?" Choices A 5/12 / B 5/3 / C 15/8 / **D 25/12** (correct_index 3) / E 15/4.
Contract: `narration.json` (60 lines, `caption_digits` + `captions` map for every fraction line) + `verify.py` (runs, asserts every number below).
Line numbers in this brief are 1-based within each scene (`at(scene, i)` is 0-based: line 3 = `at(scene, 2)`).
Hook pattern: **which is bigger / guess first** (assigned; fits naturally: even pile 25/12 vs odd pile 5/3, both asserted in verify.py).
Variant: primes 2 and 3 only, ODD count → **5/4**. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Packaging
Title (56): **Even vs Odd Prime Count: Which Sum Wins? | AMC 10 Series**. **Thumb hook: "Guess First!"** (no shared word with the title).
Pairs considered: (1, chosen) "Even vs Odd Prime Count: Which Sum Wins?" / "Guess First!"; (2) "Sum of 1/n With an Even Prime Count?" / "Which Pile Is Heavier?"
(states the task, but no contest in the hook and drier); (3) "Reciprocals of 2s, 3s and 5s: Even Count Only" / "Add Forever?" (62 chars, too long);
(4) "Add 1/n Forever, Even Prime Counts Only" / "Infinite Sum = ?"; (5) "Keep Only the Even Terms: Plus-Minus Trick" / "2s, 3s, 5s Only" (names the method, no puzzle).
(1) beats (2): it carries the which-is-bigger puzzle in ~40 chars, matches the video's hook, and the thumb's balance scale shows the same question.
Query test: "AMC 10 geometric series problem" (title "Series" + desc line 4), "sum of reciprocals prime factors 2 3 5" (desc line 1/4),
"even number of prime factors sum" (title + desc line 1).

Thumb design (`<slug>-thumb`, ThumbFrame): chip "AMC 10 Practice"; hook "Guess First!" at 96 px (purple #7b61ff, not red: it's a puzzle, not a trap).
Figure: a big LEVEL balance scale. Left pan labelled "EVEN" (green-ish primary #0cc281 tiles) holding stacked fraction tiles 1, 1/4, 1/6, 1/9, …;
right pan labelled "ODD" (purple tiles) holding 1/2, 1/3, 1/5, 1/8, …; a big "?" over the beam. Fractions as KaTeX `\dfrac`, ≥ 60 px.
NO sums, NO 25/12, 5/3 or any choice, scale must NOT tip.

## Global rules
- **25/12 must not appear before `sol1-cases` line 6** except plainly in the choices row (question lines 5–6). Answer badge (`Answer`, chime at the END
  of the line) on `sol1-cases` line 7, choice D highlighted then.
- **Which pile wins stays hidden until `sol2-combine` line 4.** The balance scale (intro, recurring) stays level until then; on that line it tips
  toward EVEN (25/12 vs 5/3 labels under the pans). 5/3 is never labelled "odd pile" before `sol2-combine` line 4 (traps scene may then reuse it).
- Pile membership is always correct: EVEN = 1, 4, 6, 9, 10, 15, 16, 24, 25, 36…; ODD = 2, 3, 5, 8, 12, 18, 20, 27, 30… (12 = 2·2·3, 3 factors → odd).
- Fractions in KaTeX use `\dfrac`, ≥ 48 px. Series written `1+\dfrac12+\dfrac14+\cdots`. Ratios shown as "× 1/4 each step" chips.
- No decimals. "Signed" sums use −, written `1-\dfrac12+\dfrac14-\cdots`.
- Stage above y ≈ 860; longest KaTeX row ends before x ≈ 1880 (case rows in `sol1-cases` are the widest: use 2 columns or `\tfrac`-free compact rows; check).

## Scenes
1. **intro** (chapter "The question"; 2 lines). Frame 0: balance scale centre, two pans: EVEN pile tiles 1, 1/4, 1/6, 1/9, 1/10 … ; ODD pile 1/2, 1/3, 1/5, 1/8, 1/12 ….
   L1: pans labelled "even # of prime factors" / "odd # of prime factors"; L2 "Guess now" pill with a big "?" over the beam. Scale level.
2. **question** (7 lines). Question card (full prompt text, KaTeX) top; choices row A–E below by line 5. L3: the example numbers 1, 4, 6, 10, 9, 15, 25, 16 appear as chips,
   each with its factorization under it small (1 = "no primes", 4 = 2·2, 6 = 2·3, 10 = 2·5, 9 = 3·3, 15 = 3·5, 25 = 5·5, 16 = 2·2·2·2).
   L4: "sum of reciprocals" underlined (Mark). L5–6: choices A–C, then D–E highlight in turn as read. L7 "Hi, I'm Vantee." (no visual change).
3. **asked** (3 lines). L1: chip 12 = 2 × 2 × 3, three dots under the factors counting 1-2-3, red "3 → odd → out" tag, chip slides to the ODD pile.
   L2: chip 1, "0 prime factors", "0 is even ✓", into EVEN pile. L3: goal row `\dfrac11+\dfrac14+\dfrac16+\dfrac19+\dfrac1{10}+\cdots = ?`.
4. **try1** pause card, `hold: 5`, `<Countdown seconds={5}>`, question still visible.
5. **sol1-tool** (chapter "Solution 1: split each prime"; 2 lines). L1: `1+\dfrac12+\dfrac14+\dfrac18+\cdots = 2`, optionally a unit bar filling halves
   (1, then 1/2, 1/4, … filling a bar of length 2). L2: formula card `\dfrac{\text{first term}}{1-\text{ratio}}` and `\dfrac{1}{1-\frac12}=2`.
6. **sol1-split** (5 lines). A 3-row × 2-column table: rows "2", "3", "5"; columns "even powers" (green) / "odd powers" (purple).
   L2: fill row 2 / even: `1+\dfrac14+\dfrac1{16}+\cdots=\dfrac43` (ratio chip "× 1/4"). L3: row 2 / odd: `\dfrac12+\dfrac18+\cdots=\dfrac23` with a
   "half of 4/3" arrow from the even cell. L4: row 3: 9/8 | 3/8 (ratio 1/9). L5: row 5: 25/24 | 5/24 (ratio 1/25). Table stays (shrunk) for sol1-cases.
7. **sol1-parity** (4 lines). L1: `n = 2^a \cdot 3^b \cdot 5^c`. L2: "count = a + b + c" (example under it: 12 = 2²·3¹ → 2 + 1 + 0 = 3).
   L3/L4: parity grid of the four valid patterns as rows of three E/O badges: (E,E,E), (E,O,O), (O,E,O), (O,O,E); each O badge purple, E green.
   Optional faded red rows for the 4 odd-total patterns (O,E,E), (E,O,E), (E,E,O), (O,O,O) struck out.
8. **sol1-multiply** (3 lines). L1: the three series in brackets side by side `(1+\tfrac12+\tfrac14+\cdots)(1+\tfrac13+\cdots)(1+\tfrac15+\cdots)`
   (use \dfrac if it fits at ≥ 48 px; else stack the three brackets vertically) with one term circled in each. L2: picks highlighted: 1/4 from the 2s, 1 from the 3s,
   1/25 from the 5s → `\dfrac14\cdot1\cdot\dfrac1{25}=\dfrac1{100}` and 100 = 2·2·5·5 (4 factors, EVEN ✓). L3: "unique factorization → each number once" tag.
9. **sol1-cases** (7 lines). Four product rows built one per line (L1–L4), each tagged with its E/O badge pattern from scene 7 and the cell colours from the table:
   EEE `\dfrac43\cdot\dfrac98\cdot\dfrac{25}{24}=\dfrac{25}{16}`; EOO `\dfrac43\cdot\dfrac38\cdot\dfrac5{24}=\dfrac5{48}`;
   OEO `\dfrac23\cdot\dfrac98\cdot\dfrac5{24}=\dfrac5{32}`; OOE `\dfrac23\cdot\dfrac38\cdot\dfrac{25}{24}=\dfrac{25}{96}`.
   L5: each result morphs to /576: 900/576, 60/576, 90/576, 150/576 (show the numerators stacked). L6: `\dfrac{1200}{576}=\dfrac{25}{12}` (÷ 48 shown small).
   L7: Answer badge "D  25/12" + choice D highlighted; chime at end of the line.
10. **sol2-full** (chapter "Solution 2: the plus-minus trick"; 2 lines). L1: `2\cdot\dfrac32\cdot\dfrac54` (each factor labelled "all powers of 2/3/5").
    L2: `=\dfrac{15}{4}` with a label "EVEN + ODD" (both pile colours).
11. **sol2-signed** (4 lines). L1: the same three brackets with alternating signs `1-\tfrac12+\tfrac14-\cdots`, ratios −1/2, −1/3, −1/5 in red chips.
    L2: sign demo: 1/2 → "−" (1 factor), 1/4 → "+" (2), 1/12 = 1/2·1/2·1/3 → "−" (3 factors). L3: `\dfrac1{1+\frac12}=\dfrac23`, then 3/4, 5/6.
    L4: `\dfrac23\cdot\dfrac34\cdot\dfrac56=\dfrac5{12}`, label "EVEN − ODD".
12. **sol2-combine** (5 lines). L1: two equation rows stacked: `E + O = \dfrac{15}{4}` / `E - O = \dfrac5{12}` (E green, O purple; say in a legend E = even pile, O = odd pile).
    L2: add the rows: +O and −O strike out together (one \cancel per O), giving `2E = \dfrac{15}{4}+\dfrac5{12}`. L3: `=\dfrac{50}{12}`, then `E=\dfrac{25}{12}`.
    L4: the balance scale returns and TIPS toward EVEN; labels 25/12 (even) vs 5/3 (odd) under the pans, `O=\dfrac{15}4-\dfrac{25}{12}=\dfrac{5}{3}` small.
    L5: tip card "only even terms / only odd terms → plain ± signed, then halve".
13. **traps** (chapter "Common traps"; 5 lines). Five-choice row; each wrong choice gets a red trap card as read:
    A 5/12 = "E − O only" (`\dfrac5{12}`, from sol2); B 5/3 = "the ODD pile" (`\dfrac{15}4-\dfrac{25}{12}=\dfrac53`);
    C 15/8 = `\dfrac12\cdot\dfrac{15}4` "assumes E = O"; L4: the balance scale (tipped) with the tile "1" highlighted in the EVEN pan;
    E 15/4 = "E + O: every number". D stays green throughout.
14. **variant** (chapter "Your turn: a variant"; 2 lines). Card: "Only primes 2 and 3. Sum of reciprocals with an ODD number of prime factors?"
    Show examples ODD: 2, 3, 8, 12, 18, 27 … (optional; all valid). "ODD" in purple.
15. **try2** pause card, `hold: 5`, `<Countdown seconds={5}>`, variant card visible.
16. **variant-solve** (4 lines). L1: `2\cdot\dfrac32=3` ("E + O"). L2: `\dfrac23\cdot\dfrac34=\dfrac12` ("E − O"). L3: `3-\dfrac12=\dfrac52`, with the E terms cancelling
    (`(E+O)-(E-O)=2O`). L4: `O=\dfrac54` answer badge (chime at end of line).
17. **recap** (chapter "Recap"; 3 lines, hold 2). L1: card "Even counts: (plain + signed) ÷ 2". L2: "Odd counts: (plain − signed) ÷ 2". L3: SignOff "Keep exploring!".

## Numbers (all asserted in verify.py)
Full sums 2, 3/2, 5/4 → 15/4. Even/odd powers: 2 → 4/3 | 2/3; 3 → 9/8 | 3/8; 5 → 25/24 | 5/24. Cases 25/16, 5/48, 5/32, 25/96 = 900, 60, 90, 150 over 576 → 1200/576 = 25/12.
Signed 2/3, 3/4, 5/6 → 5/12. (15/4 + 5/12) = 50/12, /2 = 25/12. Odd pile 5/3. Variant: 3, 1/2, 5/2, 5/4.
