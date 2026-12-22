# Builder brief: 2026-12-22-cube-bug-back-home

Question `amc_practice_amc10_mock_test_template:c2-010` (AMC 10, level 4). Answer **183 (C)**. Variant answer **60**.
Contract: `narration.json` (60 lines) + `verify.py` (runs, asserts). Hook pattern: which is bigger / guess first.
Sign-off: `<SignOff text="You have got this!" />` on recap line 1. No bank figure: draw the cube yourself.
Line numbers below are 0-based within each scene.

## Shared figure: the cube (oblique, screen px, 1920x1080, stage above y 860)
Front face square, back face offset (+170, -120). Corners as 3-bit labels (across, up, in), START = 000:
- 000 (300,700) START, green `#0cc281` ring + small bug icon
- 100 (600,700), 010 (300,400), 001 (470,580)  -> group "1 away" (purple `#7b61ff`)
- 110 (600,400), 101 (770,580), 011 (470,280)  -> group "2 away" (amber/orange)
- 111 (770,280) FAR (grey-blue)
Hidden edges (all touching 001): 000-001, 001-101, 001-011, dashed. 001 sits inside the front square, not on an edge: fine.
Scale/translate as a group if you need room. Don't label corners with letters on screen (narration never uses names).
Before sol1-groups line 2, all corner dots are neutral grey (no group colours).

## Shared figure 2: the layer diagram (same 8 dots, unfolded into 4 columns)
home x=0 (y=0); 1 away x=200: 100 y=-150, 010 y=0, 001 y=+150; 2 away x=400: 110 y=-150, 101 y=0, 011 y=+150; far x=600 (y=0).
Edges: home to all three 1-away; 100-110, 100-101, 010-110, 010-011, 001-101, 001-011; all three 2-away to far.
(12 edges, each corner degree 3: check it.) Column headers "home · 1 away · 2 away · far" at >= 44 px.
Morph the cube dots into this layout (each dot travels, edges follow) on sol1-groups line 3.

## Scenes
**intro** (chapter "The question"; cube on screen from frame 0, bug at START)
- L0: bug icon hops along a few edges (seeded, any route; just motion). A small "6 min" timer chip.
- L1: two big cards side by side: "ends home" vs "ends 2 edges away", with a "?" under each and a "Guess!" pill. NO numbers yet.
  Rule: **546 and 183 never appear as totals before sol1-table/sol1-answer** (except as choice text in the question card).

**question**: full question card (prompt text + five choice chips 24 / 84 / 183 / 243 / 546), cube beside it. Up by ~8 s.
- L2: animate one back-and-forth hop (000 -> 100 -> 000) when "it may go back".
- L4/L5: highlight chips as they are read.

**asked**: key facts highlighted: "6 moves", "back and forth allowed", "end at start". A sample route strip
(e.g. 6 small arrow chips) may illustrate; don't show a route count.

**try1**: pause card `<Countdown seconds={5}>`, question still visible.

**sol1-groups** (chapter "Solution 1: distance groups")
- L0-L1: "3 x 3 x 3 x 3 x 3 x 3 = 3^6 = 729" (Tex). 
- L2: colour the corners by distance on the cube (labels 0 / 1 / 2 / 3 next to dots).
- L3: morph into the layer diagram; counts under columns "1, 3, 3, 1".

**sol1-moves**: on the layer diagram, label edge multiplicities as arrows with numbers (>= 48 px):
- L0: home -> 1 away "x3"; L1: 1 away -> home "x1", 1 away -> 2 away "x2"; L2: 2 away -> 1 away "x2", 2 away -> far "x1";
  L3: far -> 2 away "x3". Highlight ONE representative corner per group to show its 3 edges (e.g. 100: one to home, two to 110/101).
- L4: keep a compact "rules" card for the rest of the chapter:
  home_new = 1away · 1;  1away_new = 3·home + 2·2away;  2away_new = 2·1away + 3·far;  far_new = 1·2away
  (you may show it as a small arrow diagram rather than formulas).

**sol1-table**: table, columns `minute | home | 1 away | 2 away | far`, rows filled one by one (blank cells = 0, show 0 in light grey).
 Rows: 0: 1,0,0,0 · 1: 0,3,0,0 · 2: 3,0,6,0 · 3: 0,21,0,6 · 4: 21,0,60,0 · 5: 0,183,0,60 · 6: 183,0,546,0.
- L0: rows 0 and 1. L1: row 2 (3 home, 6 two away). L2: "3 x 3 = 9" side note. L3: "6 x 2 = 12", "9 + 12 = 21" -> 21 in row 3.
- L4: row 3 far = 6 ("6 x 1"). L5: row 4 home = 21 ("21 x 1"). L6: "21 x 2 + 6 x 3 = 42 + 18 = 60" -> row 4.
- L7: "21 x 3 + 60 x 2 = 63 + 120 = 183" -> row 5 one-away = 183. L8: row 5 far = 60 ("60 x 1").
- Row 6 stays EMPTY in this scene. Keep the table right half (x 900-1860), layer diagram small at left.
- Optional faint row-sum column on the far right (1, 3, 9, 27, 81, 243) only if it fits; it supports the "Check" line.

**sol1-answer**
- L0: arrow from row 5 "183" (1 away) to row 6 home cell. L1: row 6 home = **183** with `Answer` chime at END of the line; choice chip C green.
- L2: row 6 two-away = 546 appears, then "183 + 546 = 729 = 3^6" (Tex).
- L3: back to the hook cards: "ends home 183" vs "ends 2 edges away 546" (546 card highlighted as bigger).
- L4: 546 card splits into three corner cards "182 · 182 · 182" (546 / 3 = 182), home card 183 glows: "183 > 182".

**sol2-switches** (chapter "Solution 2: three switches")
- L0: three toggle switches labelled "across", "up", "in", next to the cube with matching coloured axes at START
  (across = 000->100 horizontal, up = 000->010 vertical, in = 000->001 diagonal).
- L1: show corner = switch setting, e.g. hop to 101 and flip across + in; home = all OFF.
- L2: one flip per minute (animate 2-3 flips with the bug moving along the matching edge).
- L3: "each switch: even number of flips", "flips add to 6".

**sol2-cases**: three case cards in a row, then total.
- L0: "6 + 0 + 0: 3 ways". L1: "4 + 2 + 0: 3 x 2 = 6 choices of switches". L2: "C(6,2) = 6·5/2 = 15", "6 x 15 = 90" (write as `\dfrac{6\cdot5}{2}`).
- L3: "2 + 2 + 2: 15 ways for across" L4: "4·3/2 = 6 ways for up", "15 x 6 = 90". A row of 6 minute slots colouring two per switch helps.
- L5: "3 + 90 + 90 = 183" with a check mark. L6: tip card "Use it when 'home' means every flip cancels out".

**traps** (chapter "Common traps"): red `#ef4343` trap cards, one per line, the sums on the cards:
- L0: card "243 = 3^5  (last move 'forced')". L1: table row 5 shown: 183 at 1 away, **60 at far**; far cell red, "no edge home".
- L2: "243 - 60 = 183".
- L3: card "546 = row 6, 2-away column" (circle that cell, "wrong column").
- L4: card "84 = routes that first come home at minute 6" (no derivation needed; voice says "what you'd get if").
- L5: card "24 = routes that never repeat a corner". Show one such route on the cube (a 6-cycle through START, e.g.
  000-100-110-111-011-001-000, check it is a 6-cycle: yes, each consecutive pair differs in one bit) and a back-and-forth
  route (000-100-000-...) with a green check "also counts".

**variant** (chapter "Your turn: a pyramid bug"): a tetrahedron (triangle pyramid), 4 corners all joined:
 e.g. base (1000,700), (1500,700), (1300,600 back, dashed edges to it) and apex (1250,330). Bug at a base corner (START).
 Card: "4 corners, each joined to the other 3 · 5 minutes · how many routes end at the start?" No answer shown.
**try2**: Countdown 5, variant card visible.
**variant-answer**:
- L0: two groups: home (green), away (3 purple). L1: arrows "home -> away x3", "away -> home x1", "away -> away x2".
- L2: rule card: home_new = away, away_new = 3·home + 2·away.
- L3: table (home, away) rows 0-4: (1,0) (0,3) (3,6) (6,21) (21,60), one pair per spoken pair.
- L4: row 5 home = **60**, chime at line end. (Don't show row 5 away = 183 at all: it would confuse.)

**recap**: L0 key-idea card "Group corners that look alike. Count routes one minute at a time." L1: `<SignOff start={at('recap', 1, 0.1)} text="You have got this!" />`.

## Global rules
- Never show 183 as a result before sol1-answer L1 (choice chip C in the question card is fine; row 5's 183 at "1 away" appears at sol1-table L7, which is before the reveal but is a different cell: OK, it is the step that leads to the answer; don't highlight it as the answer).
- 546 as a total only from sol1-answer L2. 60 (variant answer) only at variant-answer L3/L4 (it is also row 4 of the cube table, fine).
- Every number spoken is on screen at that moment (table cells + side-note arithmetic).
- Captions are 2 lines max; all lines are <= 100 chars.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Home or Away?"** ("Away" in red or purple). Figure: the cube big (same coordinates, scaled ~1.6x), START corner green
with the bug icon, the three 2-away corners amber, a curly dotted trail of a few hops. Optional small "6 moves" tag.
No numbers 183/546, no choices, no captions. Title is "Bug on a Cube: 6 Moves, Back at the Start? | AMC 10 Counting": the thumb shares no key word.
Title runner-up: "6 Minutes on a Cube: How Many Routes Home? | AMC 10 Counting" (lost: "Home" would clash with the thumb hook, and the chosen title names the bug).
