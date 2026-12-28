# Build brief: 2026-12-28-cube-walk-six-moves-home

Question `amc_practice_amc10_counting_template:c5-073` (AMC 10, level 4). Answer **D = 183** (index 3). Variant answer **40**.
Parent: `2026-12-22-cube-bug-back-home` (built; reuse its cube, layer diagram, table, switches and case cards).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge **"AMC 10-style · Level 4"**, both pauses `Countdown seconds={5}` with the question card visible, chime at the END of
each reveal line. The bank has no figure.

Prompt (verbatim): "A bug starts at a corner of a cube and walks along the edges. Each move takes it along one edge to a neighboring corner.
How many different walks of exactly \(6\) moves end at the corner where the bug started?"
Choices: A \(93\), B \(138\), C \(180\), D \(183\), E \(729\).

## What differs from the parent
- Time is counted in **moves**, never minutes; paths are **walks**, never routes. Table header `move`, timer chip `6 moves`.
- Choices and the answer letter (**D**, parent C). Traps are all new (93, 138, 180, 729). None of the parent's traps
  (243, 84, 24, 546 as a choice) or their cards may appear.
- Hook: "more than half?" (parent: home vs two edges away). Payoff: about one in four.
- Variant: four lamps, four moves (parent: pyramid bug). Recap: even flips (parent: grouping corners).
- sol1-answer has 4 lines, not 5, and L2-L3 are new. traps has 5 lines, not 6.

## Figure: the cube (oblique, screen px)
Corners (across, up, in), START = 000. Front face square, back face offset (+170, -120):
000 (300,700) START, green ring + bug · 100 (600,700) · 010 (300,400) · 001 (470,580) · 110 (600,400) · 101 (770,580) · 011 (470,280) · 111 (770,280) far.
Hidden (dashed): 000-001, 001-101, 001-011. Join corners that differ in exactly one bit: 12 edges, 3 at each corner.
Groups: 1 away = 100, 010, 001 (purple); 2 away = 110, 101, 011 (amber); far = 111 (grey-blue). Dots stay neutral until sol1-groups L2.
Say on screen "edges away", never a straight-line distance.

## Figure: layer diagram (same dots, 4 columns)
home (0,0); 1 away x=200: 100 y=-150, 010 y=0, 001 y=150; 2 away x=400: 110 y=-150, 101 y=0, 011 y=150; far (600,0).
Edges: home to all of 1 away; 100-110, 100-101, 010-110, 010-011, 001-101, 001-011; all of 2 away to far.

## Not on screen too early
- 183, 546, 182: not as results before the lines below (183 inside the choice list is fine). Row 5's 183 (sol1-table L7) is the "1 away" cell: no green, no tick.
- Table row 6 stays empty through sol1-table. D green only at sol1-answer L1.
- Case totals: 3, 90, 90 one per line; 183 in sol2 only at sol2-cases L5.
- The switch idea (three axes, even flips): not before sol2-switches. Trap sums: not before traps.
- Variant: 6 and 36 not before their lines, 40 only at variant-answer L4.

## Scenes
- **intro**: L0 cube from frame 0, bug hops along edges, chip `6 moves`. L1 a bar with a mark at one half, "ends home?" and a `?`. No fill level, no count.
- **question**: L0 name line, full card up. L1 cube beside it, START marked. L2 one hop to a neighbor. L3 mark "exactly 6 moves" and "end at the corner where the bug started". L4-L5 chips light as read.
- **asked**: six move slots; a hop out and straight back gets a green check; the last slot points to home. No count.
- **try1**: Countdown 5.
- **sol1-groups**: L0 `3 x 3 x 3 x 3 x 3 x 3 = 3^6`. L1 `= 729`. L2 corners coloured by edges from home (0, 1, 2, 3). L3 morph to the layer diagram, column counts 1, 3, 3, 1.
- **sol1-moves**: one sample corner per group with its 3 edges lit. L0 home -> 1 away x3. L1 1 away -> home x1, -> 2 away x2. L2 2 away -> 1 away x2, -> far x1. L3 far -> 2 away x3. L4 all arrows stay as a small rules card.
- **sol1-table**: columns `move | home | 1 away | 2 away | far`; first row labelled `start`.
  L0 rows start (1,0,0,0) and 1 (0,3,0,0). L1 row 2 (3,0,6,0). L2 `3 x 3 = 9`. L3 `6 x 2 = 12`, `9 + 12 = 21` -> row 3. L4 `6 x 1 = 6` -> row 3 far.
  L5 `21 x 1 = 21` -> row 4 home. L6 `21 x 2 + 6 x 3 = 42 + 18 = 60` -> row 4. L7 `21 x 3 + 60 x 2 = 63 + 120 = 183` -> row 5. L8 `60 x 1 = 60` -> row 5 far.
- **sol1-answer**: L0 arrow from row 5's 183 to row 6 home, "x1". L1 row 6 home 183, chip D green, chime.
  L2 the hook bar returns: 183 of 729 filled (0.251 of its length), marks at one half and one quarter, `183/729 ≈ 1/4`.
  L3 row 6 two-away 546, `183 + 546 = 729`; the three amber corners each get 182, `3 x 182 = 546`.
- **sol2-switches**: L0 toggles across / up / in, matched to edge directions 000->100, 000->010, 000->001. L1 corner 101 = across on, in on; home = all off. L2 one flip per move while the bug moves. L3 "each switch: even", "flips add up to 6".
- **sol2-cases**: L0 card `6 + 0 + 0: 3 ways`. L1 card `4 + 2 + 0: 3 x 2 = 6 choices of switches`. L2 six move slots, two taken by the flips of the switch used twice, `\dfrac{6\cdot5}{2} = 15`, `6 x 15 = 90`.
  L3 card `2 + 2 + 2`, two slots for across, 15. L4 two of the other four for up, `\dfrac{4\cdot3}{2} = 6`, the last two go to in ("1 way"), `15 x 6 = 90`. L5 `3 + 90 + 90 = 183`. L6 tip card "every flip must cancel out".
- **traps** (red cards, the case cards small beside them): L0 card E `729 = 3^6: all walks`. L1 card C `90 + 90 = 180`, the `3` card flashes "+ 3". L2 card A `3 + 90 = 93`, the 4 + 2 + 0 card greyed out.
  L3 card B `3 + 3 x 15 + 90 = 3 + 45 + 90 = 138`. L4 two move strips side by side: across 4 + up 2, and up 4 + across 2, "different"; `3 x 2 = 6`.
- **variant**: L0 four lamps at x = 480, 800, 1120, 1440, y = 420, all off, a switch under each at y = 600. L1 four move slots, "all off at the end", "?". No example that starts counting the cases.
- **try2**: Countdown 5, variant card visible.
- **variant-answer**: L0 "each lamp: even", "flips add up to 4". L1 `4 + 0 + 0 + 0: 4 ways`. L2 `2 + 2 + 0 + 0`, lamp pairs, `\dfrac{4\cdot3}{2} = 6 pairs`. L3 four slots, two taken by one lamp and the rest by the other, `6 ways`, `6 x 6 = 36`. L4 `4 + 36 = 40`, chime.
  Note card on L2: "both flip twice, so swapping them gives the same pair" (in the cube's 4 + 2 case the jobs differ, so there it is 6, not 3).
- **recap**: L0 card "Back home = every switch flipped an even number of times", cube and toggles. L1 `<SignOff start={at('recap', 1, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 93: case two (4 + 2) left out, `3 + 90` · B 138: 3 choices of switches in case two instead of 6 · C 180: the 3 one-switch walks forgotten · E 729: every walk, wherever it ends.

## Thumb
Chip "AMC 10 Practice", hook **"Round Trip?"** ("Trip?" red). Figure: the cube big, START green with the bug, a dotted trail along three edges
000-100-110-111. No numbers, no switches, no coloured groups. Shares no key word with the title.

## As built
Reveals keyed to words.json (`wf`). Differences from the plan: the lamps sit at x = 400/700/1000/1300, y 500 (switches y 640); sol2-cases and variant-answer have no six-slot strip for the case counts
(only the 4-slot strip in variant-answer L3 and the two 6-slot strips in traps L4); the traps show no small case cards beside them; the question has one hop (000 to 100); sol1-answer L2/L3 sit in the left panel beside the table.
Review: the card and choices fade in at frame 232, inside the intro; the asked walk is across, back, up, across, down, back; try2 uses a narrower card and lower lamps beside the countdown.
