"""Checks for 2026-12-28-nearest-side-in-6-8-10 (amc_practice_amc10_mock_test_template:c1-458)."""
from fractions import Fraction as F
from pathlib import Path
import json, re, subprocess

ROOT = Path(__file__).resolve().parents[4]


def area(P, Q, R):
    return abs((Q[0]-P[0])*(R[1]-P[1]) - (R[0]-P[0])*(Q[1]-P[1])) / F(2)


def shares(h, w, hyp, n=600):
    """Midpoint grid. C=(0,0), leg h up, leg w across: shares nearest (hyp, leg h, leg w)."""
    cnt = [0, 0, 0]
    for i in range(n):
        x = (i + 0.5) * w / n
        for j in range(n):
            y = (j + 0.5) * h / n
            if h*x + w*y < h*w:
                d = ((h*w - h*x - w*y) / hyp, x, y)
                cnt[d.index(min(d))] += 1
    return [c / sum(cnt) for c in cnt]


# ---- bank
bank = json.loads(subprocess.run(
    ["python3", str(ROOT / ".claude/skills/math-explainer/scripts/pick_question.py"), "--show",
     "amc_practice_amc10_mock_test_template:c1-458"], capture_output=True, text=True, cwd=ROOT, check=True).stdout)
choices = [F(int(m[1]), int(m[2])) for m in (re.search(r"frac\{(\d+)\}\{(\d+)\}", c) for c in bank["choices"])]
assert choices == [F(1, 3), F(5, 12), F(1, 2), F(7, 12), F(2, 3)] and bank["correct_index"] == 1

# ---- brute force
got = shares(6, 8, 10)
print("nearest AB, CA, CB:", got)
assert all(abs(g - t) < 4e-3 for g, t in zip(got, (5/12, 1/4, 1/3)))

# ---- solution 1 (figure: C=(0,0), A=(0,6), B=(8,0))
A, B, C = (F(0), F(6)), (F(8), F(0)), (F(0), F(0))
dists = lambda x, y: (x, y, (24 - 3*x - 4*y) / F(5))      # to CA, CB, AB
assert 6*6 == 36 and 8*8 == 64 and 36 + 64 == 100 == 10*10
total = area(A, B, C)
assert total == F(6*8, 2) == 24
r = F(2)
assert (6 - r) + (8 - r) == 10 and 6 + 8 == 14 and 14 - 2*r == 10
I = (r, r)
assert dists(*I) == (2, 2, 2)
T = (F(16, 5), F(18, 5))                                  # tangent point on AB
assert dists(*T)[2] == 0 and (T[0]-2)**2 + (T[1]-2)**2 == r*r
assert (T[0]-A[0])**2 + (T[1]-A[1])**2 == (6 - r)**2 and (T[0]-B[0])**2 + (T[1]-B[1])**2 == (8 - r)**2
assert area(A, B, I) == F(10) * r / 2 == 10
ans = area(A, B, I) / total
assert ans == F(10, 24) == F(5, 12) == choices[1]
# fold demo points of the brief
P0, P1 = (F(9, 10), F(42, 10)), (F(3, 2), F(4))
assert dists(*P0)[0] == dists(*P0)[2] == F(9, 10)
assert dists(*P1)[0] == F(3, 2) and dists(*P1)[2] == F(7, 10)
assert area(A, I, P0) == 0                                # P0 is on the crease from A

# ---- solution 2
sAB, sCB, sCA = area(A, B, I), area(B, C, I), area(C, A, I)
assert (sAB, sCB, sCA) == (10, 8, 6) and 10 + 8 + 6 == 24
assert all(r_ * F(24) / 2 != 24 for r_ in (F(1), F(3))) and r * 24 / 2 == total   # area = perimeter only when r = 2

# ---- traps
assert (sCB + sCA) / total == F(7, 12) == choices[3]      # D: the rest
assert sCB / total == F(8, 24) == F(1, 3) == choices[0]   # A: slice nearest CB
G = (F(8, 3), F(2))                                       # medians' meeting point
assert area(A, B, G) == area(B, C, G) == area(C, A, G) == 8 and len(set(dists(*G))) == 3
assert (sAB + sCA) / total == F(16, 24) == F(2, 3) == choices[4]                  # E: also counts CA's slice
assert choices[2] == F(1, 2) and ans < F(1, 2)            # C: guess
assert F(1, 24) < F(1, 2) - ans < F(1, 10)                # "a bit less"

# ---- variant: legs 8, 15, hypotenuse 17, nearest the leg of length 8
assert 8*8 + 15*15 == 17*17 and 8 + 15 + 17 == 40 and F(8, 40) == F(1, 5)
rv = F(3)
assert (8 - rv) + (15 - rv) == 17
assert F(8) * rv / 2 == 12 and F(8*15, 2) == 60 and F(12, 60) == F(1, 5)
assert abs(shares(8, 15, 17)[1] - 1/5) < 4e-3

# ---- script shape
nar = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 95, (len(lines), [l for l in lines if len(l) > 95])
print(len(lines), "lines; all checks pass")
