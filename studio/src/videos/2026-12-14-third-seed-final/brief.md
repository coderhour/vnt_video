# Build brief: 2026-12-14-third-seed-final

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-355` (difficulty 5, concept probability).
Answer **2/7, choice B (index 1)**: player 3 reaches the final ⇔ wins her group ⇔ players 1 and 2 are both in the other
group: 4/7 × 3/6 = 12/42 = 2/7 (check: teammate trios, C(5,3)/C(7,3) = 10/35). Variant (same tournament, player ranked 4)
answer **4/35** (4/7 × 3/6 × 2/5 = 24/210; trios 4/35).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on and every fraction/product line has a caption override in `narration.json`
`captions` (they use `/` and `×`). Keep them. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-17-knockout-ann-bo`** (same bank, same 8-player / two-groups-of-4 knockout, but fair coin-flip games
and "Ann meets Bo"). Keep the visuals DIFFERENT: that video used two side-by-side group panels with seats in a row, a
bracket tree inside each group and grey faceless tokens. Here: **numbered rank badges, two stacked horizontal group rows,
no bracket trees, a probability tree for Solution 1 and a trio counter for Solution 2** (below). Space the two videos apart
when publishing.

Bank prompt (verbatim on the question card): "Eight players are ranked from \(1\) (best) to \(8\), and the better player
always wins. The players are split at random into two groups of \(4\). Each group plays a knockout to find a winner, and
the two winners play the final. What is the probability that the player ranked \(3\) plays in the final?"
Choices (letters fixed, KaTeX `\dfrac` chips ≥ 56 px): A 1/7, B 2/7, C 3/7, D 1/2, E 4/7.
The bank has **no figure**: nothing is drawn to scale, so there is no off-scale ruler concern. Don't draw any bar or area
whose size suggests a probability before the pause.

Hook pattern (assigned): **direct challenge** — "Jessa ranks third of eight. Bet you can't find her chance to reach the
final!" (1 line, 14 words). Jessa = the player ranked 3 (the bank names no one). It makes no size claim, rules out no
choice and names no method.

## Global rules
- Full question card AND the answer-choice row on screen by ~8 s: the card appears at question L1 ("Hi, I'm Vantee."),
  the choice chips by question L5 at the latest (put the row up with the card at L1 if L1–L4 run past ~8 s; chips then
  just pulse in turn as L5 reads them).
- Never show 2/7, a ✓ on chip B, "12/42" or "2 of 7" before sol1-place L8 (except the plain choice chip). "12" first at
  sol1-place L6, "42" at L7.
- Pre-pause scenes (intro, question, asked, try1) must NOT show "1 and 2 must be in the other group", red threat badges,
  any 4/7 or 3/6 or seat counts. The asked scene only says reaching the final = winning her group.
- Never show the variant's answer 4/35 before variant-answer L5 ("24" first at L3, "210" at L4). The variant and try2
  cards show only the variant question (no choices; there are none).
- Shown == said: each line's new numbers are listed below; nothing else new appears.
- Math ≥ 48 px (badge numbers too), KaTeX rows ≥ 56 px, `\dfrac` (never `\tfrac`), longest row ends before x ≈ 1880.
  Never write chained false equations: `4×3 = 12` and `7×6 = 42` are separate rows; `12/42 = 2/7` its own row.
- Answer reveals (sol1-place L8, variant-answer L5): chime at the END of the line. One strong motion beat each.
- Trap cards use error red `#ef4343`; correct answer badge success green `#21c45d`.
- TTS watch: "Jessa" may be heard as "Jesse"/"Jessica": if `--check` flags it, keep the name and reword around it, list it.
  "player TWO's" uses caps for emphasis. "Fifty-fifty" captions as "50-50".

## Visual vocabulary (one meaning each, whole video)
- **Rank badges**: 8 round badges r = 46 px, rank number in white bold ≥ 48 px. Jessa = #3: primary green `#0cc281` fill
  with a small "Jessa" label (≥ 40 px) under it. Others: slate `#6c757d` fill. From sol1-who L1 on, #1 and #2 turn
  error-red `#ef4343` ("threats"); #4–#8 turn light grey `#ced4da` with dark numbers ("she beats them").
- **Groups**: two horizontal rows stacked: "Jessa's group" (top, y ≈ 300) and "Other group" (bottom, y ≈ 560), each a
  rounded strip x ≈ 160–1000, height 160, with 4 dashed seat circles at x = 280, 480, 680, 880. Labels ≥ 44 px left of /
  above the strip. Purple `#7b61ff` outline on "Other group", green on Jessa's.
- **Probability tree** (Solution 1, right side x ≈ 1080–1860): root dot → branch "1 away" labelled `\dfrac{4}{7}` →
  branch "2 away" labelled `\dfrac{3}{6}` → leaf "Jessa wins her group". Grey dead branches ("1 joins her", "2 joins
  her") drawn thin with ✗ only when mentioned (they're mentioned implicitly: draw them faint on L5 / L7 with no fraction
  labels, so no 3/7 appears before the traps).
- **Trio counter** (Solution 2): 7 badges in a row (1, 2, 4, 5, 6, 7, 8) at y ≈ 260; a "teammates" bracket of 3 slots
  under Jessa's badge; counts as KaTeX rows on the right.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 8 rank badges in a gentle arc across centre stage (x ≈ 360–1560, y ≈ 420), #3 green with "Jessa", a gold
"FINAL" trophy outline at top centre (x = 960, y ≈ 170) with a "?" in it. Badges fade in at once (no 5 s build). A
"Bet you can't…" challenge pill (purple) pops on "Bet you can't". Numbers on screen: 1–8 (ranks).

### question, 5 lines
Badges shrink to a strip at top (y ≈ 110, scale 0.6). Full prompt card (centre, ≥ 44 px text, KaTeX numbers) at L1.
- L2: highlight "ranked from 1 (best) to 8" and "the better player always wins".
- L3: highlight "split at random into two groups of 4" and "knockout"; the two empty group strips may ghost in behind.
- L4: highlight "the player ranked 3 plays in the final"; Jessa's badge in the strip pulses.
- L5: choice chips (A–E) under the card; each pulses as read: 1/7, 2/7, 3/7, 1/2, 4/7.

### asked, 2 lines
Card shrinks left; right panel "What we know".
- L1: row "Jessa = player 3". Row "Knockout: one loss and you're out" with a tiny ✗. Numbers: 3.
- L2: row "Reach the final ⇔ win her group" (arrow, no math beyond that). Goal row "Goal: P(Jessa wins her group)".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-who (chapter "Solution 1: place the top two"), 3 lines
Group strips appear empty; 8 badges in a "waiting" row at y ≈ 780 (above captions; r = 40).
- L1: #1 and #2 turn red with a small "beats Jessa" tag. Numbers: 1, 2.
- L2: #4–#8 turn light grey; a bracket under them "Jessa beats them". Then a red "unless 1 or 2 is in her group" note
  next to Jessa's strip. Numbers: 4, 8, 1, 2.
- L3: two red dashed arrows from #1 and #2 pointing at the "Other group" strip, labelled "both must go here". "OTHER" is
  emphasized: pulse the Other group outline.

### sol1-place, 8 lines (figure left at scale ≈ 0.75, tree right)
- L1: Jessa's badge drops into seat 1 of her strip (discrete step). Remaining seats glow: 3 green-outlined in her strip,
  4 purple-outlined in the other. Labels "3 seats" / "4 seats", "7 left". Numbers: 7, 3, 4.
- L2: #1 hovers; the 7 open seats flash once each in turn (equal chance), the 4 in the other group stay lit. Tree branch
  1 drawn with `\dfrac{4}{7}`. Then #1 drops into an other-group seat (discrete). Numbers: 7, 4, 4/7.
- L3: "6 left" label; the 3 open other-group seats lit purple, the 2 open seats in her strip dim. Numbers: 6, 3.
- L4: tree branch 2 with `\dfrac{3}{6}`, then `= \dfrac{1}{2}` beside it. #2 drops into an other-group seat. Numbers:
  3/6, 1/2.
- L5: text "both must happen → multiply"; a small "of what's left" bracket over branch 2. Faint ✗ dead branches (no labels).
- L6: equation row `\dfrac{4}{7} \times \dfrac{3}{6}`, then row "top: 4 × 3 = 12". Numbers: 4/7, 3/6, 4, 3, 12.
- L7: row "bottom: 7 × 6 = 42", row `\dfrac{12}{42}` with "÷ 6" on top and bottom. Numbers: 7, 6, 42, 6.
- L8 (reveal): `= \dfrac{2}{7}` in success green with the strong motion beat; chip B gets ✓; the tree leaf "Jessa wins
  her group" lights up. Chime at line end. Numbers: 2/7, B.

### sol2 (chapter "Solution 2: count her teammates"), 8 lines
Clear the groups. Jessa's badge left (x ≈ 200, y ≈ 420) with 3 empty "teammate" slots beside it; the 7 other badges in
a row at the top (y ≈ 200). Equation rows on the right (x ≈ 1100–1860).
- L1: the 3 teammate slots pulse "?". Numbers: 3.
- L2: bracket over the 7 badges "the other 7"; text "every trio equally likely". Numbers: 7, 3.
- L3: three badges fill the slots one at a time (discrete steps, e.g. 5, 1, 8) with "7", "6", "5" choice counts over each
  slot; row `7 × 6 × 5 = 210` with a small "(order matters)" tag. Numbers: 7, 6, 5, 210.
- L4: the same trio shown in 2–3 shuffled orders (stacked, small), row `3 × 2 × 1 = 6`, row `210 ÷ 6 = 35`.
  Numbers: 3, 2, 1, 6, 35.
- L5: #1 and #2 red with ✗ over them ("not allowed"); bracket over #4–#8. Numbers: 1, 2, 4, 8.
- L6: rows `5 × 4 × 3 = 60`, `60 ÷ 6 = 10`. Numbers: 5, 4, 3, 60, 6, 10.
- L7: row `\dfrac{10}{35} = \dfrac{2}{7}` (÷ 5 marks), green; ✓ "again!". Numbers: 10, 35, 5, 2/7.
- L8: tip card "Steps tangled? Count whole groups." No new numbers.

### traps (chapter "Common traps"), 8 lines
Four trap cards, one at a time (red outline), each with the choice chip on the left and the working on the right. Keep the
correct 2/7 chip small in a corner for contrast.
- L1–L2, Choice E 4/7: card shows only branch 1 of the tree (4/7) with a "player 2?" red ✗ where branch 2 should be.
  L2: Player 2's badge with "reaches the final: 4/7" and a "only #1 can stop them" note (draw #1 alone as the threat).
  Numbers: 4/7, 1, 2.
- L3–L4, Choice C 3/7: Jessa's strip with #1 dropping into one of her 3 open seats; `\dfrac{3}{7}` and a red "BAD case"
  stamp on L4. Numbers: 3/7, 1, 3, 7.
- L5–L6, Choice A 1/7: #1 and #2 both into Jessa's strip; row `\dfrac{3}{7} \times \dfrac{2}{6} = \dfrac{1}{7}` on L6,
  caption "both top players join her". Numbers: 3/7, 2/6, 1/7.
- L7–L8, Choice D 1/2: a coin icon "away / not away" 50-50 (L7), then struck through; L8 shows two unequal bars labelled
  "both away" (short) and "not both away" (long), WITHOUT numbers on them (the voice says no numbers there). Numbers L7: 1/2, 50-50.

### variant (chapter "Your turn: player four"), 2 lines
Rank badges row again, #3 back to slate, **#4 now highlighted purple** with a "?" and the trophy. Card: "Same tournament.
What is the probability that the player ranked 4 plays in the final?" Numbers: 8 (L1), 4 (L2). No choices.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the variant card visible.

### variant-answer (chapter "Player four: the answer"), 6 lines
Reuse the stacked group strips + tree (tree now 3 branches).
- L1: #1, #2, #3 turn red; arrows to "Other group". Numbers: 4, 1, 2, 3.
- L2: #4 seated; branches `\dfrac{4}{7}`, `\dfrac{3}{6}`, `\dfrac{2}{5}` appear one per phrase, each badge dropping into
  an other-group seat. Numbers: 4/7, 3/6, 2/5, 5.
- L3: row "top: 4 × 3 × 2 = 24". Numbers: 4, 3, 2, 24.
- L4: row "bottom: 7 × 6 × 5 = 210", row `\dfrac{24}{210}` with "÷ 6". Numbers: 7, 6, 5, 210, 6.
- L5 (reveal): `= \dfrac{4}{35}` green, strong beat, chime at line end. Numbers: 4/35.
- L6: mini trio check: badges #5–#8 bracketed, row "4 good trios of 35", `\dfrac{4}{35}` ✓. Numbers: 3, 5, 8, 4, 35.

### recap (chapter "Recap"), 3 lines
- L1: key-idea card: "Find every placement that must happen. Multiply their chances." with the 2-branch tree icon.
- L2: second row "Each new chance counts only the seats still left." (shows `\dfrac{4}{7}` → `\dfrac{3}{6}` small).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Cheering for you!" />`. Spoken line: "Check who could knock you out
  before your next big game. Cheering for you!"

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Can #3 Sneak In?"** (no word shared with the title). Figure: the 8 rank badges
big, split into two stacked rows of 4 (a random-looking split, e.g. top 3·6·1·8, bottom 5·2·7·4), #3 green and glowing,
#1 and #2 red, a gold trophy with "?" on the right. No fraction, no answer, no choice row.

## Title options (title ;; thumb hook)
1. 3rd Best of 8: Will She Reach the Final? | AMC 8 Probability ;; Can #3 Sneak In?  ← **picked**
2. Can the No. 3 Player Reach the Final? | AMC 8 Probability ;; Who Stops Her?
3. Third Best Player, Random Groups: Final? | AMC 8 Probability ;; Jessa's Odds?
4. Better Player Always Wins: Does #3 Advance? | AMC 8 Probability ;; Lucky Draw?
5. 8 Ranked Players, 2 Groups: Final Odds? | AMC 8 Probability ;; Can #3 Make It?
Picked 1 over 2: "3rd Best of 8" puts both problem numbers in the first 15 characters; option 2's thumb "Who Stops Her?"
hints at the method. Query test: "AMC 8 probability tournament", "knockout tournament probability problem" — "knockout
tournament" is in description lines 1 and 3, "AMC 8 Probability" in the title.
