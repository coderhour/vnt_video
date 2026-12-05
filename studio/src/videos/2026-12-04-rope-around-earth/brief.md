# Brief: 2026-12-04-rope-around-earth (Fun Math short #2, short-only; zh cut 2026-12-04-rope-around-earth-zh)

Question `math_fun_facts:m-002` (bank `banks/math_fun_facts.json`). Answer **about 16 centimeters**. Skill: `.claude/skills/math-fun-short/SKILL.md`.
Trap: "Thinner than a hair" (1 m spread over 40,000 km feels like nothing). Choices in bank order:
Thinner than a hair / About 1 millimeter / About 16 centimeters / About 1 meter.

## Numbers (each recomputed in Python)
- Equator ≈ 40,000 km: 2π × 6378.137 km (NASA equatorial radius, bank source) = 40,075 km → "about 40,000 km" (bank).
- Gap: C = 2πr, so C + 1 m means r + 1/(2π) m. 1/(2π) = 0.159 m = 15.9 cm → "about 16 cm" (bank, verify.py).
- Independent of r (bank verify checks r = 0.12 m basketball and r = 6,378,137 m Earth): the same 16 cm for a basketball.
- Bonus (NOT in verify.py yet): lift the rope 1 m all round → extra rope = 2π × 1 m = 6.283 m → "about 6.3 m".
- Drawing only (not spoken / labelled as a size): on the basketball the gap is drawn to scale as gap / radius
  = 0.159 / 0.12 ≈ 1.33 (ball r 75 px, gap 100 px). On the Earth the gap is exaggerated: label "not to scale".
- Conditions on screen from the aha on: "Perfectly round Earth · rope lifted evenly" (bank assumptions).

## Visual
Hook: four equal chips. Aha: Earth with a snug rope, `C = 2πr` big at the top (the only formula); the rope grows by
"+1 m" and lifts off evenly, gap marked "?"; "40,000 km" readout struck out ("the size never shows up"); the Earth
shrinks into a basketball while the gap stays the same. Reveal: "?" → "16 cm" on the answer word, chip 3 ✓; trap chip
"Thinner than a hair" ✕, ball grows back into the Earth with the same 16 cm gap. Bonus: gap grows to "1 m",
readout "+6.3 m of rope". End: back to the hook grid (loop), share bubble. No CtaPill (would break the loop frame).
