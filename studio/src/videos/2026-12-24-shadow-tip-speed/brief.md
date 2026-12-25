# Build brief: 2026-12-24-shadow-tip-speed
Question `amc_practice_amc8_arithmetic_template:c2-150`. Answer **6** (choice B, index 1). Variant answer **10 feet per second**.
Parent: `2026-11-18-lamp-shadow-walk` (NEAR: its lamp, Zoe, ray and shadow drawing fit; its question asks for the lamp's height, so all numbers are new).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene (`at()` is 0-based).

Prompt (verbatim on the card): "A lamp is on top of a pole \(6\) meters tall. Zoe is \(2\) meters tall and walks straight away from the pole at \(4\) meters per second. How fast does the tip of her shadow move along the ground, in meters per second?"
Choices A–E: 4, 6, 8, 12, 24.

## The street, OFF-scale before the pause (checked in verify.py)
Night street, flat ground, pole 500 px tall, Zoe 280 px tall (too tall on purpose), labels 6 m, 2 m, "4 m per second" with an arrow. The shadow and its tip dot obey the drawn ray.
Variant street: pole 500 px, Leo 240 px, labels 25 ft, 5 ft, "8 ft per second". No ground distances and no measured shadow length before Solution 1.
Before the pause Zoe may walk a little (tip dot moves with the ray), without any distance or speed shown on the tip.

## Scenes
- **intro**: Zoe walks, shadow follows. **question**: L2 pole 6 m, lamp on; L3 Zoe 2 m, arrow 4 m per second; L4 tip dot pulses red; L5 choice row.
- **asked**: L1 ray appears from her head to the tip dot; L2 the dot slides, "? m each second". **try1**: PauseCard, countdown 5, question visible.
- **sol1-ray**: redraw TO SCALE (heights 6 and 2, distance 4, tip at 6). L1 ray lamp → head → tip; L2 flat dashed line head → pole; L3 top triangle violet, shadow triangle green; L4 equal angle marks.
- **sol1-ratio**: L1 `6 − 2 = 4`; L2 `2`, "half as tall"; L3 widths of both triangles bracketed; L4 the top width drops down onto the ground as her distance from the pole, "shadow = half of her distance", checked while Zoe slides (the half stays true).
- **sol1-second**: L1 one-second clock tick, Zoe +4 m; L2 shadow +2 m; L3 bars `4 + 2 = ?`; L4 big **6**, chime; L5 "6 m per second", choice B green.
- **sol2**: L1 Zoe at the pole, then 1 s later at 4 m; L2 big triangle outlined, small copy filled; L3 `2 : 6`, "1/3"; L4 ground side cut into three equal parts, one = shadow, two = walk;
  L5 `2 parts = 4`, `1 part = 2`, `3 parts = 6`; L6 seconds 1, 2, 3 → tip at 6, 12, 18.
- **traps** (letter + value cards): L1 A 4: Zoe and tip start together, the tip pulls ahead. L2 D `6 ÷ 2 = 3`, `3 × 4 = 12`. L3 heights bracketed vs the two ground distances bracketed.
  L4 C `4 × 2 = 8`. L5 E `4 × 6 = 24`.
- **variant**: new street with Leo. **try2**: PauseCard, countdown 5.
- **variant-answer** (to scale): L1 `25 − 5 = 20`, `5` is 1/4 of 20; L2 `+8`, `+2`; L3 `8 + 2 = ?`; L4 **10 ft per second**, chime.
- **recap**: L1 two triangles glow; L2 distance bar + shadow bar = tip. L3 `<SignOff text="Good luck catching it!" />`.

## Traps in one line each
A 4 = Zoe's own speed; C 8 = 4 × 2; D 12 = 3 × 4 from pole : Zoe; E 24 = 4 × 6.

## Never on screen before
6 as a speed, or 6 m on the ground: before sol1-second L4 (choice row excepted; the pole label 6 m is fine; in sol1-ray leave the tip's distance unlabelled).
"Half", 2 m of shadow: before sol1-ratio / sol1-second. Variant 20, 1/4, 2: only on their variant-answer lines; 10 not before its L4.

## Thumb
Off-scale street: lamp, Zoe, long shadow, red dot at the tip with a speed arrow and "?". Labels 6 m, 2 m. Hook: **"Race the Tip!"**. Never the answer.
