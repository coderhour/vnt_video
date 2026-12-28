"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from fractions import Fraction as F
from math import dist, isclose, pi, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
s3 = sqrt(3)
A, B, C = (3, 3 * s3), (0, 0), (6, 0)


def line_dist(p, a, b):
    return abs((b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0])) / dist(a, b)


# Inscribed circle, straight from its definition (area / half perimeter)
R = (6 * 3 * s3 / 2) / 9
I = (3, R)
assert isclose(R, s3) and all(isclose(line_dist(I, *e), R) for e in ((A, B), (B, C), (C, A)))


# Blind numeric chain: bisect for each next circle, no ratio assumed.
def chain(tip, e1, e2, n=12):
    out, c, r = [], I, R
    for _ in range(n):
        lo, hi = 0.0, 1 - r / dist(tip, c)  # center = tip + t (c - tip)
        pos = lambda t: (tip[0]+t*(c[0]-tip[0]), tip[1]+t*(c[1]-tip[1]))
        gap = lambda t: dist(pos(t), c) - r - line_dist(pos(t), tip, e1)
        assert gap(lo) > 0 > gap(hi)
        for _ in range(200):
            m = (lo + hi) / 2
            lo, hi = (m, hi) if gap(m) > 0 else (lo, m)
        c2 = pos(lo); r2 = line_dist(c2, tip, e1)
        assert isclose(r2, line_dist(c2, tip, e2), rel_tol=1e-6)
        assert isclose(r2, r / 3, rel_tol=1e-6)               # a third as wide
        assert isclose(dist(tip, c2), 2 * r2, rel_tol=1e-6)   # center 2 radii from tip
        c, r = c2, r2
        out.append((c, r))
    return out


chains = [chain(A, B, C), chain(B, A, C), chain(C, A, B)]
rs = [r for ch in chains for _, r in ch]
area = pi * (R*R + sum(r*r for r in rs))
assert isclose(area, 33 * pi / 8, rel_tol=1e-9)

# Exact, in units of pi
big, first = F(3), F(3) / 9
one = first / 8 * 9
assert first == F(1, 3) and one == F(3, 8) == first / (1 - F(1, 9))
assert 3 * one == F(9, 8) and big == F(24, 8) and big + 3 * one == F(33, 8)
# Solution 2
col = big / 8 * 9
assert col == F(27, 8) and col - big == one and col + 2 * one == F(33, 8)
# Choices and their stories (units of pi)
second = first / 9
assert second == F(1, 27) and 3 * second == F(1, 9)
choices = {"A": F(3), "B": F(27, 8), "C": F(4), "D": F(37, 9), "E": F(33, 8)}
assert choices == {"A": big, "B": big + one, "C": big + 3*first,
                   "D": big + 3*first + 3*second, "E": big + 3*one}
assert choices["E"] - choices["D"] == F(1, 72)
assert 1 + 3 * 2 == 7                                 # circles visible in the figure

# Variant: height 24, checked by scaling the blind numeric chain, then exactly
scale = 24 / A[1]
assert isclose(R * scale, 8) and isclose(area * scale**2, 88 * pi, rel_tol=1e-9)
vbig = F((24 // 3) ** 2)
vone = vbig / 9 / 8 * 9
assert vbig == 64 and vone == 8 and 3 * vone == 24 and vbig + 3 * vone == 88

# Brief coordinates
for k in range(1, 5):
    r = s3 / 3**k
    for ch, want in zip(chains, ((3, 3*s3 - 2*r), (3/3**k, r), (6 - 3/3**k, r))):
        assert dist(ch[k-1][0], want) < 1e-6
T = (1.5, 1.5 * s3)                                   # touch point of the inscribed circle on AB
assert isclose(dist(T, I), R) and isclose(dist(A, T), 3)
assert isclose(A[1] - 2 * R, R) and isclose(3 * R, A[1])  # first cut y = 2 sqrt 3, height = 3R

scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 96, (len(lines), max(lines, key=len))
root = HERE.parents[3]
meta = json.loads((root / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
bank, qid = meta["question_id"].split(":")
bank_file = Path("/home/brad/code/vnt/priv/quiz_banks") / f"{bank}.json"
if bank_file.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == qid and "choices" in x:
                return x
            x = list(x.values())
        return next((r for y in x if (r := find(y))), None) if isinstance(x, list) else None
    q = find(json.loads(bank_file.read_text()))
    assert q["correct_index"] == 4
    assert q["choices"] == [r"\(3\pi\)", r"\(\frac{27\pi}{8}\)", r"\(4\pi\)", r"\(\frac{37\pi}{9}\)", r"\(\frac{33\pi}{8}\)"]
print("ok:", len(lines), "lines, answer E = 33pi/8, variant = 88 pi")
