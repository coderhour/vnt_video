# Builder brief: 2026-12-22-plus-18-same-gcd

Question `amc_practice_amc10_mixed_template:c3-007`: for how many positive integers n ≤ 600 is gcd(n, 600) = gcd(n + 18, 600)?
Answer **B, 180**. Variant: n ≤ 200, gcd(n, 200) = gcd(n + 6, 200) → **60** (last digits 1, 3, 7). `verify.py` asserts every number below.
Hook pattern: **surprise** (gcd(7, 600) = 1 but gcd(25, 600) = 25). Sign-off "Happy solving!" (`SignOff text="Happy solving!"` on recap L2).
Title: "Add 18, Same GCD With 600? | AMC 10 Number Theory". Thumb hook: **"Think It's 240?"** (trap D, the "forgot n + 18" slip;
picked over the runner-up title "gcd(n, 600) = gcd(n + 18, 600)? | AMC 10 …", which matches searches exactly but is unreadable
in the ~40-char mobile cut; the chosen title still carries GCD, 600, 18, and the thumb shares no word with it).
60 lines. `caption_digits: true`. Write "GCD" in captions/screen as `\gcd` in KaTeX ("G C D" is spoken only).

## Global rules
- Never show 180, "1, 3, 9" as the surviving digits, or a "3 per 10" count before sol1-count L1. No answer on the Thumb.
- Choice values (120, 180, 225, 240, 276) appear only in the question card / choice row and in traps, never as running readouts.
- Colours: twos part = primary green `#0cc281`, threes part = purple `#7b61ff`, fives part = orange `#f59e0b`. Match = success
  `#21c45d` check, mismatch = error `#ef4343` cross. Stage above y ≈ 860. Math ≥ 48 px, use `\dfrac` for fractions.
- Recurring widget "the pair": two number chips side by side, `n` and `n + 18` (e.g. centers x = 760 and 1160, y ≈ 420),
  with an arrow "+18" between them; under each chip a `\gcd(\cdot, 600)` readout. Reuse it in intro, asked, sol1, traps.
- Recurring widget "the parts bar": 600 shown as three coloured boxes `8 | 3 | 25` (labels "2s", "3s", "5s" beneath).

## Scenes
**intro** (L0–L1, figure from frame 0): the pair with n = 7. L0: under 7 the readout `\gcd(7, 600) = 1` appears. L1: "+18"
arrow animates, chip 25 appears with `\gcd(25, 600) = 25` (big, orange pop: the one strong beat). Small top text "same?" with red ≠
between the readouts.

**question** (L0 name line, L1–L4): full card: "For how many positive integers n ≤ 600 is gcd(n, 600) = gcd(n + 18, 600)?" and
the choice row (A) 120 (B) 180 (C) 225 (D) 240 (E) 276 (`Choices` with `<Tex>`), each choice lit as it is read (L3–L4). Card up by ~8 s.

**asked** (L0–L1): card shrinks to the top. L0: pair with n = 1 → 19, readouts 1 and 1, green check. L1: pair with n = 2 → 20,
readouts 2 and 20, red cross. (gcd(19, 600) = 1, gcd(20, 600) = 20.)

**try1** (pause): `PauseCard`, `<Countdown seconds={5}>`, question card visible.

**sol1-split** (chapter "Solution 1: prime by prime"):
- L0: `600 = 8 \times 3 \times 25` → the parts bar.
- L1: under each box its prime power: `8 = 2^3`, `3`, `25 = 5^2`.
- L2: `\gcd(n, 600)` = green slot × purple slot × orange slot (three empty coloured slots).
- L3: example n = 60: slots fill `\gcd(60,8)=4`, `\gcd(60,3)=3`, `\gcd(60,25)=5`; then `4 \times 3 \times 5 = 60 = \gcd(60, 600)`.
- L4: two slot rows (for n and for n + 18), with "match?" between each pair of slots: "three checks".

**sol1-threes** (L0–L1): purple column only. L0: `18 = 3 \times 6`. L1: number line chips n and n + 18 both purple-dotted (both
multiples of 3) or both plain; purple slot pair gets a big green check "always". Keep it short; the check stays as a tick on the
left-side checklist (3s ✓) for the rest of solution 1.

**sol1-twos** (L0–L4): green column. L0: odd n: both green slots = 1, check. L1–L3: a table, rows appear as said:
| n | n+18 | share with 8 |
| 2 | 20 | 2, 4 ✗ |
| 4 | 22 | 4, 2 ✗ |
| 6 | 24 | 2, 8 ✗ |
| 8 | 26 | 8, 2 ✗ |
(rows 2, 4 on L2; rows 6, 8 on L3.) L4: label "repeats every 8" (e.g. 10 behaves like 2: show "10 → 28: 2, 4" faint), then the
rule chip **"n is odd"** goes to the checklist (2s: n odd).

**sol1-fives** (L0–L3): orange column. L0: `18` not a multiple of 5 (`18 = 3 \cdot 5 + 3`); L1: example n = 5 → 23: parts 5 and 1,
red cross (gcd(5,25)=5, gcd(23,25)=1). L2: rule chip "5 ∤ n": last-digit row 0 1 2 3 4 5 6 7 8 9 with 0 and 5 struck. L3:
"5 ∤ n + 18": n + 18 ending in 0 or 5 ⇔ n ending in 2 or 7 (show 2 + 18 = 20, 7 + 18 = 25); strike 2 and 7. Checklist: 5s.

**sol1-count** (L0–L3): L0: digit row reduced to odd digits 1 3 5 7 9. L1: strike 5 and 7 (reasons as tiny labels "5 | n",
"n+18 ends in 5"); 1, 3, 9 glow green, "3 per 10". L2: `600 \div 10 = 60` blocks, `60 \times 3 = 180`. L3: `Answer` badge 180,
choice B highlighted, chime at end of line.

**sol2-gap** (chapter "Solution 2: the gap trick"):
- L0: `g = \gcd(n, 600) = \gcd(n+18, 600)`.
- L1: number line from n to n + 18, bracket "gap 18"; `g \mid n`, `g \mid n+18` ⇒ `g \mid 18`.
- L2: `g \mid 600` too ⇒ `g \mid \gcd(18, 600) = 6`.
- L3: four chips 1, 2, 3, 6; strike-through chips "4" and "5" labelled "can't be inside".
- L4: converse row: `\gcd(n,600) = \gcd(n,6) = \gcd(n+18,6) = \gcd(n+18,600)` with "18 is a multiple of 6" under the middle `=`.

**sol2-count** (L0–L6):
- L0: rule card "4 ∤ n, 5 ∤ n, 4 ∤ n+18, 5 ∤ n+18".
- L1: n = 6 → 24 (24 = 4 × 6, red), so "n odd".
- L2: `600 \times \tfrac12 = 300` odd numbers (use `\dfrac{1}{2}`).
- L3: odd numbers 1 3 5 7 9 with remainders ÷5 under them: 1 3 0 2 4 (all five remainders).
- L4: strike remainder 0 ("5 | n") and remainder 2 ("5 | n+18", since 2 + 18 = 20); keep `\dfrac35`.
- L5: `300 \times \dfrac{3}{5} = 180`, green check "same answer".
- L6: small side-by-side card "Gap trick: small gap → few possible GCDs".

**traps** (chapter "Common traps"): choice cards in red, one per wrong choice, with the sum on the card:
- L0–L1: "depends only on the last digit" → `600 = 60 \text{ blocks of } 10` → answer = 60 × (whole number). Cards C 225 and E 276 get
  a red stamp "not a multiple of 60" (225 = 60 × 3.75, 276 = 60 × 4.6). (Note: 120, 180, 240 are multiples of 60.)
- L2: card A 120: `600 \times \tfrac12 \times \tfrac23 \times \tfrac35 = 120` ("also threw out multiples of 3").
- L3: counterexample pair 3 → 21: `\gcd(3,600)=3`, `\gcd(21,600)=3`, green check (3 works).
- L4: card C 225: `600 \times \tfrac58 \times \tfrac35 = 225` ("multiples of 8 passed too": 5 of 8 kinds).
- L5: pair 8 → 26: gcd 8 vs gcd 2, red cross.
- L6: card D 240: `600 \times \tfrac12 \times \tfrac45 = 240` ("only checked 5 ∤ n").
- L7: pair 7 → 25 (the intro pair again): 1 vs 25, red cross.

**variant** (chapter "Your turn: a variant", L0–L1): card "For how many positive integers n ≤ 200 is gcd(n, 200) = gcd(n + 6, 200)?"
(no choices). **try2**: `PauseCard` `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (L0–L3): L0: `200 = 8 \times 25`, gap 6. L1: pair 2 → 8: twos parts 2 and 8, red cross; chip "n odd".
L2: odd digits 1 3 5 7 9: strike 5 ("5 | n") and 9 (9 + 6 = 15). L3: 1, 3, 7 glow; `200 \div 10 = 20`, `20 \times 3 = 60`, Answer 60.

**recap** (chapter "Recap", L0–L2): L0: summary card "Split the GCD prime by prime: check the 2s, 3s, 5s separately" with the parts bar;
L1: "A shared divisor divides the difference" with `g \mid n, \ g \mid n+18 \Rightarrow g \mid 18`. L2: `SignOff` "Happy solving!".

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice"; hook **"Think It's 240?"** with "240" in red at 96 px. Figure: big
`\gcd(n, 600) \overset{?}{=} \gcd(n+18, 600)` (≥ 90 px) and beneath it the pair widget 7 →(+18)→ 25 with gcd readouts 1 and 25
and a red ≠. No 180, no captions, no choice row.
