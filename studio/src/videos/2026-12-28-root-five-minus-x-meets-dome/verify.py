"""Verify amc_practice_amc10_algebra_template:c1-801 and its variant.

Question: how many real x satisfy sqrt(5 - x) = 5 - x^2?  Answer: 2 (choice C, index 2).
Variant: sqrt(1 - x) = 1 - x^2 -> 3 solutions (0, 1, (sqrt5 - 1)/2).
Run: python3 verify.py
"""
import json
import math
from pathlib import Path
import sympy as sp

HERE = Path(__file__).resolve().parent
x, y = sp.symbols("x y", real=True)
R = sp.sqrt


def scan(k, lo, n=400_001):
    """Numeric roots of sqrt(k - x) - (k - x^2) on [lo, k]: sign changes plus exact grid zeros."""
    f = lambda t: math.sqrt(max(k - t, 0)) - (k - t * t)
    out, pt, pv = [], lo, f(lo)
    for i in range(1, n + 1):
        t = lo + (k - lo) * i / n
        v = f(t)
        if pv * v < 0:
            a, b = pt, t
            for _ in range(80):
                m = (a + b) / 2
                a, b = (a, m) if f(a) * f(m) <= 0 else (m, b)
            out.append((a + b) / 2)
        elif abs(v) < 1e-12:
            out.append(t)
        pt, pv = t, v
    return out


# ---------- main question ----------
quartic = sp.expand((5 - x**2) ** 2 - (5 - x))
assert quartic == x**4 - 10 * x**2 + x + 20
assert sp.expand((x**2 + x - 5) * (x**2 - x - 4) - quartic) == 0
c1 = [(-1 + R(21)) / 2, (-1 - R(21)) / 2]      # case y = x
c2 = [(1 + R(17)) / 2, (1 - R(17)) / 2]        # case y = 1 - x
for r in c1:
    assert sp.expand(r**2 + r - 5) == 0 and sp.expand(5 - r**2 - r) == 0
for r in c2:
    assert sp.expand(r**2 - r - 4) == 0 and sp.expand(5 - r**2 - (1 - r)) == 0
assert len({round(float(r), 9) for r in c1 + c2}) == 4                 # "four numbers pop out"
good = [r for r in c1 + c2 if float(5 - r**2) >= 0]
assert good == [c1[0], c2[1]]                                         # the two survivors
for r in good:
    assert abs(math.sqrt(5 - float(r)) - (5 - float(r) ** 2)) < 1e-12
assert float(c1[0]) > 0 > float(c1[1]) and float(c2[1]) < 0
assert float(c2[1]) <= 1 < float(c2[0])
num = scan(5, -10.0)                                                  # left of -10 the dome is < 0
assert len(num) == 2 and all(abs(a - float(b)) < 1e-9 for a, b in zip(num, sorted(good, key=float))), num

# ---------- solution 1: dome D(x) = 5 - x^2, root curve Q(x) = sqrt(5 - x) ----------
D, Q = (lambda t: 5 - t * t), (lambda t: 5 - t)                       # Q = the square of the root curve
assert {t: (D(t), Q(t)) for t in (0, 1, 2, -1, -2)} == {0: (5, 5), 1: (4, 4), 2: (1, 3), -1: (4, 6), -2: (1, 7)}
assert all(D(t) > math.sqrt(Q(t)) for t in (-1, 0, 1))
assert all(D(t) < math.sqrt(Q(t)) for t in (-2, 2))
assert -2 < float(c2[1]) < -1 and 1 < float(c1[0]) < 2                # crossings sit in the two gaps
grid = [i / 1000 for i in range(1001)]
assert min(map(D, grid)) == 4 and max(map(Q, grid)) == 5 and math.sqrt(5) < 4
# x <= 0: dome rises, root curve falls. 1..3: dome slope <= -2, root slope >= -1/(2 sqrt2) > -0.36
assert 2 * 1 > 5 * (1 / (2 * math.sqrt(5 - 3)))                       # "much faster"
assert D(3) == -4 and D(-3) == -4

# ---------- solution 2 ----------
assert sp.expand((5 - x**2) - (5 - y**2) - (y**2 - x**2)) == 0        # subtracting the rules
assert sp.expand((y - x) * (y + x) - (y - x) - (y - x) * (y + x - 1)) == 0
pts = [(float(r), float(5 - r**2)) for r in c1 + c2]                  # all four crossings of dome + mirror
assert all(abs(a - (5 - b * b)) < 1e-9 for a, b in pts)
assert sum(b >= 0 for a, b in pts) == 2
print("crossings:", [(round(a, 3), round(b, 3)) for a, b in pts])

# ---------- choices and traps ----------
choices, answer = [0, 1, 2, 3, 4], len(good)
assert choices.index(answer) == 2
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    d = json.loads(bank.read_text())
    q = next(q for q in (d if isinstance(d, list) else d["questions"]) if q["id"] == "c1-801")
    assert q["correct_index"] == 2 and "sqrt{5-x}=5-x^2" in q["prompt"]
ok1, ok2 = [r for r in c1 if r in good], [r for r in c2 if r in good]
assert len(c1 + c2) == 4                                              # E: no check
assert len(ok1) == 1                                                  # B: only y = x
assert len(ok1) + len(c2) == 3 and len(c1) + len(ok2) == 3            # D: check in one case only
assert not [t for t in range(-100, 6) if D(t) >= 0 and D(t) ** 2 == Q(t)]  # A: no whole number works

# ---------- variant: sqrt(1 - x) = 1 - x^2 ----------
assert sp.expand((1 - x**2) - (1 - y**2) - (y - x) - (y - x) * (y + x - 1)) == 0
v1, v2 = [(-1 + R(5)) / 2, (-1 - R(5)) / 2], [0, 1]
assert all(sp.expand(r**2 + r - 1) == 0 for r in v1) and set(sp.solve(x**2 - x, x)) == set(v2)
vgood = [r for r in v1 + v2 if float(1 - r**2) >= 0]
assert vgood == [v1[0], 0, 1]
for r in vgood:
    assert abs(math.sqrt(1 - float(r)) - (1 - float(r) ** 2)) < 1e-12
vnum = scan(1, -10.0, 440_000)                                        # grid step 1/40000 lands on 0 and 1
assert len(vnum) == 3 and all(abs(a - b) < 1e-9 for a, b in zip(vnum, [0, float(v1[0]), 1])), vnum
print("answer:", answer, "| variant:", len(vgood))

# ---------- script limits ----------
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 95 for l in lines)
print("all checks passed,", len(lines), "lines")
