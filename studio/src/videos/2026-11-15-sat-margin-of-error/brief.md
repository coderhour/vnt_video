# Builder brief: 2026-11-15-sat-margin-of-error

Contract: `narration.json` + `verify.py` + `question.json` (bank sat_math_data_analysis_template:c1-099). Don't change any maths or meaning.
SAT, not AMC: on-screen marker "SAT-style" (never "AMC"); Thumb chip "SAT Math Practice". Never write "SAT" as a bare noun on screen.
Viewers are teens 14–17: same Vantee style, slightly less babyish visuals. No Desmos panel in this video (not graphable); the number line
of interval bars is the main figure instead.

## Choices = sentences: short labelled cards
The four choices are long sentences. Read in full once (question L6–L9); everywhere else they are cards with a letter + short name:
A "Exactly 6", B "1 to 11", C "Can't be sure", D "Every town". In `question`, show the full sentence text (KaTeX not needed, plain
Nunito ≥ 34 px) in a 2×2 grid of cards, each card highlighting while its line is read. In `asked` L3 each card collapses to its short
name (letter chip + short name, big), and that compact 4-card row stays docked on screen (top or right) for sol1 … traps.
All four cards: identical size, colour, weight until the reveal. No card may look "safer" than another.

## THE ANSWER LEAK (most important)
The two overlapping bars ARE the answer.
- No number line with BOTH bars, and no overlap band, before sol1 L6 ("The two bars overlap"). Don't draw any bar before sol1 L2.
- Intro / question / asked / try1 / Thumb figure = two survey result cards side by side, no bars:
  "Spring: 58% ± 5%" (green #0cc281) → arrow → "Fall: 52% ± 5%" (violet #7b61ff), each with a small "sample of 400" label.
- Don't highlight "for sure" / "do not show" in the prompt before the reveal. C's card turns green only at sol1 L9 (Answer chip, chime at
  END of L9). Before that, no ✓/✗ on any card.
- Intro L2 "Did support really fall?": show a red #ef4343 "−6 points?" chip with a "?" (it's the tempting reading, not the answer).
  Not a ✗ on any choice card, and don't say/show "overlap".
- Variant: no bars on screen before variant-sol L1; the gap verdict appears at variant-sol L3; "yes, fell" chip at L5.
- Thumb: the two result cards (58% ±5 → 52% ±5) + hook "Did support really fall?" (or "Think it fell 6%?" with 6% in red). No bars,
  no number line, no choice cards, no "can't be sure".

## Number line (one shared component)
Horizontal number line, percent, window 44 → 67, ticks every 1, tick labels only at 45, 50, 55, 60, 65 (small, grey). Both the main
and variant endpoints fit (47 … 64). Bars are thick rounded rectangles stacked: spring bar on top (green), fall bar below (violet), with a
dot at the centre value (58 / 52) and endpoint labels above/below each end in ≥ 40 px. Every endpoint the voice says gets its label on that
line. Stage above y ≈ 860 (captions). The overlap band (gold #ffb020, translucent, vertical strip 53 → 57 spanning both bars) appears only
on sol1 L6. Nothing about the scale misleads: 53–57 is exactly 4 units wide, the bars are each exactly 10 wide (main) / 6 wide (variant).

## Scenes (key visuals per line)
- intro (from frame 0): the two result cards. L1 cards pop in, "58%" then "52%". L2 ("Did support really fall?") red chip "−6 points?" between them, then a
  "?" pulse. Keep it ≤ 8 s.
- question: prompt card (full text, numbers 400, 58%, 5%, 52%, 5% bold) + the 2×2 sentence choice cards (A–D) all on screen by ~8 s
  (show the whole prompt + choices at the START of the scene, voice catches up). Highlight the sentence being read: L2 "400", L3 "58%" +
  "5%", L4 "400" + "52%" + "5%", L5 question sentence, L6–L9 the matching choice card. L10 "Hi, I'm Vantee." no new visual.
- asked: L1 label "2 samples ≠ whole town" over the result cards; "± 5%" tags pulse. L2 row "58% ± 5 points" with "± 5 = up to 5
  percentage points higher or lower" (text only, NO bar). L3 choice cards shrink to short-name cards one by one as each is named:
  A "Exactly 6", B "1 to 11", C "Can't be sure", D "Every town".
- try1: PauseCard, Countdown seconds=5, result cards + short-name cards visible.
- sol1: number line slides in. L1 empty number line. L2 rows "58 − 5 = 53", "58 + 5 = 63". L3 spring bar grows from 58 out to 53 and 63,
  labels 53 / 63. L4 rows "52 − 5 = 47", "52 + 5 = 57". L5 fall bar grows, labels 47 / 57. L6 gold overlap band 53 → 57 + label
  "overlap: 53 to 57". L7 a gold marker at 55 dropping through both bars, label "55% in spring AND fall?" with a ✓ on each bar.
  L8 text "change = 0 is possible → no sure change". L9 C card turns green ✓ + Answer chip "C: Can't be sure" (chime at end of line).
- sol2: number line stays small at the top. L2 row "gap = 58 − 52 = 6". L3 row "margins: 5 + 5 = 10" with two 5-wide braces drawn
  from each centre dot outward toward the other bar. L4 "6 < 10 → bars overlap". L5 small demo: drag fall bar left until the gap passes
  10 (then they separate) → label "gap > 10 → change shown", then snap back to the real bars. L6 arrow from 63 (top of spring) to 47
  (bottom of fall), label "fall of 16" (63 − 47 = 16). L7 arrow from 53 (bottom of spring) to 57 (top of fall), label "rise of 4"
  (57 − 53 = 4). L8 a separate "possible change" axis: from "fell 16" to "rose 4" with a big marked 0 in between (gold dot "0: no
  change"). L9 two badges: "picture: see it" / "gap vs 5 + 5: fast".
- traps: three trap cards in a row, A, B, D (red header with letter + short name). Each card appears on its first line.
  A (L2–L3): "58 − 52 = 6" with "samples only" stamp; L3 shows the two bars again (mini) with only the 55 → 55 marker from sol1
  (no other numeric pairs): "true change ≠ 6 for sure".
  B (L4–L6): row "6 − 5 = 1, 6 + 5 = 11" → wrong bar "1 to 11" (red) on a change axis; L5 "2 surveys, 2 margins" label; L6 under it the
  real bar "fell 16 … rose 4" (green, wider, includes 0) so B's bar is visibly too narrow and misses 0.
  D (L7–L8): mini state map of plain blobs with ONE town highlighted "sampled", others greyed "never asked".
  L9 C card (green) with two lines: "✗ 'support stayed the same'" vs "✓ 'can't tell'".
- variant: new result cards "Spring: 61% ± 3%" → "Fall: 52% ± 3%", question "Sure fall? At least how many points?" (no bars, no number
  line). try2 PauseCard seconds=5.
- variant-sol: same number line. L1 rows "61 − 3 = 58", "61 + 3 = 64" + spring bar 58 → 64. L2 rows "52 − 3 = 49", "52 + 3 = 55" + fall
  bar 49 → 55. L3 grey gap strip 55 → 58 labelled "gap", endpoints 58 and 55 highlighted. L4 "61 − 52 = 9", "3 + 3 = 6", "9 > 6".
  L5 green chip "Yes: support fell" (chime). L6 "at least 58 − 55 = 3", "at most 64 − 49 = 15".
- recap: 3 rule rows appearing on L1–L3 ("result = percent ± margin", "overlap → no sure change", "gap → change shown"), L4 row
  "a sample speaks only for where it was drawn", then on the last line
  `<SignOff start={at(scene, 4, 0.1)} text="Check the margin of error!" />`.

## Packaging
meta.json exists (title, description, contest "SAT", tags, pinned_comment, short.challenge 7). Replace the literal "CHAPTERS" line in its
description with the tts.py chapter list. Leave no "status". Short (later): chip "SAT · Challenge #7", hook "SAT challenge! …",
hashtags `#math #satmath #digitalsat`; the short's trap is A "exactly 6" (or "it fell, right?").
