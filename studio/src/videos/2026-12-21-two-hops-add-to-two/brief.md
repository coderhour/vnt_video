# Builder brief: 2026-12-21-two-hops-add-to-two

Question `amc_practice_amc10_mock_test_template:c2-092` (AMC 10, level 5): f from the integers to the integers with
f(f(n)) = n + 2 and |f(n) − n| ≤ 10 for every n. How many such f? Choices 1 / 9 / 10 / 19 / 21. **Answer 9 (B).**
`verify.py` (< 1 s) brute-forces windows [−L, L] (L = 16, 30, 40) and finds exactly the 9 patterns f(0) = c, f(1) = 1 + (2 − c),
c ∈ {−7, −5, …, 9}; checks the family on [−200, 200], every trap number, the chain 0 → 3 → 2 → 5 → 4 → 7 (c = 3), f(−2) = c − 2,
and the variant (5).
Duplicate check: closest existing is `2026-12-01-swap-twice-function` (f(n) + f(n+1) = 2n + 1 and f(f(n)) = n; answers which f(0)).
Different rules and trick. No 2026-12-21 sibling uses f(f(n)).

Hook pattern: **trap-first** ("The tempting answer here is ten. It's wrong…"). 60 lines. Sign-off "You have got this!".
App-first: `"mp4": "pending"`, no mp4. Thumb hook: **"Think It's 10?"**.

## Visual language (whole video)
- **Hop** = an arc from n to f(n). Hops that START on an even number: green `#0cc281`, arc ABOVE the line/row.
  Hops that START on an odd number: purple `#7b61ff`, arc BELOW. Hop labels in the arc's colour, KaTeX ≥ 48 px:
  `+c` (green) and `+(2-c)` (purple). In Solution 2 the same colours carry `+a` and `+b`.
- **c** is orange (`#f59e0b`-ish) everywhere it appears (chips, formulas, interval labels).
- **Symbolic chain** (Solution 1): two rows of chips, 110 px wide round-rect chips, text 52 px.
  Top row (evens): `0` at x = 560, `2` at 860, `4` at 1160, `6`-slot unused; y = 330.
  Bottom row (odd side): `c` at x = 710, `c+2` at 1010, `c+4` at 1310; y = 560.
  Hops zig-zag: 0 → c (green, label `+c`), c → 2 (purple, `+(2−c)`), 2 → c+2 (green), c+2 → 4 (purple), 4 → c+4 (green).
  Left extension (sol1-left): `−2` at x = 260 top row, `c−2` at x = 410 bottom row. Rows are NOT a number line (c is unknown):
  no tick marks, no scale, so nothing suggests a value for c. Colour the chain by ROW (top row hops green, bottom row hops
  purple) — c's parity is unknown until sol1-odd L4, so no "even/odd" labels on the rows before then.
- **Number line** (only where numbers are concrete: asked L3, sol1-count, traps, variant-a): x = 960 + 52·k for k from −14 to 14
  (x = 232 … 1688), y = 470, integer ticks, labels every 2 (≥ 48 px would collide at every tick; label evens, plus the
  endpoints that matter, in their own slots above/below).
- Formula rows: right panel, x ≥ 1150 when a figure is on the left; keep every row ending before x ≈ 1880, stage above y ≈ 860.

## Global "never show X before line Y"
- **9** as a count, the B-chip highlight or the answer badge: never before `sol1-count` L6. (On `sol1-count` L5 the nine values
  appear one by one as dots; no counter until L6.)
- The odd values −7…9 as a list: not before `sol1-count` L5. The interval −8 … 10: not before `sol1-count` L4.
- **11** (c = −9 hop): only from `traps` L3.
- Variant answer **5** and its list: not before `variant-a` L4.
- No concrete value for c anywhere in Solution 1's chain (`sol1-chain`, `sol1-left`, `sol1-odd`): symbols only.
- The question card's choice row is fine to show 1/9/10/19/21 (choices), but don't highlight any choice before `sol1-count` L6.

## Scenes

**intro** (chapter "The question", ≤ 8 s). Frame 0: `f(f(n)) = n + 2` big (80 px) top centre (y ≈ 220), and under it the
number line snippet 0…4 (x 660–1260) with ONE green hop from 0 to a chip "?" and a purple hop from "?" to 2 (the "?" chip sits
below the line between 0 and 2, not at a number). L1: a red chip "10?" pops at the right (x ≈ 1500, y ≈ 470) with a red
strike-through drawn at "It's wrong". L2: the strike stays, red chip fades to 40 %.

**question** (≈ 8 s in). Full question card: prompt text (KaTeX for `f(f(n)) = n + 2` and `|f(n) − n| ≤ 10`), choices row
A 1 · B 9 · C 10 · D 19 · E 21 (Choices helper). L2: highlight `f(f(n)) = n + 2` (Mark sweep), small caption-free tag "use f twice → up 2".
L3: highlight `|f(n) − n| ≤ 10`. L5/L6: choice row pulses chip by chip as read. L7 name line: no extra visual.

**asked**. Left: two key-fact pills "for EVERY integer n (negatives too)" and "goal: count the functions f". L2: on the number line
(k = −2…8 visible) draw a hop from 3 to a "?" chip (no concrete value) with a bracket "≤ 10" under it, plus the formula `|f(n) − n| ≤ 10` → pill
"every hop ≤ 10 long". L3: show `f(n) = n + 1`: hops 0→1 (green +1), 1→2 (purple +1), 2→3, 3→4: a staircase of little arcs;
a grey "others?" chip at the end.

**try1** pause: `hold 5`, `<Countdown seconds={5}>`, question card dimmed behind.

**sol1-chain** (chapter "Solution 1: follow the hops"). Symbolic chain (coordinates above).
L1: chip `0` appears. L2: chip `c` (orange) + green hop 0 → c labelled `+c`; right panel row `f(0) = c`.
L3: right panel `f(f(0)) = 2`; chip `2` + purple hop c → 2, unlabelled for now (its `+(2−c)` label comes on L7). L4: row `f(f(c)) = c + 2`. L5: row `f(c) = 2 ⇒ f(2) = c + 2`; chip `c+2`, green hop 2 → c+2. L6: chips `4`,
`c+4`, hops c+2 → 4 (purple) and 4 → c+4 (green), then a faded "…" to the right. L7: the hop labels appear in turn on the
first three arcs: `+c`, `+(2−c)`, `+c`. Hold 0.8.

**sol1-left**. Chain slides right by 300 px if needed so `−2` (top) and `x` (bottom, a grey chip) fit on the left.
L1: chip `−2`, green-ish dashed hop −2 → x. L2: arrow x → 0 labelled with row `f(x) = 0` (from f(f(−2)) = −2 + 2 = 0), then
row `f(0) = f(f(x)) = x + 2`. L3: row `x + 2 = c ⇒ x = c − 2`; the grey `x` chip morphs to orange `c−2`; a faded "…" on the left.
Show those three rows exactly; voice says each.

**sol1-odd**. Keep the chain, collapse to a compact top band. Right/centre panel:
L1: all green hops glow; pill "every even number hops +c". Then "c even?" in orange.
L2: row `c even ⇒ f(c) = c + c = 2c`. L3: row `but f(c) = 2 ⇒ 2c = 2 ⇒ c = 1` with `1` red-circled and "not even!" in red
(`#ef4343`). L4: row `c is odd`; bottom-row chips light up as "c−2, c, c+2, c+4, … = every odd number". L5: pill pair
"evens hop +c" (green), "odds hop +(2−c)" (purple). L6: check row `n even: n → n + c → n + c + (2 − c) = n + 2` with a green check.
L7: `n odd: n → n + (2 − c) → n + 2` green check.

**sol1-count**. Number line k = −14…14. Two shaded bands:
L1: formulas `|c| ≤ 10` and `|2 − c| ≤ 10` on the right panel (or above the line). L2: green band over −10 … 10 (label "hop c").
L3: purple band over −8 … 12 (label "hop 2 − c"); side row `|2 − c| ≤ 10 ⇔ −8 ≤ c ≤ 12`.
L4: overlap −8 … 10 brightens (others fade), label "both"; even ticks in the overlap grey out ("c odd").
L5: orange dots pop at −7, −5, −3, −1, 1, 3, 5, 7, 9 one per spoken value (no counter yet). Show −9 and 11 as faded hollow
circles just outside (they're odd but out of the overlap).
L6: counter "9 values → 9 functions", then the answer card `9` (B) with chime at END of line.

**sol2** (chapter "Solution 2: use f once more"). Formula morph, centred, one idea per row:
L1: `f(f(n)) = n + 2` then an orange `f(` … `)` wraps both sides: `f(f(f(n))) = f(n + 2)`.
L2: highlight right side `f(n + 2)`. L3: group the left as `f(f(` **f(n)** `))` with `f(n)` boxed as "m"; row
`f(f(m)) = m + 2 ⇒ f(f(f(n))) = f(n) + 2`. L4: result row `f(n + 2) = f(n) + 2` (big, boxed) + tiny number-line sketch: input
arrow moves +2, output arrow moves +2. L5: pills "even n: f(n) = n + a" (green) and "odd n: f(n) = n + b" (purple).
L6: row `a even ⇒ f(f(0)) = f(a) = 2a = 2 ⇒ a = 1` with red "not even!". L7: row `a odd ⇒ f(f(0)) = f(a) = a + b = 2` and
"same count → 9". L8: tip card "See f(f(…))? Use f once more."

**traps** (chapter "Common traps"). One red trap card per choice, number line under it where useful.
L1: card A "1": `f(n) = n + 1` only → "that's just c = 1" (one orange dot at 1). L2: card C "10": odd c from −9 to 9 drawn as
10 dots over the green band only (−10…10). L3: dot at −9 turns red; row `2 − (−9) = 11 > 10` and a long purple hop of 11
(e.g. 1 → 12) with "too far!". L4: card D "19": whole numbers −8…10, 19 dots (odd and even). L5: c = 2: chips `0 → 2 → 4`
with row `f(f(0)) = 4 ≠ 2`, red cross. L6: card E "21": every whole number −10…10, 21 dots. Sums on the cards:
C: `10 odd numbers (−9…9)`; D: `−8…10 → 19 numbers`; E: `−10…10 → 21 numbers`.

**variant-q** (chapter "Your turn: a variant"). Card: `f(f(n)) = n − 2` (the "−" in orange to flag the twist) and
`|f(n) − n| ≤ 6`, "How many functions?". **try2** pause `hold 5`, `<Countdown seconds={5}>`.

**variant-a**. L1: chain chips `0 → c → −2` (green hop `+c`, purple hop `+(−2−c)`). L2: row `c even ⇒ 2c = −2 ⇒ c = −1`, "not even!",
then "c odd". L3: number line bands: green −6 … 6 ("hop c"), purple −8 … 4 ("hop −2 − c"), rows `|c| ≤ 6`, `|−2 − c| ≤ 6 ⇔ −8 ≤ c ≤ 4`.
L4: dots at −5, −3, −1, 1, 3, then answer badge `5` (chime at end of line).

**recap** (chapter "Recap"). L1: card `f(f(…))` → `f(n + 2) = f(n) + 2` (shift rule). L2: two pills even/odd + "every hop ≤ limit".
L3: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice".
- Hook 96 px: "Think It's **10**?" with "10" in red. (Title is "f(f(n)) = n + 2: How Many f? | AMC 10 Functional Equation";
  no shared word.)
- Figure: `f(f(n)) = n + 2` in large KaTeX (≈ 90 px) above a short number line 0…4 with a green hop 0 → "?" (chip below the line
  between 0 and 2) and a purple hop "?" → 2. No answer, no choices, no captions.

## Meta
Title chosen from 5 pairs: "f(f(n)) = n + 2: How Many f? | AMC 10 Functional Equation" + thumb "Think It's 10?" — beat
"Not Just n + 1! How Many f Work? | AMC 10 Functional Equation" (61 chars, over the limit, and n + 1 half-gives the trap).
Description has a `CHAPTERS` placeholder line for the builder to replace with tts.py's chapter list.
