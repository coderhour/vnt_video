# Brief: 2026-12-24-one-of-each-fifty-cents
Question `amc_practice_amc8_counting_template:c1-654`. Answer **16, choice A (index 0)**. Variant (45¢, same rule) answer **12**. NEAR, no parent.
Prompt (verbatim): "How many different combinations of pennies, nickels and dimes make exactly \(50\) cents if at least one of each coin is used?"
Choices A–E: 16, 17, 20, 34, 36. No bank figure.

## Shared visuals
Tokens (all videos in this coin group; from `2026-12-24-mo-pays-the-machine` if built): P small copper 1¢, N grey 5¢, D small with violet #7b61ff ring 10¢, Q big with green #0cc281 ring 25¢. Same kind = identical.
Nothing here has a length or a scale: no bar, no ruler. Every pile picture before the pause is a loose heap, never a valid mix.
Lines are 1-based within each scene. Numbers appear when spoken, not before. Answer reveals: chime at the line END.
- Table: one row per number of dimes; columns "left", "nickels", "ways". Pennies are a pouring "fill" token stack.

## Not on screen too early
- Before try1 ends: no table, no 16¢ set-aside, no 34.
- Careful: `10 + 5 + 1 = 16` cents equals the answer by luck. It first appears in sol2 L1, after the reveal; always write it "16¢".
- 12 only at variant-answer L6.

## Scenes
- **intro**: "50¢" tag, one P, N and D holding a "we're all in" sign.
- **question** L1–L2: card. L3: Mark "at least one of each coin". L4: chips light as read.
- **asked** L1: three boxes P, N, D with "≥ 1". L2: [P][N][D] = [D][N][P].
- **try1**: pause card, 5 s.
- **sol1-dimes** L1: rows by dimes 1, 2, 3, 4 (empty). L2: N, then P fill with "leave room" tag.
- **sol1-rows** L1: 40¢ left; 8 N = 40 crossed. L2: 1–7, 7. L3: 30¢, 1–5, 5. L4: 20¢, 1–3, 3. L5: 10¢, 1 N + 5 P, 1. L6: 5 D = 50¢ crossed.
  L7: `7 + 5 + 3 + 1`. L8: `= 16`, chip A ✓, chime.
- **sol2** L1: one D, N, P put down, `10 + 5 + 1 = 16¢`. L2: "16¢" next to "16 ways", ≠ sign. L3: `50 − 16 = 34¢`, rule card stamped "done".
  L4: 0 more D, N 0–6, 7. L5: 24¢, 0–4, 5. L6: 14¢, 0–2, 3; 4¢, 1. L7: 7, 5, 3, 1. L8: "16 ways", chime. L9: "when to use" pill.
- **traps** (chip lit per line) L1: 36, a row with an empty box in red. L2: 34, "34¢ left" tag. L3: 20, 1 D + 8 N, P box empty.
  L4: 17, five D, N and P boxes empty.
- **variant** L1: "45¢" tag. L2: the three "≥ 1" boxes. No choices. **try2**: pause card, 5 s.
- **variant-answer** L1: `45 − 16 = 29¢`. L2: 0–5, 6. L3: 19¢, 0–3, 4. L4: 9¢, 0–1, 2; third D crossed (30 > 29). L5: `6 + 4 + 2`. L6: `= 12`, chime.
- **recap** L1: one-of-each card. L2: D → N → P order card. L3: SignOff "Bye for now!".

## Traps
- 36: drops the rule that each coin appears (bank note). 34: the cents left after one of each, not a number of ways.
- 20: nickel and dime made sure, zero pennies allowed. 17: also lets in five dimes.

## Thumb
Hook "Nobody Left Out". One big P, N and D shoulder to shoulder, "50¢" tag. No 16, no table, no choices.

## As built
- Table (sol1, sol2, variant-answer): columns dimes / left / nickels / ways, rows as bands; sol2 + variant use "more dimes" (first row "none"). Every coin carries its letter; pennies are three P coins (sol1-dimes L2) and "1 N + 5 P" / "all pennies" text, never a valid mix before the pause.
- sol1-rows has the 7 + 5 + 3 + 1 = 16 row and the choice chips (A green) at L8; the 5-dimes row shows "= 50¢" + red cross.
- sol2: tray card (D, N, P) with `10 + 5 + 1 = 16¢`, "16¢ ≠ 16 ways", `50 − 16 = 34¢` + "one of each: done ✓" stamp; then the table; "16 ways" chip + pill at L9.
- traps: choice row on top, chip struck at the end of its line; bins headed by the words pennies / nickels / dimes, lettered coins inside (empty = red "none").
- variant-answer: tray "16¢", `45 − 16 = 29¢`, table, third dime row "30¢ > 29¢" crossed, `6 + 4 + 2 = 12` + "12 ways" chip.
- recap: tray card, D → N → P arrows (fix / count / fill the gap), coins "Every coin is invited!", SignOff "Bye for now!".
