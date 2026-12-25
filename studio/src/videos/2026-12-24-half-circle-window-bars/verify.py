"""Verify amc_practice_amc10_geometry_template:c1-616 (semicircle 65, chords 25 and 33) and every number in the video.
Run: python3 verify.py (from anywhere)"""
import json
import math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [7, 25, 33, 39, 56]
near = lambda a, b: math.isclose(a, b, abs_tol=1e-9)


def points(ab, ad, bc):
    """Exact-length coordinates: A at 0, B at (ab, 0), D and C on the upper semicircle."""
    def up(x):
        return (x, math.sqrt(x * (ab - x)))
    return (0, 0), (ab, 0), up(ab - bc**2 / ab), up(ad**2 / ab)  # A, B, C, D


def check(ab, ad, bc, dc, x, y, step):
    a, b, c, d = points(ab, ad, bc)
    assert near(math.dist(a, d), ad) and near(math.dist(b, c), bc) and d[0] < c[0]
    assert near(math.dist(d, c), dc)  # independent of both taught solutions
    # second independent route: walk the arcs (central angles)
    arc = lambda ch: 2 * math.asin(ch / ab)
    assert near(ab * math.sin((math.pi - arc(ad) - arc(bc)) / 2), dc)
    ac, bd = math.isqrt(ab**2 - bc**2), math.isqrt(ab**2 - ad**2)
    assert ac**2 + bc**2 == ad**2 + bd**2 == ab**2
    assert ac * bd == ad * bc + ab * dc  # solution 2
    # solution 1: ratio AC : BD = p : q
    p, q = F(ac, bd).numerator, F(ac, bd).denominator
    assert p * x - q * y == ad and q * x - p * y == bc
    assert (p + q) * (x - y) == ad + bc and (q - p) * (x + y) == bc - ad and q - p == 1
    pa, pb, pc, pd = p * x, q * x, p * y, q * y
    P = tuple(t * pa / ad for t in d)
    for pt, L in ((a, pa), (b, pb), (c, pc), (d, pd)):
        assert near(math.dist(P, pt), L)
    assert F(pd, pb) == F(pc, pa) == F(y, x) == step and step * ab == dc
    return ac, bd, pa, pb, pc, pd, P, c, d


ac, bd, pa, pb, pc, pd, P, c, d = check(65, 25, 33, 39, 5, 3, F(3, 5))
assert (ac, bd, pa, pb, pc, pd) == (56, 60, 70, 75, 42, 45)
assert 65**2 - 33**2 == 3136 and 65**2 - 25**2 == 3600
assert F(56, 60) == F(14, 15)
assert 56 * 60 == 3360 and 25 * 33 == 825 and 3360 - 825 == 2535 == 65 * 39
assert CHOICES[3] == 39
# figure coordinates in the brief
for got, want in ((d, (9.615, 23.077)), (c, (48.246, 28.431)), (P, (26.923, 64.615))):
    assert all(abs(g - w) < 1e-3 for g, w in zip(got, want))

# traps
assert 65 - 25 - 33 == CHOICES[0] and CHOICES[4] == ac
deg = [round(2 * math.degrees(math.asin(ch / 65))) for ch in (25, 39, 33)]
assert deg == [45, 74, 61] and sum(deg) == 180

# variant
ac, bd, *_, c, d = check(65, 16, 25, 52, 5, 4, F(4, 5))
assert (ac, bd) == (60, 63)
assert 60 * 63 == 3780 and 16 * 25 == 400 and 3780 - 400 == 3380 == 65 * 52
for got, want in ((d, (3.938, 15.508)), (c, (55.385, 23.077))):
    assert all(abs(g - w) < 1e-3 for g, w in zip(got, want))

# the bank agrees (it lives in the vnt repo, so skip it where that is missing)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    stack, q = [json.loads(bank.read_text())], None
    while stack:
        o = stack.pop()
        if isinstance(o, dict):
            if o.get("id") == "c1-616" and "prompt" in o:
                q = o
            stack += o.values()
        elif isinstance(o, list):
            stack += o
    assert [int(t.strip("\\()")) for t in q["choices"]] == CHOICES and q["correct_index"] == 3

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
print("all checks pass:", len(lines), "lines; answer 39 (D); variant 52; longest line", max(map(len, lines)))
