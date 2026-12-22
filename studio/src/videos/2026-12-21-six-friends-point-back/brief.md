# Build brief: 2026-12-21-six-friends-point-back

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c4-064` (difficulty 5, counting/probability).
Answer **1472/3125** (choice B, index 1, about 47%). Variant (5 friends, each points at one of the other 4) answer **111/256**.
App-first: `meta.json` has `"mp4": "pending"` (no full render). `narration.json` (60 lines) and `verify.py` are the
contract: don't change maths or meaning (reword only for TTS, list every reworded line). `caption_digits` is on and
fraction lines have `captions` overrides; on stage show fractions as stacked KaTeX `\dfrac` (>= 48 px digits).
Line numbers below are 1-based within each scene. Coordinates are px on 1920x1080 (y down). Stage above y ~ 860.
`meta.json` description has a `CHAPTERS` placeholder line: replace it with the chapter lines from `tts.py`.

Bank prompt (verbatim on the question card): "Six friends stand in a circle. Each one points at one of the other five,
chosen at random, all choices independent. What is the probability that no two friends point at each other?"
Choices in order: A 2/5, B 1472/3125, C 59/125, D 3/5, E 24/25.

Hook pattern: **real-world setup** (as assigned): a party game, "On go, everyone points at someone else."
Sign-off: "Happy solving!" (`<SignOff text="Happy solving!" />` on recap L3).

Title: "6 Friends Point: Nobody Points Back? | AMC 10 Probability" (57 chars).
Thumb hook: **"Think It's 2/5?"** ("2/5" in red `#ef4343`; trap A = subtract-and-stop).
Pairs considered:
1. "6 Friends Point: Nobody Points Back? | AMC 10 Probability" / "Think It's 2/5?"  <- chosen
2. "Nobody Points Back? 6 Friends Game | AMC 10 Probability" / "Add Back Twice?"
3. "6 Friends Point at Random: Any Match? | AMC 10 Probability" / "Two-Way Arrows?"
4. "Six Friends Point: No Two Face Off? | AMC 10 Probability" / "Think It's 2/5?"
5. "6 Friends, 0 Mutual Points | AMC 10 Inclusion-Exclusion" / "Who Points Back?"
Why #1: the number and the picture lead and the hook reads alone in ~36 chars; the trap thumb adds a second promise and
shares no word with the title. #4's "face off" is vaguer than "points back". Query test: "AMC 10 probability point at each
other", "inclusion exclusion probability problem", "probability no two people point at each other": key words are in
the title and description lines 1 and 3.

## Global rules
- The figure is on screen from frame 0. Full question card AND the 5-chip choice row on screen by ~8 s (bring both in on
  question L1 "Hi, I'm Vantee."; L2-L3 only highlight phrases as read).
- Never show 1472/3125 as a fraction, 47% / 0.471, or a check on chip B before **sol1-end L4**. 1472 alone first appears
  on sol1-end L3 (as a numerator total, not as the answer). Chime at the END of sol1-end L4.
- Never show 7360, 8265, 7170, 1080 before the sol2 line that says it.
- Trap values (2/5, 59/125, 3/5 marked wrong, 24/25) appear in the traps scene only, each on its line. 15/25 = 3/5 does
  appear in sol1 (as the first estimate, with a "?"), but never labelled "D" there.
- Variant/try2 cards show only the variant question (no choices, no 111/256). 111/256 first appears on variant-answer L4.
- Shown == said: the numbers listed per line are the only new numbers on that line.
- Colors: mutual pair / bad = red `#ef4343` two-way arrow; one-way arrows = grey `#333` at 70% (or the pointer's color);
  correct = green `#21c45d`; primary `#0cc281`, secondary `#7b61ff`. Friend colors avoid red/green.

## The figure (reused all video)
Six friends = circles r = 46 with the name inside (Nunito 800, 30 px, white on color), on a circle:
center (560, 440), R = 250, Ann at top, clockwise every 60 deg:
Ann (560, 190), Bo (777, 315), Cal (777, 565), Dee (560, 690), Eve (343, 565), Fay (343, 315).
Colors: Ann #7b61ff, Bo #3b82f6, Cal #f59e0b, Dee #0ea5e9, Eve #ec4899, Fay #8b5cf6.
An arrow "X points at Y" = a straight arrow from X's rim to Y's rim (shortened by 52 px each end), arrowhead at Y.
Arrows across the circle (e.g. Ann->Dee) pass through the center; that's fine, there are never more than 6.
A mutual pair = ONE thick red line with heads at both ends (replace the two one-way arrows), stroke 8.
Right panel for maths: x 1000-1880.

Demo outcomes (checked in verify.py):
- demo0 (no mutual pair): Ann->Dee, Bo->Ann, Cal->Fay, Dee->Bo, Eve->Cal, Fay->Ann.
- demo1 = demo0 but Cal->Eve: exactly one mutual pair, Cal<->Eve.

## Scenes

**intro** (chapter "The question"): frame 0 shows the six friends + demo0 arrows (drawn in quickly one by one during L1,
starting by frame ~10, figure itself is there at frame 0). L1: arrows pop in on "everyone points". L2: Cal's arrow swings
from Fay to Eve (discrete step: fade old, draw new, no sweep through other friends), then Cal->Eve + Eve->Cal merge into
a red two-way arrow with a small "?" badge on "point at each other". No numbers.

**question** (hold 0.8): figure shrinks/moves left (keep it, scale 0.8); question card right (x 1000-1880) with the bank
prompt verbatim and the choice chips row A-E below it (dfrac, >= 48 px), both in on L1. L2: highlight "one of the other
five", "at random". L3: highlight "independent" and "no two friends point at each other".

**asked** (hold 0.5): L1: the red Cal<->Eve two-way arrow pulses; label "mutual pair" next to it. L2: from Ann, five faint
dashed arrows to the other five with "1/5" each (Ann's 5 equal choices); goal pill "Goal: 0 mutual pairs" (green outline).

**try1** (pause, hold 5): PauseCard + `<Countdown seconds={5}>`, the question + chips still visible.

**sol1-flip** (chapter "Solution 1: Subtract, then add back"): L1: "P(0 pairs)" crossed by a curved flip arrow.
L2: row `P(no pair) = 1 - P(at least one pair)`.

**sol1-one** (hold 0.5): figure with only Ann and Bo highlighted (others dimmed). L1: bracket "Ann & Bo". L2: arrow Ann->Bo
with "1/5", then Bo->Ann with "1/5". L3: they merge into the red two-way arrow; row `1/5 x 1/5 = 1/25`.
L4: count the pairs: Ann sends 5 faint lines to the others (5), the counter shows "6 x 5 / 2 = 15" (the "/2" pulses with
a tiny note "each pair counted twice"). Optional: all 15 chords drawn faintly once (complete graph K6, thin grey).
L5: row `15 x 1/25 = 15/25` then a "?" in red next to it (it is only a first guess). Do NOT simplify to 3/5 here.

**sol1-overcount** (L1): show a mini outcome with TWO red mutual pairs (Ann<->Bo and Cal<->Dee, others: Eve->Ann,
Fay->Cal); two tally marks "counted for Ann & Bo" + "counted for Cal & Dee" -> "counted twice!" in red.
Then "?" over which pairs can team up.

**sol1-share** (hold 0.5): L1: Ann with two arrows, to Bo AND to Cal, both with red heads, Bo->Ann and Cal->Ann too.
L2: one of Ann's arrows gets a red X ("one finger!"); text "share a friend -> never together" = probability 0.

**sol1-two** (hold 0.5): L1: Ann<->Bo and Cal<->Dee both red (Eve, Fay grey, arrows free); "4 arrows" counter ticks 1..4
as the arrow heads land. L2: row `1/25 x 1/25 = 1/625`. L3: Eve and Fay pulled out of the circle into a "left out" box,
label "choose 2 left out: 15" (from the 15 pairs counted before). L4: the other four (Ann, Bo, Cal, Dee) shown as three
small pairings side by side: {Ann-Bo, Cal-Dee}, {Ann-Cal, Bo-Dee}, {Ann-Dee, Bo-Cal}; row `15 x 3 = 45`.

**sol1-three** (hold 0.5): L1: a full pairing, three red two-way arrows (Ann<->Bo, Cal<->Dee, Eve<->Fay);
row `(1/25)^3 = 1/15,625`. L2: tree: Ann's partner (5 branches, highlight one) -> next unpaired friend's partner
(3 branches) -> last two (1); row `5 x 3 x 1 = 15`.

**sol1-ie** (hold 0.5): a table on the right panel, three rows, built in turn on L1:
| sets | how many | each | total |
| 1 pair | 15 | 1/25 | 15/25 |
| 2 pairs | 45 | 1/625 | 45/625 |
| 3 pairs | 15 | 1/15625 | 15/15625 |
with signs "-", "+", "-" in a left column (red, green, red) on L1. Then the formula row:
`P = 1 - 15/25 + 45/625 - 15/15625`.
L2: a three-pair outcome token gets tally marks: "-3" (singles) then "+3" (doubles) = "0" -> "so subtract once more".
(Kid check: 3 single pairs inside it, 3 ways to pick 2 of its 3 pairs.)
L3: the totals simplify in place: 15/25 -> 3/5, 45/625 -> 9/125, 15/15625 -> 3/3125.

**sol1-end** (hold 1.2): L1: row `1 - 3/5 + 9/125 - 3/3125` rewritten as `(3125 - 1875 + 225 - 3) / 3125`.
L2: "3125 - 1875 = 1250" (underline the first two terms). L3: "1250 + 225 - 3 = 1472".
L4: answer badge `1472/3125` + chip B gets a green check; chime at line END. L5: "approx 0.471 (about 47%)" and a small
bar at 47% next to a 50% tick ("a bit less than 1/2").

**sol2** (chapter "Solution 2: Count exact pairs", hold 1.2): four bins (bars or boxes) labelled "exactly 0 / 1 / 2 / 3
mutual pairs", values empty at first.
L1: the bins appear. L2: total "5^6 = 15,625" above the bins. L3: bin 3 fills "15" (a mini full-pairing icon).
L4: bin 2: "45 ways" x "25 combos" for the 2 friends left over. L5: "25 - 1 = 24" (show the 1 bad combo: the leftover
two as a red two-way arrow, crossed out), then "45 x 24 = 1080" into bin 2.
L6: bin 1: "15 ways" x "625 combos" (others 4: 5 choices each, 5^4 = 625; they may point at the pair too).
L7: "6 x 24" (one pair among the four) and "3" (two pairs among the four). L8: "625 - 144 - 3 = 478".
L9: "15 x 478 = 7170" into bin 1. L10: "bad: 7170 + 1080 + 15 = 8265". L11: bin 0 fills "15,625 - 8265 = 7360" in
green; then "7360/15625 = 1472/3125" (÷5 top and bottom shown). L12: pill "use it to double-check".

**traps** (chapter "Common traps", hold 0.8): the five chips in a row; each trap card under its chip, red border,
the working shown as the line plays:
- L1-L2 (D): `15 x 1/25 = 15/25 = 3/5`, note "P(at least one), overcounted". L2: a tally "counted twice" icon.
- L3 (A): `1 - 3/5 = 2/5`, note "forgot to add back".
- L4 (C): `1 - 3/5 + 9/125 = 59/125`, note "forgot the triples". L5: `59/125 - 1472/3125 = 3/3125` (B is already
  revealed so 1472/3125 may appear here).
- L6 (E): `1 - 1/25 = 24/25`, note "only ONE pair"; then "we need all 15 pairs" under it (no "x15" on the equation row).
Chip B stays green-checked throughout.

**variant** (chapter "Your turn"): five friends (Ann, Bo, Cal, Dee, Eve) on a pentagon: center (560, 440), R = 230,
Ann top, every 72 deg clockwise. Variant card right: "Five friends stand in a circle. Each points at one of the other four,
chosen at random, all choices independent. What is the probability that no two point at each other?" L1-L2 highlight.

**try2** (pause, hold 5): PauseCard + `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (hold 1.2): L1: `1/4 x 1/4 = 1/16`, "5 x 4 / 2 = 10 pairs". L2: Eve pulled out ("left out: 5 ways"),
three pairings of the other four ("3"), row `5 x 3 = 15`. L3: "3 pairs need 6 friends -> no triples" (an empty third
slot crossed out). L4: `1 - 10/16 + 15/256 = 111/256` (show `256 - 160 + 15 = 111` as the working), answer badge green,
chime at line END.

**recap** (chapter "Recap", hold 2): L1: card "Zero bad pairs? Flip it: count the bad pairs that can happen together."
L2: the sign ladder "- singles  + doubles  - triples" with a greyed "clash = 0" chip. L3: `<SignOff start={at(scene, 2, 0.1)}
text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 2/5?" at 96 px, "2/5" in red `#ef4343` (no other words). Figure: the six friends
big on the right half (R ~ 210, circles r ~ 52), demo1 arrows: five one-way arrows plus ONE thick red two-way arrow
Cal<->Eve, and a big "?" near it. No answer, no choices, no captions.
