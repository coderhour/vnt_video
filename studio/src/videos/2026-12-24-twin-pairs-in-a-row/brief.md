# Build brief: 2026-12-24-twin-pairs-in-a-row

Question `amc_practice_amc8_counting_template:c1-212` (Level 5). Answer **240** (choice C, index 2). Variant (three pairs + friend Dan, 7 kids) **1968**.
Prompt (verbatim): "Three pairs of twins stand in a row. No one may stand next to their own twin. How many orders are possible?"
Choices A–E: 144, 192, 240, 288, 480.
Parent: `2026-11-18-six-kids-not-next` (two pairs kept apart + two free kids). Here ALL six kids are in pairs, so there is one more step (all three glued).
`narration.json` + `verify.py` are the contract. Lines are 1-based within each scene. No bank figure, nothing to measure.

## Visual vocabulary (parent's kid tokens)
- **Kid token** (as built): head with hair + name tag 126 × 62 px, name 48 px; twins share a colour and a hairstyle: Ann / Amy orange `#f59e0b`, Ben / Bob blue `#3b82f6`, Cal / Cam violet `#7b61ff`,
  Dan grey (cap). Two names per colour start with the same letter, so write the FULL short name under or in the badge (≥ 48 px in the working rows).
- **Row of 6 slots**, 158 px pitch, y ≈ 225 (7 in the variant, same pitch). **Glued block**: two tokens in one pill; a flip = they swap places.
- KaTeX rows ≥ 56 px, end before x ≈ 1880, stage above y ≈ 860. Write products out, never `6!`.

## Must not be on screen
- 240 anywhere but the choice chip before sol1-total L2. In sol1-glue never write `120 × 2 = 240`: go from `120 × 2 × 3` to `720`.
- No glue or totals before the pause. 1968 not before variant-answer L6.

## Scenes
- **intro**: six kids in twin colours line up in a camera frame; two twins stand together, flash red bracket + ✗, one moves away. No numbers.
- **question** (parent `question`): full prompt card + choice row from L1. L3 underline the rule, then the question. L4 chips pulse.
- **asked** (parent `asked`): L1 name tags pop in pairs. L2 Ann and Amy trade places, tag "NEW order" (`≠`).
- **try1**: pause card, Countdown 5.
- **sol1-all** (parent `sol1-all`, unchanged): slots 6, 5, 4, 3, 2, 1; `6×5×4×3×2×1 = 720`.
- **sol1-glue** (parent `sol1-glue`): L1 [Ann Amy] inside Cal … Bob Cam Ben (the sol1-all order). L2 "5 pieces", numbered 1–5. L3 `= 120`. L4 flip, "× 2"; three coloured pills, "× 3".
- **sol1-both** (parent `sol1-both`, two extra steps): L1 `120 × 2 × 3 = 720`, `720 − 720 = 0` "?". L2 row Cal Ann Amy Ben Bob Cam flashes in two pair chips.
  L3 [Ann Amy] [Ben Bob] Cal Cam, `4×3×2×1 = 24`. L4 `24 × 2 × 2 = 96`. L5 three pairs of pills, `3 × 96 = 288`.
  L6 all three glued, tally "−3 +3", then "−1" (stays through L7). L7 `3 × 2 × 1 = 6`, `6 × 2 × 2 × 2 = 48`.
- **sol1-total** (parent `sol1-total`): L1 `720 − 720 + 288 − 48 =`; L2 `240`, chip C green, chime at END.
- **sol2** (new): L1 six empty slots. L2 "6" over slot 1, "4" over slot 2. L3 Ann, Ben stand; names cycle to another start and back. L4 slot 3 forks to Amy / Cal /
  Cam, Bob struck. L5 Amy branch: Cal Bob Cam, Cam Bob Cal, badge 2. L6 Cal branch: slot 4 Amy or Bob, Cam struck. L7 (Amy) Bob Cam / Cam Bob; (Bob) Amy Cam /
  Cam Amy; `2 × 2 = 4`. (Built as three cards "third: Amy / Cal / Cam" that list the finishes; the row above shows the live order; label "one of 6 × 4 starts".) L8 Cam branch 4; `2 + 4 + 4 = 10`. L9 `6 × 4 × 10 = 240`. L10 when-to-use pill.
- **traps**, one red card per choice: E `720 − 120 × 2`, row Ann Ben Bob Amy Cal Cam still bad; D `720 − 720 + 288`, −48 missing; B `288 − 96 = 192`;
  A `288 − 3 × 48 = 144`.
- **variant / try2**: the kids in pairs, Dan in grey "no twin", the rule highlighted, no choices. Countdown 5.
- **variant-answer**: L1 "7" over slot 1, "720" over the other six, `7 × 720 = 5040`. L2 `720 × 2 × 3 = 4320`. L3 `120 × 4 × 3 = 1440`. L4 `24 × 8 = 192`. L5 `5040 − 4320 + 1440 − 192 =`. L6 `1968`, chime at END.
- **recap**: L1 glued pill; L2 sign strip "− + −"; L3 `<SignOff text="Say cheese!" />`.

## Thumb
Chip "AMC 8 Practice". Hook 96 px: **"Keep Them Apart!"**. Figure: photo frame with six kids Ann Ben Cal Cam Amy Bob (only Cal and Cam touch), red bracket on them.
Not a valid order, no numbers, no choices.
