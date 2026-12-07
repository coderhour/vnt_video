# Brief: 2026-12-05-point-nine-repeating (+ `-zh`), Fun Math short, short-only

Question `math_fun_facts:m-009` (bank `banks/math_fun_facts.json`). Answer **B, exactly 1**. Skill: `.claude/skills/math-fun-short/SKILL.md`.
Scenes shared in `short/pointnine.tsx` (EN `short/Short.tsx`, zh `../2026-12-05-point-nine-repeating-zh/short/Short.tsx`).
Framing reused from the Xiaohongshu image note `xhs/amc8-0999-debate/` ("你站哪边？A. 小于1 / B. 等于1").

## Numbers (all in `banks/math_fun_facts_verify.py`, exact Fractions)
- x = 0.999… = 9/9 = 1; 10x − x = 9, 9x = 9, x = 1 (the tape).
- n nines: 0.99…9 = 1 − 1/10^n (< 1 for every fixed n): the number line's 0.9, 0.99, 0.999, 0.9999 and zoom ×1/×10/×100/×1,000
  (the view is [1 − 0.5·10^−z, 1], so each point lands at 0.8 of the line: the gap looks the same at every zoom).
- 1/3 = 0.333… (long division), 3 × 1/3 = 1; 0.2727… = 27/99 = 3/11 (image note follow-up); (x + 1)/2 = x.
- Bonus: 0.4999… = 0.4 + 0.1 = 0.5.
- Condition on screen from frame 0: "the 9s never end" / "9无限循环，永远不停".

## Visual
Hook: "Which side are you on?" / "你站哪边？", big 0.999…, chips A `< 1` / B `= 1`. Aha: Team A pill + zooming number line
("tiny gap?"), then the digit tape: x = 0.9999999…, 10x row shifts every digit one slot left (leading 0 leaves, a new 9 slides in
under the "…"), rows swap with a minus, every decimal column struck ("every 9 has a partner"), 9x = 9. Reveal: "→ x = 1" pops on
"one" (~0.2 of the line), mini chips A ✕ / B ✓ and the green "0.999… = 1" card on "Team B wins"; then the struck "0.000…1"
("no last place for the 1"). Bonus: 0.4999… = 0.5. End = hook grid (loop), share bubble fades out. No CtaPill (loop frame).
The zh bonus/description pointer "主页有循环小数化分数讲解" refers to `2026-11-19-repeating-decimals-zh` (only in cn description).
