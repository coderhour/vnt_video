# Builder brief: 2026-12-01-swap-twice-function

Question `amc_practice_amc10_algebra_template:c6-055`: f: Z→Z with f(n)+f(n+1)=2n+1 and f(f(n))=n for all n. How many integers in [−100, 100] can be f(0)?
Choices A 50, B 100, **C 101** (correct_index 2), D 102, E 201. `verify.py` passes (brute force from rule one alone: 101; variant [−30, 40]: 36).
54 narration lines, `caption_digits: true`. Hook pattern: **real-world setup** (as assigned: jacket swap = using f twice returns you home).
Sign-off: "Keep that pencil moving!" (`<SignOff text="Keep that pencil moving!" />` on recap L3). No bank figure (pure algebra).
Duplicate check: no existing video uses this problem or the recurrence + involution trick (closest: `2026-11-30-tent-map-three-folds`, a different f(f(f(x))) graph problem).

## Visual language
- Colours: even n / "+c" = primary green #0cc281; odd n / "−c" = secondary purple #7b61ff; traps red #ef4343; correct green #21c45d.
- Rule cards (persistent top strip from `asked` on, y ≈ 90–200): Rule 1 `f(n)+f(n+1)=2n+1`, Rule 2 `f(f(n))=n`, KaTeX ≥ 56 px, left/right halves.
- Stage above y ≈ 860. KaTeX rows ≥ 56 px, one idea per row, end before x ≈ 1880. Use `\dfrac` if any fraction appears (none needed).

## Scenes
**intro** (L1–2, ≤ 8 s, figure from frame 0): two simple jacket shapes (green and purple) above two name chips "you"/"friend"; on L1 they swap
places along two arcs, then swap back (step, not a blend of invalid states is fine here: it's a story). On L2 the jackets morph into chips
`n` (left, x≈700, y≈420) and `f(n)` (right, x≈1220, y≈420) with a curved arrow labelled `f` over the top (→) and one under (←); caption under: `f(f(n)) = n`.
**question** (L3–9): full question card by ~8 s: L3 "f : integers → integers"; L4 Rule 1 row `f(n)+f(n+1)=2n+1` (Mark-sweep "f(n+1)" as "the next number");
L5 Rule 2 row `f(f(n))=n`; L6 "How many integers from −100 to 100 could be f(0)?" (`-100 \le f(0) \le 100`); L7–8 choice row
A 50 · B 100 · C 101 · D 102 · E 201 (≥ 48 px), highlight each as read. L9 = name line, no change.
**asked** (L10–11): L10 Mark "EVERY integer n" and show a small number line −3…3 with all ticks lighting up (negatives too). L11: `f(0) = c` chip (boxed, carried
into Solution 1), with a "?" over c.
**try1** (L12): pause card, `<Countdown seconds={5}>`, question + choices visible.

**sol1-table** (chapter "Solution 1: build a table", L13–18): two-column table centre-left (x 300–900), header `n | f(n)`, rows in order of n:
−1, 0, 1, 2, 3 (rows ~90 px tall, starting y≈300). Row 0 fills on L13 (`c`). Each of L14–16 shows the rule-one row on the right panel
(x 1000–1860) then fills the table: L14 `f(0)+f(1)=1 ⇒ f(1)=1-c`; L15 `f(1)+f(2)=3 ⇒ f(2)=2+c`; L16 `f(2)+f(3)=5 ⇒ f(3)=3-c`.
L17 right panel `f(-1)+f(0)=-1`; L18 fills row −1: `-1-c`. Keep the table's even rows (0, 2) green-tinted and odd rows (−1, 1, 3) purple-tinted as they fill.
**sol1-pattern** (L19–22): L19 big pattern card: `n` even → `n + c` (green), `n` odd → `n - c` (purple); "+c"/"−c" cells in the table pulse.
L20–21 show the check: `(n + c) + ((n+1) - c) = 2n+1` with the `+c` and `−c` each struck by a `\cancel` (both of them), labelled "n even, n+1 odd";
a small second row "odd n, then even n+1: `(n - c) + ((n+1) + c) = 2n+1`" (cancel both too) so both orders are shown. L22: lock icon / boxed
"the only function rule one allows".
**sol1-test** (L23–29): flow diagram, chips left to right: `n` (even, green) →f→ `n + c` →f→ `?`. L23 shows first arrow.
Split into two lanes: top lane "c even" (L24–26), bottom lane "c odd" (L27–28).
L24: `n+c` chip turns green (even), L25: second arrow gives `n + 2c` with a red "≠ n unless c = 0". L26: `c = 0`: `f(n) = n` green check.
L27: `n+c` chip turns purple (odd), second arrow gives `(n+c) - c = n` green check. L28: third mini-lane for odd n: `n` (purple) → `n - c` (green, even) → `n` check.
L29: result box: "c odd, or c = 0" (keep on screen into next scene).
**sol1-count** (L30–33): number line −100…100 (x 160–1760, y ≈ 520), ticks at every 10 only; L31: bracket over 1…99 "50 odd" (green) and over −99…−1
"50 odd" (purple-ish); L32 row `50 + 50 + 1 = 101` with a dot at 0 labelled "0"; L33 answer reveal: `<Answer>` C 101, chime at END of L33.
Don't show 101 before L32.

**sol2** (chapter "Solution 2: test zero first", L34–40): L34 row `n = 0:\; f(f(0)) = 0`; L35 `f(0) = c \Rightarrow f(c) = 0`.
L36 left card "c even": `f(c) = c + c = 2c`, `2c = 0 \Rightarrow c = 0`. L37 right card "c odd": `f(c) = c - c = 0` ✓ (for every odd c).
L38: summary chip "suspects: odd c, or 0" + a small "✓ Solution 1" tick. L39 jacket-partners picture with **c = 1** (f(n)=n+1 for even n, n−1 for odd n):
number line −4…5 (x 200–1700, y ≈ 560, step ≈ 167 px), arcs ABOVE the line pairing −4↔−3, −2↔−1, 0↔1, 2↔3, 4↔5 with double arrowheads,
even dots green, odd dots purple, label "c = 1: f(0) = 1, f(1) = 0". (c = 1 is a valid case, so the picture is true; pairs are adjacent so arcs never cross.)
L40: "Plug in an easy number first" tip card.

**traps** (chapter "Common traps", L41–45): one red card per wrong choice, each with its sum:
A 50: "only 1, 3, …, 99" → `50`; B 100: `50 + 50 = 100` with "forgot c = 0" note; D 102 (L43–44): "one too many": `101 + 1 = 102` with "there are only 100 odd numbers" note;
E 201: "every integer −100…100" `= 201`, note "rule two skipped". Highlight the choice chip each card talks about.

**variant-q** (chapter "Your turn: a variant", L46–47): same rule cards; L47 `-30 \le f(0) \le 40`, "How many?" (no choices).
**try2** (L48): pause card, `<Countdown seconds={5}>`.
**variant-a** (L49–51): L49 "c odd, or c = 0"; L50 number line −30…40 with bracket −29…−1 "15 odd" and 1…39 "20 odd"; L51 row `15 + 20 + 1 = 36`, green answer badge 36 (chime at end of L51).
**recap** (chapter "Recap", L52–54): L52 card 1 "Rule 1 → f(n) = n ± c (one unknown)"; L53 card 2 "Rule 2 → test even / odd c"; L54 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice". Hook (96 px): **"Swap It Back?"** (shares no key word with the title "f(f(n)) = n: Which f(0) Work? | AMC 10 Functional Equation").
- Figure, big: the intro's `n` and `f(n)` chips (≈ 260 px circles) with the two curved `f` arrows (over → and under ←), and `f(f(n)) = n` in KaTeX under them,
  plus a large `f(0) = ?` tag. No answer, no choices, no 101.
- Title pairs considered: (1) "f(f(n)) = n: How Many Values of f(0)? | AMC 10 Functions" / "Swap It Back?"; (2) chosen; (3) "Not 201! Counting f(0) | AMC 10 Functional
  Equation" / "Swap Twice?"; (4) "Use f Twice, Get n Back. Now Find f(0) | AMC 10 Functions" / "Even or Odd?"; (5) "Two Rules, One Unknown f(0) | AMC 10 Functional Equation" /
  "Back Home?". (2) won: the equation a searcher types plus "Functional Equation" (query test: "AMC 10 functional equation", "f(f(n))=n problem"), and it beats (1) on search words.
