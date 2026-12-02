# Builder brief: 2026-12-01-friends-enemies-linked

Question `amc_practice_amc10_mock_test_template:c2-148` (AMC 10, level 5). Six people, each of the 15 pairs friends (prob 1/2)
or enemies, independently. P(chains of friends join everyone AND chains of enemies join everyone)? Answer **645/1024 (D)**.
Choices: A 379/2048, B 645/2048, C 27/64, D 645/1024, E 1669/2048. Variant: 4 people -> **3/16**.
Hook pattern: **surprise** (as assigned). 60 lines. `verify.py` asserts every number below (brute force over all 2^15 patterns).
Sign-off: "See you at the next one!" -> `<SignOff text="See you at the next one!" />` on recap L2.

Thumb hook: **"Can Both Split?"** (title: "Party of 6: Friends AND Enemies Linked? | AMC 10 Probability"; no shared word).

## Colour language (use everywhere, never swap)
- Friends = green line, primary `#0cc281`, stroke ~8. Enemies = purple line, secondary `#7b61ff`, stroke ~8.
- When a scene is about only one colour, draw the other colour faint (opacity ~0.15) rather than hiding it.
- Red `#ef4343` only on trap cards. Success `#21c45d` on the answer.

## Core figure: six people on a hexagon (left stage)
Centre (520, 440), radius 250, person k at angle -90 + 60k deg (screen coords, y down):
Ava (520, 190) top, Ben (737, 315), Cal (737, 565), Dot (520, 690) bottom, Eli (303, 565), Fay (303, 315).
Dots r ~ 34, white fill, dark stroke, name label (>= 48 px) outside the hexagon, radially. The three long diagonals
(Ava-Dot, Ben-Eli, Cal-Fay) cross at the centre: there is NO person there; draw dots on top of lines so this is clear.
Right panel x ~ 1050-1880 for maths rows (KaTeX >= 48 px, `\dfrac`). Stage above y ~ 860.

Two fixed patterns (both checked in verify.py):
- **SPLIT** (friends split, enemies linked): green Ava-Ben, Ava-Fay, Ben-Fay (top triangle) + Cal-Dot, Dot-Eli; all other 10 pairs purple.
  Friend groups: {Ava, Ben, Fay} and {Cal, Dot, Eli}.
- **BOTH** (both linked): green = the 5 hexagon sides Ava-Ben-Cal-Dot-Eli-Fay (a path, NOT Fay-Ava); all other 10 pairs purple.

## Scenes
- **intro** (L0-1, <= 8 s, chapter "The question"): SPLIT pattern on screen from frame 0, all 15 lines drawn.
  L0: a small coin icon flips once over a pair and the 15 lines settle into green/purple (a quick stagger, ~1 s total).
  L1 (the surprise): soft halos around the two green groups; then a big right-panel line "Never BOTH split." (no answer, no numbers).
- **question** (L0-6): full question card by ~8 s (prompt text, `\frac12`, "15 pairs"), figure small at left.
  L1 "six people" + L2 "15 pairs", "1/2" Mark-sweep. L3-4 Mark "chain of friends" and "chain of enemies". L5-6 choice row A-E
  revealed with the words (Choices helper, `\dfrac`, all >= 48 px). L0 is the name line, no extra visual.
- **asked** (L0-1): hexagon big again with the BOTH pattern. L0 legend chips: green line = friends, purple line = enemies.
  L1: trace the green path Ava -> Ben -> Cal -> Dot (thick, glowing), then the purple line Ava -> Dot (it is purple in BOTH). Goal pill:
  "Green links everyone AND purple links everyone". Do NOT state whether BOTH is common or rare.
- **try1**: pause card, `<Countdown seconds={5}>` (hold 5), question still visible.
- **idea** (chapter "The big idea: one side always links", L0-6) the aha beat, SPLIT pattern:
  L0: purple lines faint, green full. L1: draw a soft green blob around {Ava, Ben, Fay} and another around {Cal, Dot, Eli}; label "group 1", "group 2".
  L2: highlight Ben and Cal (different groups) with a "?" on their line, then the line turns purple with a small X on "friends?"
  (if it were green, Ben could reach Cal: show a dashed ghost green Ben-Cal that would merge the blobs, then fade it).
  L3: all 9 cross-group lines turn full purple, one quick stagger.
  L4: highlight Ava and Fay (same group); pick Cal outside; draw the purple path Ava-Cal-Fay thick (2 steps). Arrow labels "1", "2".
  L5: right panel: a mini copy with colours swapped (green<->purple) and the text "enemies split => friends link".
  L6: big card "Never both split. At least one side links." (strong motion beat, chime at end of line).
- **count** (chapter "Count the split patterns", L0-5):
  L0: right panel `2^{15} = 32768` (15 pairs x 2 colours). L1: "all equally likely" chip; goal "count: friends split".
  L2: Ava highlighted; her group = everyone reachable on green: in SPLIT that is {Ava, Ben, Fay}, shaded.
  L3: the lines from her group to outsiders (9 lines) pulse purple; label "forced purple: 1 way".
  L4: recipe row on right: `choose her group  x  linked inside  x  any pattern outside` (three coloured boxes).
  L5: an empty table appears: columns "people | patterns | split | linked", rows 1..6.
- **table** (L0-4): fill the table row by row (right panel or centre). Each row shows the split terms as products:
  - L0: row 1: 1 | 1 | 0 | 1. Row 2: 2 | 2 | 1 | 1 (tiny figure: two dots, the green line).
  - L1-2: row 3: 8 patterns; split terms "Ava alone: 2^1 = 2", "Ava + 1: 2 x 1 x 1 = 2"; linked 4.
    On L2 show the 4 linked 3-person pictures: the green triangle + three 2-line paths (tiny triangles of dots).
  - L3: row 4: 64; split `1 x 1 x 8`, `3 x 1 x 2`, `3 x 4 x 1` = 8 + 6 + 12 = 26; linked `64 - 26 = 38`.
  - L4: row 5: 1024; split `1 x 1 x 64`, `4 x 1 x 8`, `6 x 4 x 2`, `4 x 38 x 1` = 64 + 32 + 48 + 152 = 296; linked `1024 - 296 = 728`.
  Colour the "linked" column green; when a linked value is reused later (4, 38, 728), flash it in the table.
- **six** (L0-5): row 6 built one term per line, with the hexagon showing Ava's group size growing (shade Ava + k others, the
  rest faint). Each term = `C(5, k-1) choices x linked(k) x 2^(free pairs outside)`:
  - L0: Ava alone: other 5 people -> 10 free pairs, `2^{10} = 1024`.
  - L1: Ava + 1: `5 x 1 x 2^6 = 5 x 64 = 320` (outside 4 people = 6 pairs).
  - L2: Ava + 2: `10 x 4 x 2^3 = 320` (outside 3 people = 3 pairs).
  - L3: Ava + 3: `10 x 38 x 2 = 760` (outside 2 people = 1 pair).
  - L4: Ava + 4: `5 x 728 x 1 = 3640` (outside 1 person, no pairs).
  - L5: sum row `1024 + 320 + 320 + 760 + 3640 = 6064` (split). Row 6 of the table: 32768 | 6064 split.
    Do NOT show 26704 here (it appears in sol2 L2).
- **sol1** (chapter "Solution 1: cross out the bad patterns", L0-3):
  L0: two bars/boxes "friends split: 6064" (green) and "enemies split: 6064" (purple).
  L1: "no overlap" (they never touch: the big idea), `2 x 6064 = 12128`.
  L2: `32768 - 12128 = 20640` good patterns; then `\dfrac{20640}{32768}`.
  L3: `\dfrac{20640}{32768} = \dfrac{645}{1024}` with a small "/32" note; Answer badge "D: 645/1024", chime at END of the line.
- **sol2** (chapter "Solution 2: add the chances", L0-3):
  L0: `P = P(friends link)`, `P(enemies link) = P`. L1: `P + P = 1 + P(both)` (the "1" because at least one side always links).
  L2: `P = \dfrac{26704}{32768}` (26704 = 32768 - 6064, show it), `2P - 1 = \dfrac{53408}{32768} - 1 = \dfrac{20640}{32768} = \dfrac{645}{1024}`.
  L3: pill "Can never both fail -> both = sum - 1".
- **traps** (chapter "Common traps", L0-5), red trap cards, each with its sum:
  - E 1669/2048: `\dfrac{26704}{32768} = \dfrac{1669}{2048}` = P(friends link). L1: "forgets the enemies".
  - A 379/2048: `\dfrac{6064}{32768} = \dfrac{379}{2048}` = P(friends split).
  - C 27/64: L3 "stopped at 5 people"; L4 `2 x \dfrac{728}{1024} - 1 = \dfrac{432}{1024} = \dfrac{27}{64}`.
  - B 645/2048: `\dfrac{645}{1024} \div 2 = \dfrac{645}{2048}` = "half the answer" (worded as "what you'd get if you halved it").
- **variant** (chapter "Your turn: four people", L0): 4 dots on a square: Ava (380, 260), Ben (660, 260), Cal (660, 560), Dot (380, 560).
  Question card "4 people, same coin flips: chance both colours link everyone?". **try2**: Countdown seconds={5}, hold 5.
- **variant-answer** (chapter "Four people: the answer", L0-4):
  L0: table row 4 recalled: `P = \dfrac{38}{64}`, `2P - 1 = \dfrac{76}{64} - 1`. L1: `= \dfrac{12}{64} = \dfrac{3}{16}`, answer badge, chime at line end.
  L2: "4 people need >= 3 lines to link; 6 pairs -> exactly 3 green, 3 purple".
  L3: left mini: STAR (green Ava-Ben, Ava-Cal, Ava-Dot): purple Ben-Cal, Cal-Dot, Ben-Dot is a triangle and Ava has no purple line (red X).
      right mini: CHAIN (green Ava-Ben, Ben-Cal, Cal-Dot): purple Ava-Cal, Ben-Dot, Ava-Dot = chain Cal-Ava-Dot-Ben (green check).
  L4: `\dfrac{4!}{2} = \dfrac{24}{2} = 12` chains -> `\dfrac{12}{64}` again.
- **recap** (chapter "Recap", L0-2): L0 key idea card "Never both fail -> P(both) = P(A) + P(B) - 1". L1 "Count by one person's group, build up from small" with the
  mini table column 1, 1, 4, 38, 728, 26704. L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Can Both Split?"**. Figure: the hexagon with all 15 lines green/purple (SPLIT pattern),
big on the right, two "?" marks. No answer, no numbers, no choice row.

## Meta
`videos/2026-12-01-friends-enemies-linked/meta.json` has the description with a `CHAPTERS` placeholder line: replace it with tts.py's chapter lines.
