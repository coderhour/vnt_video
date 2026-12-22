# Builder brief: 2026-12-22-six-fourth-no-common-factor

Question `amc_practice_amc10_mixed_template:c1-379`: ordered triples (a, b, c) of positive integers with abc = 6^4 and gcd(a, b, c) = 1.
Answer **B, 144**. Variant: abc = 400, gcd 1 → **72**. `verify.py` asserts everything (run it).
Hook pattern: which is bigger / guess first ("Do MOST triples share no common factor, or only a few?"). The answer to the hook
(144 of 225, most) is said in sol2 line 12. Sign-off "Keep exploring!".
Title: "abc = 6⁴, gcd 1: How Many Triples? | AMC 10 Number Theory". Thumb hook: **"Think It's 225?"** (picked over the
runner-up "Most Triples Share Nothing? abc = 6⁴": that one is vague for search; this title carries the search words abc, gcd, triples
and the thumb names the real trap, choice E, with no shared word).

## Visual language (all scenes)
- Three "jars"/boxes side by side labeled **a**, **b**, **c** (e.g. 260 px wide, centers x = 560, 960, 1360, top y ≈ 380, bottom y ≈ 700).
- Tokens: round chips "2" in primary green `#0cc281`, chips "3" in secondary purple `#7b61ff`, ~70 px, white bold digit ≥ 48 px.
  For the variant, chips "5" in orange (e.g. `#f59e0b`).
- A split is written as a tuple row, e.g. `(4, 0, 0)`, one entry above each box, same colour as the prime.
- "Good" = success green `#21c45d` check; "bad" = error red `#ef4343` cross. Stage stays above y ≈ 860.

## Scenes
**intro** (L0–L1, figure on screen from frame 0): the equation `a × b × c = 6^4` large at top; the three boxes below with 4 green
"2" chips and 4 purple "3" chips hovering above them. L1: two pill buttons "MOST?" / "ONLY A FEW?" pulse, plus "Guess now!".
Never show 144, 225 or 64 % here.

**question** (L0 name line, L1–L4): full question card: prompt `How many ordered triples (a, b, c) of positive integers satisfy abc = 6^4
and gcd(a, b, c) = 1?` and the choice row (A) 81 (B) 144 (C) 196 (D) 216 (E) 225 (`Choices` with `<Tex>`). Highlight the choices
as they are read on L3–L4. Full question visible by ~8 s.

**asked** (L0–L1): L0: two rows `(16, 81, 1)` and `(81, 16, 1)` with "≠" between, label "ordered: both count". L1: `gcd(a, b, c) = 1`
→ "no number > 1 divides all three". Mark-highlight "ordered" and "gcd = 1" in the question card.

**try1** (pause): `PauseCard` / `<Countdown seconds={5}>`, question card still visible.

**sol1-primes** (chapter "Solution 1: share out the primes"):
- L0: `6^4 = 2^4 × 3^4` morphs from `6^4` (show `6 = 2 × 3` small, then the row).
- L1: 4 green and 4 purple chips appear above the boxes ("hand out four twos and four threes").
- L2: fade the purple chips to ghost; the green chips drop into the boxes as (3, 1, 0) (not (2,1,1): the "every number got a two"
  state belongs to L3 only). Label "maybe none" over box c.
- L3: re-drop to (2, 1, 1): every box has a green chip; a red "2 divides all three!" banner, red cross.
- L4: big rule card: "At least one number gets **no 2s**" and below "…and **no 3s**". Keep it on screen (small, top right) through sol1-list.

**sol1-list** (build the list as counted, grouped by colour per shape):
- L0: header "Share 4 twos, someone gets none".
- L1: shape `(4,0,0)`: three mini box-triples showing (4,0,0), (0,4,0), (0,0,4); counter "3".
- L2: shape `(3,1,0)`: six arrangements in a 3×2 mini grid; on the voice "three choices… then two" show `3 × 2 = 6`.
- L3: shape `(2,2,0)`: (2,2,0), (2,0,2), (0,2,2); "3".
- L4: shape `(2,1,1)` appears greyed with a red cross ("every number gets a 2"); small note "no other way to split 4"
  (the 4 shapes: 4+0+0, 3+1+0, 2+2+0, 2+1+1).
- L5: sum row `3 + 6 + 3 = 12` in green.

**sol1-multiply**:
- L0: purple column "3s: 12 ways" next to green "2s: 12 ways".
- L1: a 12 × 12 grid sketch (or "12 × 12" with connecting lines from one green split to every purple split) — "any goes with any".
- L2: worked example in the boxes: green tuple `(4, 0, 0)`, purple tuple `(0, 3, 1)` above a, b, c; box contents become
  `2^4 = 16`, `3^3 = 27`, `3^1 = 3`; row `16 × 27 × 3 = 1296 = 6^4` ✓ and "gcd = 1" ✓.
- L3: `12 × 12 =` (no result yet). L4: `144` reveal with `Answer` + chime at END of L4; choice B lights green.

**sol2** (chapter "Solution 2: throw out the bad ones"):
- L0: title "All triples − bad triples".
- L1: the `(2,1,1)` shape returns un-crossed: its 3 arrangements (2,1,1), (1,2,1), (1,1,2). L2: `12 + 3 = 15` for 2s, "15" for 3s.
- L3: `15 × 15 = 225` "all triples" (a big rectangle/box labelled 225).
- L4–L5: inside the 225 rectangle, a circle "2 divides all: 3 × 15 = 45" (green outline).
- L6: a second overlapping circle "3 divides all: 45" (purple).
- L7: the overlap lens flashes: "thrown out twice!". L8: lens label "6 divides all: 3 × 3 = 9", "+ 9".
- L9: row `225 − 45 − 45 = 135`. L10: row `135 + 9 = 144` ✓ "It matches!".
- L11: bar/fraction "144 of 225" with the bar past the halfway mark, label "most!" (no percent spoken; on screen "144 / 225" only;
  "≈ 64%" small is optional). This is the hook payoff.
- L12: tip card "Pick this when the bad cases are easier to count."
Two-circle Venn: make circles equal size (45 each) and lens small (9); don't imply exact area proportions beyond that.

**traps** (chapter "Common traps"), one red trap card per line, each with its sum:
- L0: E 225 = `15 × 15`, "ignores gcd = 1".
- L1: D 216 = `225 − 9`, "only removes gcd a multiple of 6"; L2: on the same card add the two missed circles "gcd even: 45", "gcd multiple of 3: 45".
- L3: C 196 = `14 × 14`, `14 = 15 − 1`; L4: show (2,1,1) with only ONE arrangement crossed, the other two (1,2,1), (1,1,2) left in (red ring around them).
- L5: A 81 = `9 × 9`, `9 = 12 − 3`: the three (4,0,0)-type splits struck out by mistake.
Say "what you'd get if" style is already in the lines; don't add claims about how many kids pick a choice.

**variant** (chapter "Your turn: product four hundred", L0–L1): card `abc = 400`, `gcd(a, b, c) = 1`, "How many ordered triples?"
No choices. Do NOT show 2^4 × 5^2 or 72 here.
**try2**: `PauseCard` / `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (chapter "Product four hundred: the answer"):
- L0: `400 = 2^4 × 5^2`. L1: green "2s: 12 ways" (reuse the list's mini summary).
- L2: two orange "5" chips into boxes: shapes `(2,0,0)` ×3 and `(1,1,0)` ×3 → `3 + 3 = 6`.
- L3: try to put a 5 in every box: only 2 chips for 3 boxes, third box empty; "needs three 5s" with red cross.
- L4: `12 × 6 =` ; L5: `72` reveal + chime at end of the line.

**recap** (chapter "Recap"): L0: the boxes with green and purple chips, "share each prime's power, one prime at a time".
L1: rule "gcd 1 ⇒ each prime skips at least one number". L2: `12 × 12` style "multiply across the primes".
L3: `<SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />`.

## Global rules
- Never show 144 (or "most" answer, 64 %) before sol1-multiply L4. Never show 72 or `2^4 × 5^2` before variant-answer.
- The (2,1,1) shape is shown crossed in Solution 1 and un-crossed in Solution 2: keep the colours consistent (red cross only in sol1 and traps).
- Choice values 196/216/81 appear only in the question card and the traps scene; 225 also appears in sol2 L3 onward (as the total).
- Each number spoken must be on screen at that moment; spoken "six to the fourth" = `6^4` (optionally `= 1296` small).

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Think It's 225?" at 96 px, with "225" in red `#ef4343`. Figure: `abc = 6⁴` big, the three boxes
a, b, c with four green "2" chips and four purple "3" chips falling in (some boxes already holding chips, one box empty-looking
is fine), and a small `gcd = 1` tag. No 144, no choice row, no captions.
