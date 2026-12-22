# Builder brief: 2026-12-22-prime-machine-n-fifth

Question `amc_practice_amc10_number_theory_template:c2-050` (AMC 10, level 4, number theory, no bank figure).
"For how many integers n with 1 ≤ n ≤ 100 is n⁵ + n⁴ + 1 a prime number?" Choices A 0 / **B 1** (correct_index 1) / C 2 / D 3 / E 4.
Key fact: n⁵ + n⁴ + 1 = (n² + n + 1)(n³ − n + 1); only n = 1 makes a factor equal 1 (output 3).
Variant: n⁵ + n + 1 for 1 ≤ n ≤ 100 = (n² + n + 1)(n³ − n² + 1) → **1** (n = 1, output 3).
Contract: `narration.json` (60 lines, `caption_digits` + `captions` map for every algebra line) + `verify.py` (runs, asserts every number below).
Hook pattern: **real-world setup** (assigned, fits): "Maya builds a prime machine…". Sign-off: "Keep that pencil moving!"
(`<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`).

## Packaging
Title (53 chars): **How Many Primes? n^5 + n^4 + 1 | AMC 10 Number Theory**. **Thumb hook: "Think It's Zero?"** (trap A, shares no word with the title).
Pairs considered: (1, chosen) "How Many Primes? n^5 + n^4 + 1" / "Think It's Zero?"; (2) "Is n^5 + n^4 + 1 Ever Prime?" / "1 to 100" ("Ever" hints the
answer is tiny); (3) "A Prime Machine: n^5 + n^4 + 1" / "How Many Primes?" (story words nobody searches); (4) "110,001 = 111 × 991: Why?" /
"Prime Machine?" (drops the searchable expression); (5) "n^5 + n^4 + 1: Count the Primes to 100" / "Feed It 1–100" (61 chars, too long).
(1) beats (2): it is the question a kid types ("how many primes n^5+n^4+1") and the thumb adds the trap without leaking the count.
Query test: "n^5+n^4+1 prime", "AMC 10 factoring polynomial prime", "how many n make polynomial prime" → title + description lines 1/4.

**Thumb** (`<slug>-thumb`, ThumbFrame, 1280×720): chip "AMC 10 Practice"; hook "Think It's Zero?" at 96 px, "Zero" in red #ef4343.
Figure: the prime machine (same component as the intro): a rounded box (purple #7b61ff outline) with the KaTeX label n⁵ + n⁴ + 1 (≥ 72 px) on
its front, an input funnel on top with tiles "1  2  3 … 100", an output chute with a big "PRIME?" tag. NO factorisation, NO 3, no choices, no "1".

## Global rules
- The count "one" / choice B is not highlighted or called the answer before `sol1-count` line 7 ("So the answer is B: exactly one.");
  Answer badge + chime at the END of that line. `sol1-table` line 1 may mark 3 with a green "prime ✓" tag (it is a fact about n = 1, not the count).
- The factor n² + n + 1 is not written as an expression before `sol1-spot` line 3; n³ − n + 1 not before `sol1-spot` line 5.
- No mod notation; no decimals. Every algebra row is KaTeX ≥ 48 px on a right-hand panel, one idea per row, ending before x ≈ 1880; stage above y ≈ 860.
- Every number spoken is on screen in that line; 991's "1000 − 10 + 1" is NOT shown (not spoken), only 7 and 25 get their check rows.
- Groupings that the voice says as "the group …" or "times n squared plus n plus one" always show parentheses on screen.

## Scenes (line numbers are 1-based within the scene)
**intro** (chapter "The question"): frame 0 = the prime machine (box, label n⁵ + n⁴ + 1, funnel on top, chute out). L1: a tile "n" drops into the funnel,
a blank card slides out of the chute. L2: tiles 1, 2, 3, … 100 queue above the funnel (show 1, 2, 3, "…", 100); a "PRIME?" counter "? primes" under the chute.
**question**: L1 question card (full text, KaTeX n⁵ + n⁴ + 1) slides in by ~8 s, machine shrinks to the top-left corner. L2 choices row A 0 · B 1 · C 2 · D 3 · E 4
(KaTeX ≥ 48 px, no highlight). L3 name line, nothing new.
**asked**: L1 highlight "1 ≤ n ≤ 100" (Mark sweep). L2 highlight "prime" + goal pill "Count the prime outputs". L3 a small card "prime = exactly two factors: 1 and itself" (example chip 7 = 1 × 7).
**try1**: PauseCard, Countdown seconds={5}, question still visible.
**sol1-table** (chapter "Solution 1: test and spot the factors"): a 4-column table n | n⁵ | n⁴ | output. L1 row n = 1: 1, 1, 1 → 3, green tag "prime ✓".
L2 row n = 2: 32, 16 → 49. L3 49 gets "= 7 × 7" and a red "not prime". L4 row n = 3: 243, 81 → 325. L5 "= 13 × 25", red "not prime".
**sol1-ten**: L1 new row n = 10: 100,000 + 10,000 + 1 = 110,001 (write it with the comma). L2 "= 111 × 991".
**sol1-spot**: the three factorisations stacked: 49 = 7 × 7, 325 = 13 × 25, 110,001 = 111 × 991. L1 the FIRST factors (7, 13, 111) glow green, a green column box.
L2 under 7: "4 + 2 + 1" with "n = 2: n², n, 1" tiny labels; under 13: "9 + 3 + 1". L3 under 111: "100 + 10 + 1", then a green chip "n² + n + 1".
L4 the SECOND factors (7, 25, 991) glow purple. L5 rows "8 − 2 + 1 = 7", "27 − 3 + 1 = 25", then purple chip "n³ − n + 1".
**sol1-check**: grid multiplication (box method): columns n³ | −n | +1 across the top, rows n² | n | 1 down the side (or 3 stacked rows, builder's pick, aligned by power).
L1 title "(n² + n + 1)(n³ − n + 1) = ?". L2 row 1 fills: n⁵ − n³ + n². L3 row 2: n⁴ − n² + n. L4 row 3: n³ − n + 1. Align like powers in columns.
L5 cancel pairs with matching colours and strike-throughs (every cancelled term struck): −n³ with +n³, +n² with −n², +n with −n.
L6 total row "= n⁵ + n⁴ + 1" in green, Check mark.
**sol1-count**: L1 "n⁵ + n⁴ + 1 = (n² + n + 1)(n³ − n + 1)" as two boxes "A × B". L2 rule card "prime = a × b only if a = 1 or b = 1 (positive whole numbers)".
L3 under A: "n ≥ 1 ⇒ n² + n + 1 ≥ 3" (red "≠ 1"). L4 under B: "n³ − n + 1 = 1 ⇔ n³ = n ⇔ n = 1 (for n ≥ 1)". L5 small table n = 2: 7 × 7, n = 3: 13 × 25, n = 10: 111 × 991
with both factors > 1, label "n = 2 … 100: never prime". L6 "n = 1: 3 × 1 = 3 ✓". L7 Answer badge "B · 1", choice B green, chime at the end of the line.
**sol2** (chapter "Solution 2: add and subtract"): KaTeX rows. L1 "n⁵ + n⁴ + 1". L2 "n⁵ + n⁴ + n³ − n³ + 1" with "+n³" green and "−n³" red popping in together.
L3 bracket the first three: "n³(n² + n + 1)". L4 the rest "−n³ + 1 = −(n³ − 1)". L5 "n³ − 1 = (n − 1)(n² + n + 1)". L6 both parts with (n² + n + 1) highlighted
green: "n³(n² + n + 1) − (n − 1)(n² + n + 1)", then "= (n² + n + 1)(n³ − (n − 1))". L7 "= (n² + n + 1)(n³ − n + 1)" + small "matches Solution 1 ✓".
L8 tip card "A power is missing? Add and subtract it." (n³ shown as the gap in n⁵, n⁴, __, …, 1).
**traps** (chapter "Common traps"): one red trap card per choice, the choice value large. L1–L2 A "0": "product → never prime?" crossed, then "n = 1: 3 × 1 = 3, prime".
L3–L4 C "2": "n = 0 and n = 1"; on L4 strike "n = 0" with notes "outside 1 to 100" and "0⁵ + 0⁴ + 1 = 1, not prime". L5–L6 D "3": "n³ = n → n = −1, 0, 1";
L6 strike −1 and 0: "out of range", "both give 1". L7 E "4": "too many" + "n ≥ 2: both factors > 1". Correct B stays green in a corner choices row.
**variant** (chapter "Your turn: a variant"): card "For how many n from 1 to 100 is n⁵ + n + 1 prime?" **try2**: PauseCard seconds={5}, variant visible.
**var-answer**: L1 "n⁵ + n + 1 = n⁵ − n² + n² + n + 1" (+n² green, −n² red). L2 "n⁵ − n² = n²(n³ − 1)". L3 "n³ − 1 = (n − 1)(n² + n + 1)" and the leftover
"n² + n + 1" bracketed, both highlighted green. L4 "= (n² + n + 1)(n³ − n² + 1)". L5 "n³ − n² + 1 = 1 only at n = 1 → output 3". L6 Answer badge "1" (chime at line end).
**recap** (chapter "Recap"): L1 key-idea card "Rarely prime? Add and subtract a term → two factors." L2 "A prime hides only where a factor = 1."
L3 SignOff "Keep that pencil moving!".
