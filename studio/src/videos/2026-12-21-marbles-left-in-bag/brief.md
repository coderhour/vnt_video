# Builder brief: 2026-12-21-marbles-left-in-bag

Question `amc_practice_amc10_mock_test_template:c2-152` (AMC 10, level 5, expected value). Answer **293/84 = choice B** (index 1).
Variant (2 red, 2 white, 4 blue): **24/7**. `narration.json`: 60 lines, `caption_digits` on plus a `captions` map (fractions as a/b).
`verify.py` (runs ~5 s, enumerates all 9! orders) asserts every number below, including the per-order identity used in Solution 2.
App-first: meta.json has `"mp4": "pending"` — build the Composition + Thumb, check stills, do NOT render video.mp4.
Hook pattern: **trap-first** (as assigned). Sign-off: `<SignOff text="Now go try the variant again without me!" />` on recap line 3.
Thumb hook: **"Think It's 29/6?"** (title: "How Many Marbles Stay in the Bag? | AMC 10 Expected Value").
Not a duplicate: `2026-11-30-red-used-up-second` (which color runs out 2nd) and `2026-12-15-red-and-blue-both-out`
(waiting for the later of two colors) are related bag problems with different questions/methods.

Choices on screen (KaTeX `\dfrac`, ≥ 48 px): A 15/7, B 293/84, C 29/6, D 463/84, E 293/42.

## Marble look (all scenes)
- Marble colors must not clash with the trap red `#ef4343`: red marble = deep crimson `#c0263a` with a darker rim + small white
  highlight; white marble = `#ffffff` fill with grey `#9aa3ad` 3 px rim; blue marble = `#2f6fe4`. Radius ~34 px in rows.
- "The row": 9 marbles left-to-right in draw order, centered, y ≈ 380, pitch ~120 px (x ≈ 480 … 1440). Position numbers 1–9 small grey above.
- Example row used in `asked`, `sol1-plan` and `sol2`: **B W R B W R B W B** (positions 1–9). Reds at 3, 6; whites 2, 5, 8; blues 1, 4, 7, 9.
  Red is used up at position 6 → STOP after 6 → 3 left (positions 7, 8, 9: B W B). (3 is not a choice, so it can't leak an answer.)

## Global rules
- Never show 293/84 as the answer, a green B, or a check mark before `sol1-sum` line 4 ("Divide the top and bottom by five…"). Chime at END of that line.
- 29/6 appears in the intro only struck through / with a red "✗ trap" tag. Never green.
- Never show the variant answer 24/7 before `variant-answer` line 5. Chime at end of that line.
- No decimals except 293/42 ≈ 6.98 on the trap-E card (voice says "almost seven").
- Every fraction spoken is on screen at that moment as `\dfrac`. Keep KaTeX rows < x ≈ 1880 and the stage above y ≈ 860.

## Scenes
**intro** (chapter "The question", figure from frame 0): left = the bag (drawstring sack, ~360 px) with 2 red, 3 white, 4 blue marbles
visible; right = big `\dfrac{29}{6}` . L1: it appears, at "It's wrong" a red strike + "✗" stamp. L2 ("counts some marbles twice"):
two marbles light up with a small "×2" badge in red next to one of them (any one blue in the bag). ≤ 8 s total.

**question**: full question card (text top, bag at left) up by ~8 s. L2 the bag counts 2 / 3 / 4 labelled under each color.
L3: one marble lifts out of the bag. L4 "every marble of some color": the 2 reds get a bracket "all drawn → stop". L5 highlight
"expected number … still in the bag". L6–L7: choice row A–E (two lines, A–C then D–E appear with their lines). No highlight on any choice.

**asked**: L1 the example row B W R B W R B W B slides out of the bag marble by marble. L2: the second red (pos 6) gets a
"used up!" tag and a vertical STOP bar between positions 6 and 7; positions 7–9 stay bright and are boxed "still in the bag: 3",
positions 1–6 dim.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question card + choices visible.

**sol1-plan** (chapter "Solution 1: marble by marble"): L2 a light bulb above each of the 9 marbles of the example row; bulbs 7, 8, 9
glow (their marbles are left), 1–6 off. L3 show the row: `E[\text{left}] = p_1 + p_2 + \dots + p_9` (one p per bulb).

**sol1-blue**: one blue marble with a gold ring ("this blue"). L2: two labels "all reds before it" OR "all whites before it".
L3: mini row of just 3 marbles (R, R, ring-blue) shuffling between the 3 "last slot" options; show the 3 cases: B last ✓, R last, R last.
L4: `\dfrac13` under a box "after both reds". L5: mini row blue + 3 whites, 4 cases, `\dfrac14` "after all whites".
L6: overlap — draw two overlapping circles (Venn): left "after all reds 1/3", right "after all whites 1/4", overlap "after all six 1/6";
overlap shaded, a "counted twice → −" tag. L7 row: `\dfrac13+\dfrac14-\dfrac16=\dfrac4{12}+\dfrac3{12}-\dfrac2{12}=\dfrac5{12}`.
Keep `blue: 5/12` as a small result chip top-right for the rest of solution 1.

**sol1-white**: white marble ringed. L2 three chips: after reds `\dfrac13`, after 4 blues `\dfrac15`, after all 6 `\dfrac17`.
L3 `\dfrac13+\dfrac15-\dfrac17=\dfrac{35}{105}+\dfrac{21}{105}-\dfrac{15}{105}=\dfrac{41}{105}`. Chip "white: 41/105".

**sol1-red**: red marble ringed. L1 chips after 3 whites `\dfrac14`, after 4 blues `\dfrac15`. L2 after all 7 `\dfrac18`, row
`\dfrac14+\dfrac15-\dfrac18=\dfrac{10}{40}+\dfrac8{40}-\dfrac5{40}=\dfrac{13}{40}`. Chip "red: 13/40".

**sol1-sum**: 3-row table (color dot | how many | chance | product): blue 4 × 5/12 = 5/3; white 3 × 41/105 = 41/35; red 2 × 13/40 = 13/20.
L1 table fills; L2 the sum row `\dfrac53+\dfrac{41}{35}+\dfrac{13}{20}`; L3 `=\dfrac{700}{420}+\dfrac{492}{420}+\dfrac{273}{420}=\dfrac{1465}{420}`;
L4 `\dfrac{1465\div5}{420\div5}=\dfrac{293}{84}` → choice B turns green + chime at end of line. hold 1.5.

**sol2-behind** (chapter "Solution 2: color by color"): example row again. L1 a bracket over positions 7–9 labelled "behind red"
(after the last red, pos 6). L2 also bracket "behind white" over position 9 (last white is pos 8); "behind blue" = empty (last blue is pos 9).
Text: "left ⇔ behind some whole color". L3–L4 table "average number behind": red 7 × 1/3 = 7/3; white 6 × 1/4 = 3/2; blue 5 × 1/5 = 1
("others" = marbles not of that color; each is behind the whole color when it is last among itself + that color).
L5 `\dfrac73+\dfrac32+1=\dfrac{29}6` with a red tag "choice C — the trap!" (NOT green).

**sol2-fix**: L1 back to the example row: brackets give 3 + 1 + 0 = 4, but only 3 are left; marble 9 (blue) sits under BOTH brackets →
red "×2" badge on it. L2–L3 second table "behind two colors": red & white: 4 blues × 1/6 = 2/3; red & blue: 3 whites × 1/7 = 3/7;
white & blue: 2 reds × 1/8 = 1/4. L4 `\dfrac{29}6-\dfrac23-\dfrac37-\dfrac14`; L5 `=\dfrac{406-56-36-21}{84}`;
L6 `=\dfrac{293}{84}` with "✓ same answer" (B already revealed). L7 small takeaway card: "whole groups first? count each group, then fix double counts".
(No marble can be behind all three colors — it can't be behind its own color — so there is no triple term; don't draw one.)

**traps** (chapter "Common traps"), one card per line, wrong value in red:
- L1 C 29/6 = 7/3 + 3/2 + 1 — "no double-count fix".
- L2 D 463/84 = 9 − 293/84 (= 756/84 − 293/84) — "marbles drawn, not left".
- L3 E 293/42 ≈ 6.98 = 2 × 293/84; mini row R R ●●●●●●● "7 left". L4 `\dfrac29\times\dfrac18=\dfrac1{36}` "both reds first".
- L5 A 15/7: timeline sketch — STOP mark at or before "reds run out". L6 `\dfrac{15}7=\dfrac{45}{21}<\dfrac{49}{21}=\dfrac73` and
  "left when reds run out: 7 × 1/3 = 7/3 on average" so answer ≥ 7/3.

**variant** (chapter "Your turn: a variant"): bag with 2 red, 2 white, 4 blue; question text; no choices. **try2** pause hold 5, `<Countdown seconds={5}>`.

**variant-answer**: same two tables as Solution 2. L1 behind red 6 × 1/3 = 2; behind white 6 × 1/3 = 2. L2 behind blue 4 × 1/5 = 4/5;
total 24/5. L3 red & white: 4 blues × 1/5 = 4/5. L4 red & blue: 2 whites × 1/7, white & blue: 2 reds × 1/7 → 4/7.
L5 `\dfrac{24}5-\dfrac45=4`, `4-\dfrac47=\dfrac{24}7` green + chime at end.

**recap** (chapter "Recap"): L1 "average count = sum of each item's chance" card with the bulb row; L2 "which whole group comes first? then fix
double counts" with the small Venn; L3 SignOff ("Now go try the variant again without me!").

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Think It's **29/6**?" (96 px, "29/6" in red `#ef4343`). Figure: the bag, big (right half), holding
2 red, 3 white, 4 blue marbles, with a short row of 3 drawn marbles leaving it and a large "?" over the bag. No answer, no choices, no captions.
