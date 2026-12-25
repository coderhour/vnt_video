"""amc_practice_amc8_arithmetic_template:c1-738: which choice is closest to 1/2 x 3/4 x ... x 99/100?"""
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

ch, ci = bank("amc_practice_amc8_arithmetic_template:c1-738")
assert ch == [F(1, 10000), F(1, 100), F(8, 100), F(1, 2), F(1)] and ci == 2
def prod(fs):
    p = F(1)
    for f in fs: p *= f
    return p
def nearest(x, cs): return min(range(len(cs)), key=lambda i: abs(cs[i] - x))
odd_even = lambda n: [F(k, k + 1) for k in range(1, n, 2)]

def squeeze(n):
    """partner chains for 1/2 ... (n-1)/n; returns P, P^2 ceiling, P^2 floor"""
    fr = odd_even(n); P = prod(fr)
    up = [F(f.numerator + 1, f.denominator + 1) for f in fr]                  # +1 / +1
    dn = [fr[0]] + [F(f.numerator - 1, f.denominator - 1) for f in fr[1:]]    # -1 / -1, first one kept
    assert all(a < b for a, b in zip(fr, up)) and all(a > b for a, b in zip(fr[1:], dn[1:]))
    Q, R = prod(up), prod(dn)
    assert R < P < Q and P * Q == F(1, n + 1) and P * R == F(1, 2) * F(1, n)
    assert P * R < P * P < P * Q
    return P, P * Q, P * R
P, hi, lo = squeeze(100)
fr = odd_even(100)
assert len(fr) == 50 and [f.denominator for f in (fr[0], fr[-1])] == [2, 100] and all(f < 1 for f in fr)
assert (fr[0], fr[1], fr[2], fr[-1]) == (F(1, 2), F(3, 4), F(5, 6), F(99, 100))
assert F(1 - 1, 2 - 1) == 0                              # the first smaller partner would be zero
assert 1 - F(3, 4) == F(1, 4) and 1 - F(4, 5) == F(1, 5)
assert hi == F(1, 101) < F(1, 100) == F(1, 10) ** 2
assert lo == F(1, 200) == F(50, 10000) > F(7, 100) ** 2 == F(49, 10000)
assert F(7, 100) < P < F(10, 100)
W = (F(7, 100), F(10, 100)); C = F(8, 100)
assert min(abs(w - F(1, 100)) for w in W) == F(6, 100) and min(abs(w - F(1, 2)) for w in W) == F(40, 100)
assert max(abs(w - C) for w in W) == F(2, 100)           # so C is nearest for the whole window
assert nearest(P, ch) == ci and all(nearest(w, ch) == ci for w in W)

# Solution 2: pair neighbors in P^2
top = [F(k * (k + 2), (k + 1) ** 2) for k in range(1, 98, 2)]          # 1*3/2^2 ... 97*99/98^2
assert top[0] == F(3, 4) and top[1] == F(15, 16) and top[-1] == F(97 * 99, 98 ** 2) and all(t < 1 for t in top)
assert all(k * (k + 2) == (k + 1) ** 2 - 1 for k in range(1, 200))
assert prod(top) * F(99, 100 ** 2) == P * P and F(99, 100 ** 2) < F(1, 100)
bot = [F(k * k, (k - 1) * (k + 1)) for k in range(3, 100, 2)]          # 3^2/(2*4) ... 99^2/(98*100)
assert bot[0] == F(9, 8) and all(b > 1 for b in bot) and prod(bot) * F(1, 2 * 100) == P * P

# Traps
assert F(1, 100) ** 2 == ch[0]                           # A: squared instead of undoing the square
assert ch[1] == F(1, 100) > hi and P > F(7, 100)         # B: ceiling for P^2
assert ch[3] == fr[0]                                    # D: first fraction only
p4 = prod(fr[:4]); assert p4 == F(35, 128) and abs(p4 - F(1, 4)) < F(3, 100)
assert ch[4] == prod(round(f + F(1, 100)) for f in fr)   # E: every fraction rounded (up) to one

# Variant: up to 23/24
PV, hv, lv = squeeze(24)
vc = [F(1, 100), F(1, 25), F(1, 6), F(3, 8), F(1, 2)]
assert odd_even(24)[-1] == F(23, 24) and hv == F(1, 25) == F(1, 5) ** 2 and lv == F(1, 48) > F(1, 7) ** 2 == F(1, 49)
assert F(1, 7) < PV < F(1, 5) and [nearest(x, vc) for x in (F(1, 7), PV, F(1, 5))] == [2, 2, 2]
# Spoken numbers, derived
said("asked", 0, fr[0].denominator, fr[-1].denominator, len(fr))
said("sol1-ceiling", 1, 100, hi.denominator); said("sol1-ceiling", 5, hi.denominator)
said("sol1-floor", 3, 100, lo.denominator); said("sol1-floor", 4, lo * 10000, 7, F(7, 100) ** 2 * 10000)
said("sol1-answer", 0, W[0] * 100, W[1] * 100); said("sol1-answer", 1, (W[0] - ch[1]) * 100, (ch[3] - W[1]) * 100)
said("sol1-answer", 2, ch[ci] * 100); said("sol1-answer", 3, max(abs(w - C) for w in W) * 100)
said("sol2", 1, 3, 5, 15, 4, 16); said("sol2", 3, 98); said("sol2", 4, 99, 100); said("sol2", 5, 2, 4, 8, 3, 9); said("sol2", 6, 2, 100, 200)
assert all(f < 1 for f in fr) and len(fr) == 50; said("traps", 3, len(fr))
said("variant", 0, 23, 24); said("variant-answer", 0, 24, 25); said("variant-answer", 1, 24, 48); said("variant-answer", 2, 49)
print("P =", float(P), "-> choice C; variant", float(PV), "-> 1/6")
