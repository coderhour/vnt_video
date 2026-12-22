# Builder brief: 2026-12-22-neighbors-gcd-105

Question `amc_practice_amc10_mixed_template:c4-141`: for how many integers n with 1 ≤ n ≤ 210 is gcd(n, 105) = gcd(n + 1, 105)?
Choices (A) 15 (B) 30 (C) 48 (D) 60 (E) 96. Answer **B, 30**. Variant: 1 ≤ n ≤ 165, gcd(n,165) = gcd(n+1,165) → **27**.
`verify.py` asserts every number below. 59 lines. `caption_digits: true`. On screen write GCD as KaTeX `\gcd` ("G C D" is spoken only).
Hook pattern: **real-world setup** (lockers 14 and 15). Sign-off "Happy solving!" (`SignOff text="Happy solving!"` on recap L2).
Duplicate note: sibling `2026-12-22-plus-18-same-gcd` (gap 18, 600) uses a gap idea in its sol2; here the gap is 1, which forces both
GCDs to 1 and turns the problem into a remainder count, a different key idea. Don't reuse its widgets verbatim; keep a different look.

## Packaging
Title: "n and n+1: Same GCD With 105? | AMC 10 Number Theory" (52 chars). Thumb hook: **"Think It's 96?"** (trap E).
Pairs considered: (1) chosen; (2) "Next-Door Numbers, Same GCD With 105? | AMC 10 Number Theory" / "Neighbors Share?" (60 chars, hook
too vague); (3) "gcd(n,105) = gcd(n+1,105): How Many n? | AMC 10 GCD" / "Think It's 96?" (unreadable in the 40-char cut);
(4) "Lockers 14 and 15: Equal GCDs? | AMC 10 Number Theory" / "Only 30 Work?" (gives the answer, and lockers aren't the maths);
(5) "Same GCD for Next-Door Numbers? | AMC 10 Number Theory" / "48? 96? Nope". (1) beat (5) because "n and n+1" plus "105" is
what a searcher types and reads as maths at once; the thumb shares no word with it.
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "Think It's 96?" at 96 px, "96" in red `#ef4343`. Figure: the two locker
widget (below) with "n" and "n + 1" on the doors, under each a readout `\gcd(\,\cdot\,,105)` and between the readouts a big
purple `=` with a "?" over it. No 30, no choice row, no captions.

## Global rules
- Never show 30, the "15 per block", the 1·3·5 product, or the 70 → 42 → 30 chain before its line (70 at sol1-three L3, 42 at
  sol1-five L3, 30 at sol1-seven L2). No answer badge before sol1-seven L5 (chime at END of L5).
- Choice values (15, 30, 48, 60, 96) only in the question card / choice row and in traps (and 30 after the reveal). No running counter
  that passes through 15, 48 or 60 (e.g. the sol1 survivor counter must jump 210 → 70 → 42 → 30, not count up/down).
- Colours: prime 3 = primary green `#0cc281`, prime 5 = purple `#7b61ff`, prime 7 = orange `#f59e0b`; forbidden remainder = error red
  `#ef4343` with a cross, allowed = success `#21c45d`. Stage above y ≈ 860, math ≥ 48 px, `\dfrac` for fractions.
- Recurring widget **lockers**: two tall locker doors side by side (e.g. 220×340, centres x = 760 and 1160, top y ≈ 200), number
  plates on the doors, a "+1" arrow between them; under each a readout `\gcd(\cdot, 105) = …`.
- Recurring widget **remainder strip**: for prime p, a row of p small boxes labelled 0 … p−1 (box ≥ 70 px). Remainder 0 is crossed
  red with tag "n is a multiple", remainder p−1 crossed red with tag "n + 1 is a multiple", the rest green.

## Scenes
**intro** (L0–L1, lockers from frame 0): L0 doors read 14 and 15. L1 readouts appear: `\gcd(14,105) = 7`, `\gcd(15,105) = 15`,
red `≠` between them (the strong beat).

**question** (L0 name line, L1–L4): full card by ~8 s: "For how many integers n with 1 ≤ n ≤ 210 is gcd(n, 105) = gcd(n + 1, 105)?"
plus the choice row (`Choices` with `<Tex>`), each choice lit as read (L3: A–C, L4: D–E).

**asked** (L0–L2): card shrinks to the top. L0: small definition chip "gcd = biggest number dividing both". L1: lockers show 1 and 2,
readouts 1 and 1, green check. L2: lockers 14 and 15 again, readouts 7 and 15, red cross.

**try1** (pause): `PauseCard`, `<Countdown seconds={5}>`, question card visible.

**key** (chapter "The key idea: neighbors"): number line with two adjacent ticks n and n + 1 and a bracket "gap = 1".
- L0: `\gcd(n,105) = \gcd(n+1,105) = g`. L1: `g \mid n` and `g \mid n+1` (say "divides"; show the bar symbol or the word "divides").
- L2: bracket "gap = 1" glows; row `g \mid (n+1) - n = 1`. L3: `g = 1` boxed green: "both GCDs = 1".
- L4: `105 = 3 \times 5 \times 7` (each prime in its colour). L5: two rows: "n: not a multiple of 3, 5, 7" and "n + 1: not a multiple of 3, 5, 7".
- L6: reverse arrow: "both = 1 ⇒ equal ✓" (the rule works both ways).

**sol1-three** (chapter "Solution 1: three filters"): a big counter chip "210 numbers" at left; three funnels (green, purple, orange)
in a row.
- L1–L2: remainder strip for 3: boxes 0, 1, 2; 0 crossed ("n is a multiple of 3"), 2 crossed ("n + 1 is a multiple of 3"), 1 green.
- L3: list `1, 4, 7, 10, …` drips out of the green funnel; counter jumps to **70** with `210 \times \tfrac13 = 70` (use `\dfrac`).

**sol1-five**: L0–L1: strip for 5: 0 and 4 crossed, 1, 2, 3 green. L2: the five numbers 1, 4, 7, 10, 13 each drop into their
remainder box: 1→1, 4→4, 7→2, 10→0, 13→3 (each box gets exactly one; 4 and 10 land in red boxes, 1, 7, 13 in green).
L3: `70 \times \dfrac35 = 42`, counter jumps to **42**.

**sol1-seven**: L0: strip for 7: 0 and 6 crossed, 1–5 green. L1: small note "survivors: 1, 7, 13, 16, 22, 28, … repeat every 15".
(16 = 1 + 15, 22 = 7 + 15, 28 = 13 + 15; all pass filters 3 and 5. Don't list any number that fails.) L2: `42 \times \dfrac57 = 30`,
counter jumps to **30**. L3: telescoping row `\dfrac13 \times \dfrac35 \times \dfrac57 = \dfrac17`, the two 3s and two 5s struck
with `\cancel` (strike BOTH copies of each). L4 (the second fun-fact line): `210 \times \dfrac17 = 30`. L5: Answer badge "30 (B)",
chime at end of the line.

**sol2** (chapter "Solution 2: remainder combos"): a 3-column table headed "÷3", "÷5", "÷7".
- L0: block bar "1 … 105". L1: one example row, n = 16 → remainders (1, 1, 2). L2: `3 \times 5 \times 7 = 105` combos.
- L3: two numbers a < b in the block with the same combo → `b - a` is a multiple of 3, 5 and 7 → multiple of 105, but `0 < b - a < 105`. Red cross.
- L4: "each combo exactly once" (1-to-1 arrows sketch).
- L5: allowed lists: ÷3: {1}; ÷5: {1, 2, 3}; ÷7: {1, 2, 3, 4, 5}, in prime colours. L6: `1 \times 3 \times 5 = 15` per block; show the 15
  numbers as small chips: 1, 16, 22, 31, 37, 43, 46, 52, 58, 61, 67, 73, 82, 88, 103. L7: second block bar "106 … 210" with the same
  pattern (+105), `2 \times 15 = 30` (green). L8: "pick it when remainders are easy to list" tip card.

**traps** (chapter "Common traps"): one red trap card per choice, with the number on it.
- L0–L1 (A, 15): one block bar with "15", then the second block slides in: "2 blocks: 2 × 15 = 30".
- L2 (C, 48): card "48 = numbers 1–105 sharing nothing with 105 (n only)". L3–L4: lockers 4 and 5: readouts `\gcd(4,105)=1`,
  `\gcd(5,105)=5`, red ≠.
- L5 (E, 96): `48 \times 2 = 96`.
- L6 (D, 60): strip for 3 with only 0 crossed (2 wrongly green): `2 \times 3 \times 5 = 30` per block, `\times 2 = 60`.
  L7: lockers 2 and 3: `\gcd(2,105)=1`, `\gcd(3,105)=3`, red ≠.

**variant** (chapter "Your turn: a variant"): card "For how many integers n with 1 ≤ n ≤ 165 is gcd(n, 165) = gcd(n + 1, 165)?" (no choices).
**try2**: `PauseCard`, `<Countdown seconds={5}>`, variant card visible. Never show 27 before variant-answer L3.
**variant-answer**: L0 "both GCDs = 1". L1 `165 = 3 \times 5 \times 11`. L2 three strips: 3 (keep 1), 5 (keep 1, 2, 3), 11 (keep 1–9;
0 and 10 crossed). L3 `1 \times 3 \times 9 = 27`, Answer badge 27, chime at end of line.

**recap** (chapter "Recap"): L0 lockers n, n + 1 with "share nothing" tag. L1 rule card: "equal GCDs ⇒ both 1 → count allowed
remainders, prime by prime". L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.
