"""amc_practice_amc8_arithmetic_template:c2-039: Jo, 30 steps, then 40 steps at twice the speed. Stopped steps?"""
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

ch, ci = bank("amc_practice_amc8_arithmetic_template:c2-039")
assert ch == [35, 50, 60, 70, 120] and ci == 2
def solve(a, b):
    """a slow steps, b steps at double speed. beats: a and b/2. Brute force the staircase size."""
    ta, tb = F(a), F(b, 2)
    hits = [n for n in range(1, 2000) if n > b and F(n - a) / ta == F(n - b) / tb]
    assert len(hits) == 1
    n = hits[0]; return n, F(n - a) / ta, ta, tb
def walk(n, x, v):
    """rise v own + x carried steps per beat until the top; own steps taken"""
    return F(n) / (v + x) * v
n, x, ta, tb = solve(30, 40)
assert (n, x, ta, tb) == (60, 1, 30, 20) and ch[ci] == n
assert walk(n, x, 1) == 30 and walk(n, x, 2) == 40
# Solution 1
assert 30 + 30 * x == 40 + 20 * x and 30 + 10 * x == 40 and 10 * x == 10
said("sol1-times", 1, 30); said("sol1-times", 2, 40, tb); said("sol1-solve", 4, n)
# Solution 2
assert 40 - 30 == 10 and ta - tb == 10 and F(40 - 30) / (ta - tb) == x and 30 * x + 30 == n
# Traps
assert F(30 + 40, 2) == ch[0] and ch[0] < 40 < n         # A average; the stairs exceed Jo's own 40
assert 30 + 40 == ch[3]                                  # D
assert 30 + tb * x == ch[1]                              # B slow steps + escalator's steps from the fast ride
e = ch[4]; assert (e - 30, F(e - 30) / ta, e - 40, F(e - 40) / tb) == (90, 3, 80, 4)   # E: escalator speed would change
said("traps", 4, 120, 30, 90); said("traps", 5, 90, 30, 3, 80, 20, 4)
assert all((F(c - 30) / ta != F(c - 40) / tb) for c in ch if c != n)
# Variant
m, y, sa, sb = solve(28, 42)
assert (m, y, sa, sb) == (84, 2, 28, 21) and 42 - 28 == 14 and sa - sb == 7 and 28 * y == 56 and 56 + 28 == m == 42 + 21 * y
assert walk(m, y, 1) == 28 and walk(m, y, 2) == 42
said("variant-answer", 0, 28, 42, 21); said("variant-answer", 1, 42, 28, 14); said("variant-answer", 2, 7, 14, 2)
said("variant-answer", 3, 28, 56); said("variant-answer", 4, m)
# Spoken numbers, derived
said("question", 1, 30); said("question", 2, 40); said("question", 4 + 1, *ch)
said("sol1-times", 3, 30); said("sol1-times", 4, tb, 40); said("sol1-solve", 5, 40, tb, x, n)
said("sol2", 1, 40, 40 - 30, 30); said("sol2", 3, ta, tb, ta - tb); said("sol2", 4, 40 - 30, ta - tb, x); said("sol2", 5, ta, 30 * x, n)
said("traps", 0, F(30 + 40, 2), 30, 40); said("traps", 2, 70); said("traps", 3, 30 + tb * x, 30, tb * x)
said("variant", 0, 28); said("variant", 1, 42)
# Figures drawn before a reveal are off-scale (Composition.tsx: 8 stairs, OFF and VOFF bar shares)
assert 8 not in ch and all(min(ch, key=lambda c: abs(c - k)) != n for k in (30 / .39, 40 / .52))
assert all(abs(k - m) > 10 for k in (28 / .4, 42 / .6))
print("60 steps, choice C; variant 84")
