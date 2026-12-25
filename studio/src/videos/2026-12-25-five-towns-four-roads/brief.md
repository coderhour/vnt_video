# Builder brief: 2026-12-25-five-towns-four-roads

Question id: `amc_practice_amc10_counting_template:c5-126` (AMC 10, level 4, no bank figure). Prompt, exact:
"Five towns are to be joined by exactly \(4\) two-way roads, each road joining two of the towns, so that you can drive from any town to any other. In how many ways can the \(4\) roads be chosen?"
Choices: A 60, B 65, C 95, D 120, **E 125 (correct)**. Variant (4 towns, 3 roads): **16**.
Core trick: no road may be wasted, so no loops (labeled trees on 5 vertices). Sort by shape: star 5 + chain 60 + fork 60.
Solution 2: all 210 choices minus the 85 that hold a loop (70 with a triangle, 15 with a four-town loop).
Hook pattern: trap-first (as assigned). APP-FIRST: `"mp4": "pending"`, do NOT render video.mp4. 59 lines. `verify.py` asserts every number.

**Title + thumb pairs considered**
1. "5 Towns, 4 Roads: How Many Road Maps? | AMC 10 Counting" + "Connect them all" (CHOSEN)
2. "65 or 125? Join Five Towns With 4 Roads | AMC 10 Counting" + "Which one?"
3. "The Missing Shape Trap: 5 Towns, 4 Roads | AMC 10 Counting" + "Find it?"
4. "Can You Join 5 Towns With Only 4 Roads? | AMC 10 Counting" + "Every way?"
5. "It Looks Easy: Join 5 Towns With 4 Roads | AMC 10 Counting" + "Count again"

1 beats 2: the whole puzzle fits in the hook, and 2 narrows five choices to two.

## Global rules
- Never show 125, a tick on E, or 5 + 60 + 60 before sol1-total L0. "60 forks" only from sol1-fork L4. Never show 210 before sol2-all L4, 85 before sol2-total L0.
- Never show 16 before variant-sol L3. In `variant` and `try2` draw four towns with no roads.
- intro: show 65 with a red cross, but no 60, no 125 and no fork drawing.
- Towns = white discs with a dark outline and a letter A to E (48 px+). Roads = thick green lines #0cc281. Wasted / loop road = red #ef4343 AND dashed AND tagged "wasted". Colour is never the only cue.
- Roads stay straight. Every worked map below is chosen so no roads cross; only the all-ten picture, the crossing demo and two of the four-town loops (sol2-loops L4) have crossings, and a crossing never gets a dot (it is not a junction).
- Say "map" for one choice of roads; shape names "star", "chain", "fork" are always written under their picture.
- Stage above y = 860. Digits and maths >= 48 px. Chime at the END of the answer lines.

## Shared coordinates (1920x1080, y down)
- Pentagon of towns (disc r 42): A (600,180), B (876,380), C (770,705), D (430,705), E (324,380). Text panel: x 1040 to 1860.
- Shape icons, offsets from the icon's own origin, scale 1 (scale to fit, disc r 28):
  - star: middle (0,0); leaves (-150,-110), (150,-110), (150,110), (-150,110).
  - chain: (0,0), (130,0), (260,0), (390,0), (520,0).
  - fork: leaves (-150,-110) and (-150,110), busy (0,0), link (150,0), far (300,0).
- Four towns A B C D (sol2 loops, variant), square: A (400,250), B (800,250), C (800,650), D (400,650).

## Scenes
**intro** (<= 8 s): pentagon with the five towns from frame 0, no roads. L0 big "65" at the right, red cross at the end of the line. L1 four loose road strips drift in beside the towns, text "One shape is hiding".

**question**: full card with the choice row up by about 8 s, small pentagon beside it. L0 highlight "exactly 4 two-way roads", "joining two of the towns". L1 "drive from any town to any other". L2 "In how many ways".

**asked**: pentagon. L0 name line, nothing new. L1 two small pentagons side by side: roads AB BC CD DE, and AB BC CD AE; label "different towns joined = different way". L2 first half: map AB BC CD DE, a car drives A to B to C, label "A to C, through B"; second half: roads AC and BD alone (they cross inside), label "crossing: no turning here", no dot on the crossing.

**try1**: pause card, `<Countdown seconds={5}>`, question visible.

**sol1-groups** (chapter Solution 1: Sort by Shape): pentagon plus counter "groups: 5" at the right.
L0 each town in its own coloured bubble, counter 5. L1 road AB draws, the two bubbles merge, counter 4, note "1 road: at most 1 fewer group". L2 BC, CD, DE draw in turn, counter 3, 2, 1; row "5 - 4 = 1 group". L3 reset to AB, BC (groups 3), then AC in red dashed: counter stays 3, tag "wasted"; then DE: counter 2, "not all joined", then text "no loops".

**sol1-shapes**: three icon slots at the right, filled one by one; pentagon at the left shows the example. Heading "Busiest town has...".
L0 heading, slots empty. L1 "4 roads": AB AC AD AE, icon star. L2 "3 roads": AB, AD, AE first with C left over and pulsing; then BC draws; note "A-C would give A a 4th road"; icon fork. L3 "2 roads": AB BC CD DE, icon chain. L4 "1 road": AB and CD only, E alone, "only pairs", crossed out; then "3 shapes".

**sol1-star**: star icon large; the middle letter cycles A, B, C, D, E with the counter 1 to 5. Row "stars: 5".

**sol1-chain**: L0 five empty slots in a row (chain icon, large), letters drop in one at a time. L1 choices 5, 4, 3, 2, 1 under the slots, row "5 x 4 x 3 x 2 x 1 = 120 orders". L2 A-B-C-D-E and under it E-D-C-B-A, both morph to the same pentagon map (AB BC CD DE), "same 4 roads". L3 row "120 / 2 = 60 chains".

**sol1-fork**: fork icon large with job tags "busy", "link", "far" (tags appear on their own lines only) and choice counters above them.
L0 icon, no letters. L1 A goes in busy, "5". L2 C goes in far, "4", a dashed grey "not joined" mark between A and C. L3 B goes in link, "3"; then D and E go in the leaves, "the last two: 1 way". L4 row "5 x 4 x 3 = 60 forks". L5 tags change to "busy: 3 roads", "link: 2 roads", "far: joined to the link"; text "each fork counted once, no halving".

**sol1-total**: three icons with 5, 60, 60, row "5 + 60 + 60 = 125", tick on E, chime at END.

**sol2-all** (chapter Solution 2: Throw Out the Loops): L0 text "ALL - bad = good". L1 pentagon: the four roads from A light up, then all ten thin roads; row "5 x 4 / 2 = 10 roads". L2 row "10 x 9 x 8 x 7 = 5040". L3 small row "4 x 3 x 2 x 1 = 24 orders", then "5040 / 24". L4 "= 210 choices"; then the red loop A B C from sol1-groups, "bad = has a loop".

**sol2-loops**: pentagon left, tally panel right.
L0 triangle A B C red, D and E greyed as "left out"; row "10 pairs to leave out = 10 triangles". L1 the seven other roads flash in turn: AD, AE, BD, BE, CD, CE, DE; row "10 x 7 = 70". L2 triangles ABC and ACD (roads AB, BC, AC, CD, AD), counter "5 roads", crossed out, "we only have 4". L3 E greyed out, towns A B C D, "leave one out: 5 ways". L4 three small squares (four-town coordinates, scaled): across from A is C: AB BC CD DA; is B: AC CB BD DA; is D: AB BD DC CA; caption each "across from A: C / B / D"; row "5 x 3 = 15". The last two squares have a crossing: no dot on it.

**sol2-total**: L0 "70 + 15 = 85". L1 "210 - 85 = 125", tick, chime at END. L2 two cards: "few shapes: sort by shape", "bad ones easier: subtract".

**traps** (chapter Common Traps): choice row on top, E ticked. One card per line, using the three icons, missing ones greyed and marked "missing".
L0 A "chains: 60". L1 B "60 + 5 = 65", fork missing. L2 C "5 + 60 + 30 = 95", "60 / 2 = 30" struck with "forks don't read the same backwards". L3 D "60 + 60 = 120", star missing.

**variant** (chapter Your Turn: A Variant): four towns in the square, no roads. Card "Four towns, exactly 3 two-way roads. You can drive from any town to any other. How many ways?" L0 shows 4 and 3, L1 the rest.
**try2**: pause card, `<Countdown seconds={5}>`, variant visible.
**variant-sol**: L0 star (AB AC AD) and chain (AB BC CD), "3 roads" / "2 roads" at the busiest town. L1 "4 stars". L2 "4 x 3 x 2 x 1 = 24", "24 / 2 = 12 chains". L3 "4 + 12 = 16", chime at END. L4 table: "4 towns: 4 x 4 = 16", "5 towns: 5 x 5 x 5 = 125". L5 "6 towns: 6 x 6 x 6 x 6 = 1296", note "always 2 fewer copies than towns", label "Cayley's formula". Pronounce Cayley "KAY-lee": listen, and use `PRONOUNCE` in tts.py if it is off.

**recap** (chapter Recap): L0 star, chain and fork icons with "1. find every shape  2. place the towns". L1 the chain and its reverse, "same map twice?". L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Thumb
Chip "AMC 10 Practice". Hook lines "Connect", "them", "all" with "all" in red. Figure: the five towns (pentagon coordinates scaled to fit, no letters needed), only road AB drawn, and three loose green road strips lying in the middle, not touching any town. No shape finished, no numbers.
