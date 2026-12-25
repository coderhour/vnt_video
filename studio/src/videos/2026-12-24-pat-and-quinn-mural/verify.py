"""amc_practice_amc8_mock_test_template:c2-089: Pat = t + 3 h alone, Quinn = t + 12 h alone, together t h. Find t."""
import json, subprocess, sys
from fractions import Fraction as F
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
N = json.loads((HERE / "narration.json").read_text())
SC = {s["id"]: s["lines"] for s in N["scenes"]}
def bank(q):
    o = subprocess.run([sys.executable, str(ROOT / ".claude/skills/math-explainer/scripts/pick_question.py"), "--show", q],
                       capture_output=True, text=True, cwd=ROOT).stdout
    q = json.loads(o); return [F(c.strip("\\() ")) for c in q["choices"]], q["correct_index"]
def words(n):
    ones = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
    tens = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
    if n < 20: return ones[n]
    if n < 100: return tens[n // 10] + ("-" + ones[n % 10] if n % 10 else "")
    return ones[n // 100] + " hundred" + (" " + words(n % 100) if n % 100 else "")
def said(scene, line, *nums):
    """the derived numbers are really the ones spoken on that line (0-based)"""
    t = SC[scene][line].lower()
    for x in nums: assert words(int(x)) in t, (scene, line, x, t)

ch, ci = bank("amc_practice_amc8_mock_test_template:c2-089")
assert ch == [4, 6, 8, 9, 15] and ci == 1
work = lambda t, a, b: F(t) / (t + a) + F(t) / (t + b)
grid = [F(k, 20) for k in range(1, 2001)]
def solve(a, b):
    w = [work(t, a, b) for t in grid]
    assert all(p < q for p, q in zip(w, w[1:]))          # longer time -> more work: one solution
    h = [t for t, v in zip(grid, w) if v == 1]; assert len(h) == 1; return h[0]
t = solve(3, 12); assert t == 6 == ch[ci] and [c for c in ch if work(c, 3, 12) == 1] == [6]
# Solution 1
assert (4 + 3, 4 + 12) == (7, 16) and F(4, 16) == F(1, 4) and F(4, 7) == F(16, 28) and F(1, 4) == F(7, 28) and work(4, 3, 12) == F(23, 28) < 1
assert (6 + 3, 6 + 12) == (9, 18) and F(6, 9) == F(2, 3) and F(6, 18) == F(1, 3) and work(6, 3, 12) == 1
said("sol1", 3, 4, 3, 7, 12, 16); said("sol1", 5, 16, 7, 23); said("sol1-six", 0, 6, 3, 9, 12, 18)
# Solution 2: rates
p, q = 1 / (t + 3), 1 / (t + 12)
assert q * t == p * 3 and p * t == q * 12                # each does the other's share in the extra hours
assert p / q == t / 3 == 12 / t == 2 and t * t == 3 * 12 == 36
# Traps
assert F(12, 3) == ch[0] and 8 * 8 == 64 != 36 and ch[2] == 8
assert t + 3 == ch[3] == 12 - 3 and 3 + 12 == ch[4]
assert (15 + 3, 15 + 12) == (18, 27) and F(15, 18) > F(1, 2) < F(15, 27) and work(15, 3, 12) > 1
said("traps", 1, 8, 64, 3, 12, 36); said("traps", 3, 15, 3, 12, 18, 27); said("traps", 4, 15, 18, 27)
# Variant
v = solve(8, 18); assert v == 12 and 8 * 18 == 144 == 12 * 12
assert (v + 8, v + 18) == (20, 30) and F(12, 20) == F(3, 5) and F(12, 30) == F(2, 5) and work(12, 8, 18) == 1
said("variant-answer", 0, 8, 18, 144); said("variant-answer", 2, v); said("variant-answer", 3, 12, 8, 20, 18, 30)
# Spoken numbers, derived
said("question", 1, 3); said("question", 2, 12); said("question", 4, *ch)
said("sol1", 4, 4, 7, 16); said("sol1-six", 3, t)
said("sol2", 6, 3, 12); said("sol2", 7, t * t, t); said("sol2", 8, t, 3, t / 3, 12); said("sol2", 9, 3, 12)
said("traps", 0, 4, 12, 3); said("traps", 2, t + 3, t, 3, 12)
said("variant", 0, 8); said("variant", 1, 18); said("variant-answer", 4, 12, 20, 30)
# Off-scale bars (px) in the brief: a gap used as a ruler for t must not land nearest the answer
BAR_T, GAPS = 520, {3: 170, 12: 330}
for g, px in GAPS.items():
    est = F(BAR_T, px) * g
    assert min(ch, key=lambda c: abs(c - est)) != t, (g, float(est))
for g, px in {8: 160, 18: 280}.items(): assert abs(F(BAR_T, px) * g - v) > 5
print("6 hours, choice B; variant 12")
