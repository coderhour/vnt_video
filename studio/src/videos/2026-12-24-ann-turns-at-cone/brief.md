# Build brief: 2026-12-24-ann-turns-at-cone

App-only AMC 8-style explainer, Level 4. Question `amc_practice_amc8_arithmetic_template:c2-134`. Answer **96** (index 3, D).
Variant (cone at 100 m, speeds 5 and 3): **75**. Written new (NEAR; `2026-11-29-loop-turnaround-runners` shares only the names and the
"add the speeds" idea). No bank figure. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): "Ann and Ben start together at a line and run along a straight road to a cone \(120\) meters away. Each runs around the cone at once
and runs back along the same road to the line. Ann runs \(6\) meters per second and Ben runs \(4\) meters per second. How many meters from the line is Ben when Ann passes him on her way back?"
Choices in order: A 48, B 72, C 80, D 96, E 120.

## Rules for every scene
- Question card + A–E chips on screen by the end of `question`; chips stay for asked and try1.
- Shown == said: a number appears with the line that says it. Numbers >= 48 px, KaTeX >= 56 px, `\dfrac` only.
- Error red `#ef4343` for traps, success `#21c45d` for answers, primary `#0cc281`, secondary `#7b61ff`.
- Line numbers (L1, L2...) are 1-based within a scene. Pause scenes: `<Countdown seconds={5}>`, question still visible.
- Reveal lines get the one strong motion beat; chime at the END of the line.

## Figure
One straight horizontal road, start line at the left (x = 240), orange cone at the right (x = 1680): 12 px per metre. Ann green dot in the upper lane, Ben purple dot in the lower lane.
- **Before the pause both dots stay at the start line** with speed arrows; no tick marks on the road, no other positions, no passing spot. So nothing can be measured.
- After the pause positions are true: x = 240 + 12 x metres (80 m at 1200, 96 m at 1392). A clock chip shows the seconds.

## Scenes
- intro (1): road, line, cone from frame 0; a dashed out-and-back arrow and a "?" floating over the whole road (not at one spot). No numbers.
- question (6): card + figure. L2 brace "120 m". L3 out-and-back arrow round the cone. L4 "6 m/s", "4 m/s" tags. L5 underline the ask. L6 chips.
- asked (2): L1 icon row only: Ann arrow left, Ben arrow right (side panel, not placed on the road). L2 "Ben's distance from the line = ?".
- try1: countdown.
- sol1-turn (4): L1 Ann runs to the cone, clock counts. L2 `\dfrac{120}{6} = 20` s. L3 `20 x 4 = 80`, Ben at 80 m. L4 bracket between them `120 - 80 = 40`.
- sol1-close (6): L1 Ann flips direction. L2 `6 + 4 = 10` m each second, the gap bar loses a 6 piece (green) and a 4 piece (purple). L3 `\dfrac{40}{10} = 4` s. L4 `4 x 4 = 16`.
  L5 `80 + 16 = ?`, dots meet. L6 big "96 m", chip D ticks.
- sol2 (7): L1 fresh road, both trails empty. L2 Ben's trail purple (line to the passing spot, no number), Ann's trail green (out, round, back). L3 Ann's return piece + Ben's trail = one full road bar.
  L4 two full road bars, `2 x 120 = 240`. L5 `\dfrac{240}{10} = 24` s. L6 `4 x 24 = 96`. L7 note.
- traps (6): chips row, each turns red in turn. C 80: freeze at 20 s (L1), then Ben keeps going (L2). E 120: cone. A 48 (L4-L5): one road bar crossed out,
  `\dfrac{120}{10} = 12`, `4 x 12 = 48`, Ann at 72 m, not at the cone. B 72: `6 x 12 = 72`.
- variant (3) / try2: road with "100 m", "5 m/s", "3 m/s", dots at the start line. No choices.
- variant-answer (4): L1 two road bars `2 x 100 = 200`. L2 `5 + 3 = 8`, `\dfrac{200}{8} = 25` s. L3 `3 x 25 = ?`. L4 big "75 m". Road scale here 14.4 px per metre (75 m at 1320).
- recap (3): L1 gap bar closing. L2 two road bars. L3 `<SignOff start={at('recap', 2, 0.1)} text="See you at the turnaround!" />`.

## Must not be on screen early
96 as a result: before sol1-close L6 (choice chip only). 20 s, 80 m, 240: not before the pause. 200, 25, 75: not before variant-answer.

## Thumb
Chip "AMC 8 Practice", hook **"Where Do They Pass?"**. Figure: road with the cone, "120 m" brace, both dots at the start line, out-and-back arrow, "?". No passing spot, no choices.
