# Build brief: 2026-12-24-painted-tooth-visits
Question `amc_practice_amc8_mixed_template:c1-391` (AMC 8, Level 4), NEAR (nearest by topic: `2026-12-24-marked-teeth-hundred-turns (marked teeth meeting again; a different count)`). Answer **7 (choice C, index 2)**. Variant answer **9**.

Contract: `narration.json` + `verify.py`. Line numbers are 1-based per scene. Shown = said: each new number appears with its line.
try1 / try2: standard pause card, `<Countdown seconds={5}>`, question (try1: with choices) still visible. Never write "mod" on screen.
Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d. New scenes; the nearest video is only the same topic.

Prompt (verbatim): "A gear with \(30\) teeth touches a gear with \(42\) teeth. One tooth of the small gear is painted. As the gears keep turning, how many different teeth of the large gear does the painted tooth ever touch?"
Choices A–E: 5, 6, 7, 35, 42

## Figure
Two meshing gears, small one left, one tooth painted violet. Before the pause they are a SKETCH: draw 12 and 17 teeth, labels "30 teeth" / "42 teeth",
chip "not to scale". No tooth numbers, no paint dabs on the large gear before sol1-step L2.
Main visual from sol1-step on: a "ring strip" = circle of 42 small tooth cells numbered 0–41 clockwise in the order they reach the contact point.

## Scenes
- intro: gears turning slowly, painted tooth dripping, "?" on the large gear. question: gears left, card right, choices light up on L5.
- asked: L1 one dab of paint lands; L2 a second dab on the same tooth, counter chip stays put (show no number). 
- sol1-step: L2 ring strip with 0–41, cell 0 green. L3 small gear makes one turn. L4 30 cells sweep past. L5 "+30" arc.
- sol1-list: arcs hop 0→30→18→6→36→24→12→0; each stop coloured as its number is said. Side rows: L1 `30+30=60`; L2 `60-42=18`;
  L3 `18+30=48`, `48-42=6`; L4 `6+30=36`, `36+30=66`, `66-42=24`; L5 `24+30=54`, `54-42=12`, `12+30=42`, `42-42=0`. L7 list row lights item by item. L8 "7 teeth", choice C ✓.
- sol2: L1–L2 list reorders to 0 6 12 18 24 30 36 with "+6" gaps. L3 gcd(30, 42) = 6 (write "greatest common factor"). L4 ring splits into 7 coloured blocks
  of 6, one step = 5 blocks. L5 first cell of each block glows. L6 "back to the start after 7 steps" (7 steps of 5 blocks = 5 rings of 7 blocks), all 7 blocks lit. L7 `42 \div 6 = 7`.
- traps: A `30 ÷ 6 = 5`, small gear crossed out. B spacing bracket "6" between two dabs. D the 35 unpainted cells light up red, `42 - 7 = 35`. E cell 1 stays blank, "42" struck.
- variant: same sketch gears, labels 16 and 36. variant-answer: ring of 36 cells, step 16, dabs at 0, 4, …, 32; L4 `36 \div 4 = ?`; L5 "9 teeth".
- recap: ring icon, "ring ÷ greatest common factor of step and ring", SignOff text "Keep those gears turning!".

## Not before
7 as a count, or 42 ÷ 6: not before sol1-list L8. gcd / blocks: not before sol2. Variant 9 and `36 ÷ 4 = 9`: not before variant-answer L5.

## Thumb
Hook "Who Gets Painted?". Sketch gears with one dripping violet tooth, "?" on the large gear. No dabs, no numbers but 30 and 42.

## As built
Gears: sketch 12 / 17 teeth (labels 30 / 42, "not to scale") before the pause, true 30 / 42 from sol1-step; the small gear turns once (n 0→30, 0.18 tooth/frame, asserted in verify.py). The asked dabs are a violet drop at the meeting spot, never on a large tooth. Ring strip: 42 dots at the right (numbers only when said), hop arcs at shrinking radii in sol1-list, 7 coloured blocks in sol2 with a 7-hop walk (blocks 0, 5, 3, 1, 6, 4, 2, 0). Traps A–E use the ring (B arc "6", D 35 red cells, E cell 1 blank). variant-answer got `"hold": 1` so "9 teeth" stays 2 s. Reviewer: trap and sol2 panels are held into the next line; variant-answer stacks its rows; the thumb's painted tooth points down.
