# Build brief: 2026-11-18-kate-leo-job

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-496` (difficulty 5). Answer **10 hours, choice B**.
Variant answer **6 hours** (never shown or said before `variant-answer` L2).
`narration.json` (48 lines) and `verify.py` are the contract. Don't change maths or meaning; reword only for TTS and list
every reworded line. `caption_digits` is on, and `captions` overrides the lines with fractions (4/9, 2/3, t/5…) and
`t + 5`-style algebra. Keep them (if you reword a line, re-key its override).
Line numbers are 1-based within each scene. Coordinates: px on the 1920×1080 frame, y down. Stage above y ≈ 860.
Hook pattern: **real-world setup** (Kate and Leo team up; teamwork saves Kate 5 hours and Leo 20).

The bank has **no figure**. Choices (letters fixed): **A 4, B 10, C 12, D 15, E 25**.
Question card text (plain): "Kate and Leo do a job together. Alone, Kate would take 5 hours longer than they take together.
Alone, Leo would take 20 hours longer than they take together. How many hours do they take together?"
Use `\dfrac` for every fraction (digits ≥ 48 px).

## The core figure: three time bars (build once, reuse)
Three horizontal bars, left-aligned at x ≈ 260, stacked (y ≈ 300 / 430 / 560), labels on the left:
- **Together** (primary green `#0cc281`): one segment labelled "t" (or "? h" before `asked` L2).
- **Kate alone** (secondary violet `#7b61ff`): a "t" segment the same length as Together's, plus a lighter violet
  "+5 h" segment.
- **Leo alone** (orange/amber): the same "t" segment, plus a lighter "+20 h" segment.
**OFF-scale before both pause cards (required):** do NOT draw t, 5 and 20 to a common scale, because t : 5 : 20 = 10 : 5 : 20
gives the answer away (a to-scale "+5" would be exactly half of "t"). Use t ≈ 520 px, "+5 h" ≈ 170 px, "+20 h" ≈ 330 px
(inconsistent on purpose). Put a small "not to scale" note under the bars. Same rule for the variant bars (Zoe +4 h, Ben +9 h:
t ≈ 520, +4 ≈ 160, +9 ≈ 280, "not to scale").
After the answer (from `sol1-ten` L1 on) the bars may show real numbers as labels, but keep the lengths off-scale.

## Global rules
- Never show 10 (or 15/30 as Kate's/Leo's times, or 2/3 + 1/3) before `sol1-ten` L1. The "10 hours / Choice B" answer chip
  lands on `sol1-ten` L3 (chime at the end of the line).
- No counter or slider sweeping through t values (it would pass 4, 10, 12, 15, 25). Tests are discrete cards: t = 4, then t = 10.
- Never show 6 or 36 before `variant-answer` L1 (36) / L2 (6).
- Shares: draw each as a fraction bar ("job bar") of one whole job, filled violet for Kate and amber for Leo, so "adds up to one
  whole job" is visible. Draw shares to scale (they're after the pause; they're fractions of a job, not hours).

## intro (1 line) — chapter "The question"
- L1: Title-ish card: Kate and Leo icons/name chips + "team up". Two chips: "Kate saves 5 h", "Leo saves 20 h". The question card
  slides in at the end of the line (full question on screen by ~5 s). Numbers: 5, 20.

## question (6 lines)
- L1–L4: question card (text above), with the matching sentence highlighted (Mark sweep) on each line. Numbers: L2 5, L3 20.
- L5: Choices row `Choices`: A 4, B 10, C 12, D 15, E 25. Numbers: 4, 10, 12, 15, 25.
- L6 ("Hi, I'm Vantee."): card stays; no new numbers.

## asked (2 lines)
- L1: The three time bars (OFF-scale) appear, Together labelled "? h", Kate's "+5 h" and Leo's "+20 h" segments pulse.
  Caption-side label "the gaps". Numbers: 5, 20.
- L2: "? h" becomes "t"; labels "t + 5" on Kate's whole bar, "t + 20" on Leo's. Numbers: t, 5, 20. Goal chip "find t".

## try1 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`), question card + choices visible.

## sol1 (6 lines) — chapter "Solution 1: test the choices"
- L1: Three bars stay (left). A "job bar" (one whole job, white with outline) appears on the right, x ≈ 1100–1800. No numbers.
- L2: Formula card: `\text{Kate's share} = \dfrac{\text{together time}}{\text{Kate's alone time}}`, and "same for Leo". No numbers.
- L3: Row `\text{Kate's share} + \text{Leo's share} = 1 \text{ job}`. Number: 1.
- L4: Test card "Try t = 4": `4 + 5 = 9` h (Kate), `4 + 20 = 24` h (Leo). Numbers: 4, 5, 9, 20, 24.
- L5: Rows `\dfrac{4}{9}` (Kate), `\dfrac{4}{24} = \dfrac{1}{6}` (Leo); the job bar fills 4/9 violet + 1/6 amber (to scale). Numbers: 4, 9, 24, 1/6.
- L6: A dashed "1/2" mark on the job bar; both share chips get "< 1/2"; total `\dfrac49 + \dfrac16 < 1`; red stamp on the test card: "t = 4 ✗ too short".

## sol1-ten (4 lines)
- L1: Test card "Try t = 10": `10 + 5 = 15` h, `10 + 20 = 30` h. Numbers: 10, 5, 15, 20, 30.
- L2: Rows `\dfrac{10}{15} = \dfrac23` (Kate), `\dfrac{10}{30} = \dfrac13` (Leo); job bar fills 2/3 violet + 1/3 amber exactly. Numbers: 10, 15, 2/3, 30, 1/3.
- L3: Row `\dfrac23 + \dfrac13 = 1` ✓, job bar flashes full; answer chip **10 hours · Choice B** (chime at line end;
  the one strong motion beat). Numbers: 2/3, 1/3, 1, 10.
- L4: Small plot or arrow note: "longer t → both shares grow"; two mini job bars (t < 10 under-full, t > 10 overflowing) with
  no numbers on them. Number: 10 ("only t = 10 works").

## sol2 (10 lines) — chapter "Solution 2: swap the work"
Visual: Kate's alone bar split into "her share" (t h) and "Leo's share" (+5 h); Leo's bar likewise ("his share" t h, "Kate's share" +20 h).
Equation rows on the right panel (x ≈ 1050–1860).
- L1: Bars back (off-scale, labels t, +5, +20). No numbers besides t.
- L2: Kate's bar: the "+5 h" segment gets the label "Leo's share". Number: 5.
- L3: Swap card: "Leo's share: Kate 5 h, Leo t h" (two little clocks). Numbers: 5, t.
- L4: Leo's bar: "+20 h" labelled "Kate's share". Swap card: "Kate's share: Leo 20 h, Kate t h". Numbers: 20, t.
- L5: Row `\text{Leo's share: Leo } t \text{ h, Kate } 5 \text{ h}` → `\text{Kate is } \dfrac{t}{5} \text{ times as fast}`. Numbers: t, 5, t/5.
- L6: Row `\text{Kate's share: Kate } t \text{ h, Leo } 20 \text{ h}` → `\text{Kate is } \dfrac{20}{t} \text{ times as fast}`. Numbers: t, 20, 20/t.
- L7: Row `\dfrac{t}{5} = \dfrac{20}{t}`, then (arrow "× 5, × t") `t \times t = 5 \times 20`. Numbers: t/5, 20/t, 5, 20.
- L8: Row `t \times t = 100`, then `t = 10` (green). Numbers: 100, 10.
- L9: Rows `\dfrac{10}{5} = 2`, `\dfrac{20}{10} = 2` with ✓; chip "Kate is 2× as fast". Numbers: 10, 5, 2, 20.
- L10: "When?" chip: `\text{together} \times \text{together} = 5 \times 20` (no guessing). Numbers: 5, 20.

## traps (8 lines) — chapter "Common traps"
One trap card at a time (red `#ef4343` border + ✗), choice letter + value big, working rows inside.
- L1 (A 4): card "A 4": `20 \div 5 = 4`; then a second row labelled "if 5 h and 20 h were the alone times" with mini bars
  Kate "5 h", Leo "20 h". Numbers: 4, 20, 5.
- L2: Rows (inside that "if" box): Kate `\dfrac15 = \dfrac{4}{20}` per hour, Leo `\dfrac{1}{20}` per hour. Numbers: 1/5, 4/20, 1/20.
- L3: Row `\dfrac{4}{20} + \dfrac{1}{20} = \dfrac{5}{20} = \dfrac14` per hour → "4 h"; then a red note "but 5 and 20 are the EXTRA hours"
  (keep the rows; they're true in the "if" world, so don't strike them). Numbers: 5/20, 1/4, 4, 5, 20.
- L4 (C 12): card "C 12": `12 \times 12 = 144 \ne 5 \times 20 = 100`. Numbers: 12, 144, 5, 20, 100.
- L5 (D 15): card "D 15": `20 - 5 = 15` (red ✗ "subtracting the gaps"), and a note "15 = Kate alone: 10 + 5". Numbers: 15, 20, 5, 10.
- L6 (E 25): card "E 25": `5 + 20 = 25`; "if t = 25": Kate `25 + 5 = 30` h, Leo `25 + 20 = 45` h (show the + rows so 30 and 45
  have their where-from on screen). Numbers: 25, 5, 20, 30, 45.
- L7: Rows `\dfrac{25}{30}` and `\dfrac{25}{45}`, each with "> 1/2"; job bar overfills past the 1 mark. Numbers: 25/30, 25/45, 1/2.
- L8: "more than 1 job → too long"; closing chip "5 and 20 are gaps, not times". Numbers: 1, 25, 5, 20.

## variant (2 lines) — chapter "Your turn: a variant"
- L1: Variant card: "Zoe and Ben share a job." Bars (OFF-scale, see above): Together "t", Zoe "t + 4". Number: 4.
- L2: Ben "t + 9"; "How many hours together?" Number: 9.

## try2 (pause, hold 5): PauseCard (`<Countdown seconds={5}>`) with the variant card visible.

## variant-answer (4 lines)
- L1: Row `t \times t = 4 \times 9 = 36`. Numbers: 4, 9, 36.
- L2: Row `6 \times 6 = 36`, answer chip **6 hours** (chime at line end). Numbers: 6, 36.
- L3: Rows Zoe `6 + 4 = 10` h, Ben `6 + 9 = 15` h. Numbers: 6, 4, 10, 9, 15.
- L4: Rows `\dfrac{6}{10} = \dfrac35`, `\dfrac{6}{15} = \dfrac25`, `\dfrac35 + \dfrac25 = 1` ✓; job bar fills exactly. Numbers: 6/10, 3/5, 6/15, 2/5, 1.

## recap (3 lines) — chapter "Recap"
- L1: Rule card: "shares in the together time add up to 1 whole job" with a full two-color job bar. Number: 1.
- L2: Rule card 2: `\text{together} \times \text{together} = \text{extra}_1 \times \text{extra}_2` (write "Kate's extra hours ×
  Leo's extra hours" in words if subscripts read badly). No digits.
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Many hands, light work!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 8 Practice". Hook (96 px): **"How Long Together?"** ("Together?" in green).
- Figure: the three time bars big (OFF-scale as above): Together "? h", Kate "? + 5 h", Leo "? + 20 h", with name chips.
  No 10, no 15/30, no fractions, no choices, no captions.

## meta.json (step 7)
- **title** (70 chars): `Teamwork Saves 5 and 20 Hours: How Long Together? | AMC 8 Work Problem`
- **description**:
  ```
  Alone, Kate takes 5 hours longer than she and Leo take together, and Leo takes 20 hours longer. How long do they take together?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on work rates, solved by testing the choices with shares of the job, then by swapping the work. (Level 5 of 5)
  Vantee checks what each friend does in the together time, finds a no-guessing way, and explains every wrong choice.
  Then try the variant: 4 and 9 extra hours.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Kate and Leo do a job together. Alone, Kate would take 5 hours longer, and Leo 20 hours longer, than they take together. How many hours do they take together: 4, 10, 12, 15 or 25? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_arithmetic_template:c1-496"`, `"created": "2026-11-18"`, `"posts": []`, no `status`.
