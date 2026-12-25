"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from fractions import Fraction as F
from pathlib import Path

import sympy as sp

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
x = sp.symbols("x", real=True)


def hits(a, m, k):
    """Distinct real solutions of |x^2 - a| = m x + k (exact): solve both signs, keep where the right side is >= 0."""
    m, k = sp.Rational(m), sp.Rational(k)
    roots = {sp.simplify(r) for e in (x**2 - a - m * x - k, x**2 - a + m * x + k) for r in sp.roots(sp.Poly(e, x)) if r.is_real}
    return sorted(r for r in roots if m * r + k >= 0)


def grid_count(a, m, k, lo=-12, hi=12, n=24001):
    """Independent count by sign changes on an offset grid (crossings only, not touches or corners)."""
    v = [abs(t * t - a) - m * t - k for t in (lo + (hi - lo) * (i + 0.37) / n for i in range(n))]
    return sum((p < 0) != (q < 0) for p, q in zip(v, v[1:]))


# (a, slope): right corner k, left corner k, tangent k, sum
for a, m, low, corner, touch, total in ((4, 1, -2, 2, F(17, 4), F(25, 4)), (9, 2, -6, 6, 10, 16)):
    three = []
    for j in range(4 * (low - 3), 4 * (int(touch) + 4) + 1):
        k = F(j, 4)
        n = len(hits(a, m, k))
        want = 0 if k < low else 1 if k == low else 2 if k < corner else 3 if k == corner else 4 if k < touch else 3 if k == touch else 2
        assert n == want, (a, m, k, n)
        if k not in (low, corner, touch):
            assert grid_count(a, m, float(k)) == n, (a, m, k)
        if n == 3:
            three.append(k)
    assert three == [corner, touch] and sum(three) == total

# Points drawn on the figure (k -> hits)
for k, want in {"-3": [], "-2": [2], "0": [1.5616, 2.5616], "1": [1.3028, 2.7913], "2": [-2, 1, 3],
                "3": [-2.1926, -1.6180, 0.6180, 3.1926], "17/4": [-2.4155, -0.5, 3.4155], "19/4": [-2.5, 3.5]}.items():
    got = [float(r) for r in hits(4, 1, k)]
    assert len(got) == len(want) and all(abs(g - w) < 1e-4 for g, w in zip(got, want)), (k, got)
    assert all(abs(g) <= 4 and abs(g * g - 4) <= 8.5 for g in got)  # inside the plot box
assert [float(r) for r in hits(9, 2, 6)] == [-3, 1, 5]
assert [round(float(r), 3) for r in hits(9, 2, 10)] == [-3.472, -1, 5.472]

# Solution 1: perfect square; solution 2: product form and halfway top
h = sp.Rational(1, 2)
assert sp.expand((x + h) ** 2 - (x**2 + x + sp.Rational(1, 4))) == 0
assert sp.expand((4 - x**2 - x) - (4 - x * (x + 1))) == 0 and -h * (-h + 1) == -sp.Rational(1, 4)
assert sp.expand((4 - x**2 - x) - (sp.Rational(17, 4) - (x + h) ** 2)) == 0
assert sp.expand((9 - x**2 - 2 * x) - (9 - x * (x + 2))) == 0 and 9 - (-1) * (-1 + 2) == 10

# Traps
t = F(17, 4)
assert (t - 2, t, t + 1, t + 2, t + 4) == (F(9, 4), F(17, 4), F(21, 4), F(25, 4), F(33, 4))


def walk(o):
    if isinstance(o, (dict, list)):
        if isinstance(o, dict) and o.get("id") == "c1-617":
            yield o
        for v in o.values() if isinstance(o, dict) else o:
            yield from walk(v)


q = next(walk(json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json").read_text())))
assert "|x^2 - 4|" in q["prompt"] and q["choices"][q["correct_index"]] == r"\(\frac{25}{4}\)" and q["correct_index"] == 3

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert max(len(n["captions"].get(l, l)) for l in lines) <= 102
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"] and meta["title"] == n["title"]
print("ok:", len(lines), "lines; answer 25/4 (D); variant 16")
