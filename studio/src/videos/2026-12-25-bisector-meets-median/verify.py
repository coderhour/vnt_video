"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json, math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name


def solve_numeric(ab, bm):
    """From the givens only: A at the origin, bisector = +x axis, unknown AC and half-angle."""
    # AD ⟂ BM <=> M and B have the same x <=> f(ac) = 0, for any half-angle < 90°
    roots = []
    for half in (0.2, 0.5, 0.9, 1.3):
        f = lambda ac: ac / 2 * math.cos(half) - ab * math.cos(half)
        lo, hi = 0.01, 100 * ab
        assert f(lo) < 0 < f(hi)  # f is increasing, so one root
        for _ in range(200):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if f(mid) < 0 else (lo, mid)
        roots.append(lo)
    assert max(roots) - min(roots) < 1e-9
    ac = roots[0]
    # half-angle from BM (length is increasing in the angle)
    lo, hi = 0.0, math.pi / 2
    for _ in range(200):
        h = (lo + hi) / 2
        b = (ab * math.cos(h), ab * math.sin(h))
        m = (ac / 2 * math.cos(h), -ac / 2 * math.sin(h))
        lo, hi = (h, hi) if math.dist(b, m) < bm else (lo, h)
    b = (ab * math.cos(lo), ab * math.sin(lo))
    c = (ac * math.cos(lo), -ac * math.sin(lo))
    t = b[1] / (b[1] - c[1])
    return b[0] + t * (c[0] - b[0]), ac, b, c


def exact(ab, bm):
    bk = F(bm, 2)
    ak = F(math.isqrt(int(ab * ab - bk * bk)))
    assert ak**2 + bk**2 == ab**2
    # solution 1: AR = 2 AK, CR = 2 KM, KD : DR = BK : CR = 1 : 2
    kr, cr = ak, 2 * bk
    kd = kr * bk / (bk + cr)
    # solution 2: areas
    abm = F(1, 2) * bm * ak
    whole = 2 * abm
    abd = whole * F(ab, ab + 2 * ab)
    ad = 2 * abd / bk
    assert ad == ak + kd
    return dict(AK=ak, BK=bk, KD=kd, ABM=abm, whole=whole, ABD=abd, AD=ad)


main, var = exact(5, 6), exact(13, 10)
assert main == dict(AK=4, BK=3, KD=F(4, 3), ABM=12, whole=24, ABD=8, AD=F(16, 3))
assert (var["AK"], var["BK"], var["ABM"], var["whole"], var["ABD"], var["AD"]) == (12, 5, 60, 120, 40, 16)
for (ab, bm), e in (((5, 6), main), ((13, 10), var)):
    ad, ac, b, c = solve_numeric(ab, bm)
    assert abs(ad - e["AD"]) < 1e-9 and abs(ac - 2 * ab) < 1e-9
    # the angle at B must not look right; triangle is real
    print(ab, bm, "AD", ad, "AC", ac, "B", b, "C", c, "BC", math.dist(b, c))

# figure
A, B, C, M, K, R, D_ = (0, 0), (4, 3), (8, -6), (4, -3), (4, 0), (8, 0), (F(16, 3), 0)
assert ((A[0] + C[0]) / 2, (A[1] + C[1]) / 2) == M
assert (D_[0] - B[0]) * (C[1] - B[1]) == (D_[1] - B[1]) * (C[0] - B[0])  # D on BC
assert (D_[0] - K[0]) * 2 == R[0] - D_[0]                               # DR = 2 KD
assert abs(math.dist(C, D_) - 2 * math.dist(B, D_)) < 1e-12              # CD = 2 BD
VA, VB, VC, VD = (0, 0), (12, 5), (24, -10), (16, 0)                     # variant
assert (VD[0] - VB[0]) * (VC[1] - VB[1]) == (VD[1] - VB[1]) * (VC[0] - VB[0])

# trap sums
assert 4 * F(3, 2) == 6                                  # E: 2:1 median rule on AK = 4
assert 5**2 - 4**2 == 3**2 and 3 * F(3, 2) == F(9, 2)    # B: 2:1 rule on both lines (BK = 4, KM = 2)
assert 5 - 4 == 1 != main["KD"]                          # C
choices = [F(4), F(9, 2), F(5), F(16, 3), F(6)]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
assert choices.index(main["AD"]) == 3
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-123":
                yield o
            for v in o.values():
                yield from walk(v)
        elif isinstance(o, list):
            for v in o:
                yield from walk(v)
    assert next(walk(json.loads(bank.read_text())))["correct_index"] == 3

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60
for l in lines:
    assert len(l) <= 105, (len(l), l)
    assert not any(ch.isdigit() for ch in l), l
meta = json.loads((HERE.parents[3] / "videos" / SLUG / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("all checks pass:", len(lines), "lines; title", len(meta["title"]))
