"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from fractions import Fraction as F
from math import isclose, isqrt, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def f(x):
    return x * abs(x)


def hits(m, c):
    """Distinct real solutions of x|x| = m x + c, each half solved exactly (rational discriminant tests)."""
    m, c = F(m), F(c)
    out = set()
    # x >= 0: x^2 - m x - c = 0 ; x < 0: x^2 + m x + c = 0
    for side, p, q in ((1, -m, -c), (-1, m, c)):
        d = p * p - 4 * q
        if d < 0:
            continue
        rt = F(isqrt(d.numerator), isqrt(d.denominator))
        r = rt if rt * rt == d else F(sqrt(d))
        for x in {(-p + r) / 2, (-p - r) / 2}:
            if (x >= 0) if side == 1 else (x < 0):
                out.add(x)
    return sorted(out)


def sign_changes(m, c, lo=-20, hi=20, n=40001):
    """Independent count: sign changes of x|x| - m x - c on an offset grid (transversal hits only)."""
    v = [f(x) - m * x - c for x in (lo + (hi - lo) * (i + 0.37) / n for i in range(n))]
    return sum((a < 0) != (b < 0) for a, b in zip(v, v[1:]))


# The question: exactly three hits <=> -1 < c < 1, so b - a = 2; the variant (slope 6): -9 < c < 9, so 18.
for m, end in ((2, 1), (6, 9)):
    for k in range(-60 * end, 60 * end + 1):
        c = F(k, 20)
        n = len(hits(m, c))
        assert n == (3 if abs(c) < end else 2 if abs(c) == end else 1), (m, c, n)
        if abs(c) != end and k % 7 == 0:
            assert sign_changes(m, float(c)) == n, (m, c)
    assert end - -end == {2: 2, 6: 18}[m]

# Lines drawn on the figure
assert [(x, f(x)) for x in hits(2, 0)] == [(-2, -4), (0, 0), (2, 4)]
for c, want in {
    F(1, 2): (-1.7071, -0.2929, 2.2247), F(1): (-1, 2.4142), F(3, 2): (2.5811,),
    F(-1, 2): (-2.2247, 0.2929, 1.7071), F(-1): (-2.4142, 1), F(-3, 2): (-2.5811,),
}.items():
    got = hits(2, c)
    assert len(got) == len(want) and all(isclose(g, w, abs_tol=1e-4) for g, w in zip(got, want)), (c, got)
    assert all(abs(x) <= 3 and abs(f(x)) <= 6.8 for x in got)  # inside the plot box
assert len(hits(6, 0)) == 3 and hits(6, 0) == [-6, 0, 6]

for k in range(-300, 301):
    x = F(k, 50)
    assert f(-x) == -f(x)  # half-turn symmetry
    for m, h in ((2, 1), (6, 3)):  # flattened curve: valley / hill in completed-square form
        g = f(x) - m * x
        assert g == ((x - h) ** 2 - h * h if x >= 0 else h * h - (x + h) ** 2)
    if x < 0:  # solution 1's rearrangement: -x^2 = 2x + c  <=>  (x + 1)^2 = 1 - c
        c = f(x) - 2 * x
        assert (x + 1) ** 2 == 1 - c

# Traps: C counts -1, 0, 1; D and E are the spreads of the outer hits at c = 0
assert len(range(-1, 2)) == 3
assert hits(2, 0)[-1] - hits(2, 0)[0] == 4 and f(2) - f(-2) == 8
# Hook: a line meets a full parabola at most twice (a quadratic has at most 2 roots); x|x| reaches 3 above.

for p in Path("/home/brad/code/vnt/priv/quiz_banks").glob("amc_practice_amc10_algebra_template.json"):
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-612":
                yield o
            for v in o.values():
                yield from walk(v)
        elif isinstance(o, list):
            for v in o:
                yield from walk(v)
    q = next(walk(json.loads(p.read_text())))
    assert "x|x|" in q["prompt"] and q["choices"][q["correct_index"]] == "\\(2\\)"

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, (len(lines), max(lines, key=len))
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print("ok:", len(lines), "lines; answer 2 (B); variant 18")
