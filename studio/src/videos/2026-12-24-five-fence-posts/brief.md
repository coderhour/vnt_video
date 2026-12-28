# Build brief: 2026-12-24-five-fence-posts

Question `amc_practice_amc8_counting_template:c1-744` (Level 5). Answer **84** (choice E, index 4). Variant (6 colors) **630**.
Parent: `2026-12-14-treehouse-lock-code` (4-slot lock, letters, first ≠ last). Here: **5 fence posts, 4 colors, first = last**.
`narration.json` + `verify.py` are the contract. Line numbers are 1-based in each scene.
Prompt (verbatim): "Five fence posts stand in a row. Each post is painted one of \(4\) colors. Posts next to each other must be
different colors, and the first and last posts must be the same color. How many ways can the posts be painted?"
Choices: A 36, B 48, C 72, D 81, E 84. **No bank figure, nothing measured** (no scale concern).

## Global
- Colors replace the parent's letter chips everywhere: red `#f2555a`, blue `#4a7cf6`, green `#2fb36b`, yellow `#f5b82e`;
  variant adds purple `#7b61ff`, orange `#f58a2e`. No letters on posts. Choices CAN show A–E here (no letter collision).
- Posts = 5 tall rounded pickets on two thin rails, numbers 1–5 below. Unpainted = white, grey outline. Neighbor marks "≠".
  The parent's dashed arc now joins post 1 and post 5 with a "=" (the parent has "≠": change it everywhere).
- Not on screen before: 36, 48 as results, the ring and the case split before sol1; 84 or a check on E before sol1-total L2;
  630, 150, 480, 750, 120 before the variant-answer line that says them. No running counter. Shown == said; one equation per row.
- Reveals (sol1-total L2, variant-answer L5): strong beat, chime at line end. Trap cards `#ef4343`, correct `#21c45d`.

## Scenes (reuse = the parent's scene of the same id)
- **intro**: fence from frame 0, unpainted; four paint cans; on "both ends match" posts 1 and 5 turn red together.
- **question**: parent layout, new prompt card + chips. L2 highlight "five", "one of 4 colors". L3 "≠" marks, then "=" arc. L4 chips.
- **asked**: L1 posts R B R G R, green check, "=" arc glows. L2 posts R B R B G, arc flashes red, cross (the neighbors are all
  fine: no red on the "≠" marks). L3 tag "no need to use all 4" beside the paint cans.
- **try1**: PauseCard, 5 s, prompt + chips.
- **sol1-setup**: NEW start. L1 copy arrow post 1 → post 5; post 5 gets "copy". L2 the fence bends into a ring of 4 dots
  (1 on top, then 2, 3, 4 clockwise; "1 = 5" on the merged dot); keep the ring small at top right through sol1. L3 counter 4 under
  post 1. L4 "≠" arrow 2 → 1, counter 3. L5 post 4 highlighted, links to posts 3 and 5, then 5 → 1 copy arrow; post 3 stays "?".
  L6 "same color?" tag between posts 1 and 3.
- **sol1-case1** (left column "3rd = 1st"): L1 R B R. L2 counters 1 and 3; post 4 options blue, green, yellow.
  L3 `4 × 3 × 1 × 3 = 36`.
- **sol1-case2** (right column "3rd is new"): L1 R B G, counter 2 (options green, yellow). L2 post 4 options blue, yellow; counter 2.
  L3 `4 × 3 × 2 × 2 = 48`.
- **sol1-total**: L1 `36 + 48 =` + empty box. L2 box **84**, chip E green.
- **sol2**: L1 only 4 posts shown, post 5 faded out. L2 counters 4, 3, 3, 3; `4 × 3 × 3 × 3 = 108`. L3 post 5 slides in with the copy
  arrow. L4 example R B G R + R: posts 4 and 5 flash red side by side. L5 "≠" 3 → 4, and 4 = 1, so "≠" 3 → 1. L6 posts 1–3 tag "all
  different", post 4 "copy of 1"; `4 × 3 × 2 = 24` red "bad". L7 `108 − 24 = 84`. L8 takeaway card (reuse).
- **traps** (red cards): L1 **36** = case 1 only (`4 × 3 × 1 × 3`). L2 **48** = case 2 only (`4 × 3 × 2 × 2`). L3 **72** = `4 × 3 × 3 × 2`,
  "4th post: always 2?". L4 fence R B R _ with 3 options at post 4. L5 **81** = `3 × 3 × 3 × 3`, posts 1–4 each tagged 3.
  L6 post 1 lights up with all 4 colors.
- **variant** / **try2**: fence blank, six paint cans (L1), "≠" marks and "=" arc (L2). Card: "5 posts, 6 colors. Neighbors differ,
  first = last. How many ways?" No choices.
- **variant-answer**: parent's two columns. L1 copy arrow, "split on post 3". L2 `6 × 5 × 1 × 5 = 150`. L3 `6 × 5 × 4 × 4 = 480`.
  L4 `150 + 480 =` + box. L5 **630**. L6 three rows: `6 × 5 × 5 × 5 = 750`, `6 × 5 × 4 = 120`, `750 − 120 = 630`.
- **recap**: L1 fence bends into the ring, "ends match → one post". L2 two-column icon "3rd = 1st?  yes / no".
  L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />`.

## Thumb
Chip "AMC 8 Practice". Hook: **"Paint the Fence!"** Figure: five pickets, red, blue, ?, ?, red, with the "=" arc over the ends.
No numbers, no choices, no ring. (Don't reuse the parent's "First ≠ Last Too!": the rule here is the opposite.)


## As built (differences)
- Ring only in sol1-setup and recap (the two case columns fill the width); it bends up like a real row, so 2, 3, 4 run counterclockwise.
- Neighbor links are the "≠" marks between posts, not separate arrows. Case scenes show the cans left for post 3 / post 4.
- Recap: the two mini fences (yes: case 1 / no: case 2) stay until `at(scene, 2, 0.45)`, then the sign-off.
- asked L3: post 5 turns red (red, blue, red, blue, red), green "=". Traps L6: only post 1 keeps a count (4).
- variant-answer L2-L3: a short reason under each product ("post 4 dodges 1 color", "posts 3 and 4 dodge 2 each").
