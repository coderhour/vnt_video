"""Checks every number in the video. Run from anywhere: python3 verify.py"""
import json, math
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent


def pts(n, R=1.0, cx=0.0, cy=0.0):
    """Screen coordinates (y down), corner 0 = A bottom-left, 1 = B bottom-right, then counterclockwise."""
    return [(cx + R * math.sin((2 * k - 1) * math.pi / n), cy + R * math.cos((2 * k - 1) * math.pi / n)) for k in range(n)]


def line_angle(p, q):
    return math.degrees(math.atan2(q[1] - p[1], q[0] - p[0])) % 180


def between(p, q, r, s):
    d = abs(line_angle(p, q) - line_angle(r, s))
    return min(d, 180 - d)


def diagonals(n):
    return [(i, j) for i, j in combinations(range(n), 2) if (j - i) % n not in (1, n - 1)]


def makes(n, deg):
    """Diagonals making the angle deg with side AB (all sides are alike by symmetry)."""
    P = pts(n)
    return [(i, j) for i, j in diagonals(n) if abs(between(P[0], P[1], P[i], P[j]) - deg) < 1e-7]


# main answer, by geometry
good = [n for n in range(3, 51) if makes(n, 90)]
assert good == list(range(6, 51, 2)) and len(good) == 23
assert len([n for n in range(3, 51) if n % 2 == 0]) + 1 == 25  # 2..50 has 25 evens; 2 is not a polygon
# brute force over every side too (small n), so "one side is enough" is safe
for n in range(3, 16):
    P = pts(n)
    anyside = any(abs(between(P[s], P[(s + 1) % n], P[i], P[j]) - 90) < 1e-7 for s in range(n) for i, j in diagonals(n))
    assert anyside == (n in good)

# solution 1: even n, corner n/2 sits straight above B; it is the neighbour C only for the square; odd n has a lone top corner
for n in range(3, 51):
    P = pts(n)
    top = min(y for _, y in P)
    tops = [k for k in range(n) if abs(P[k][1] - top) < 1e-9]
    if n % 2 == 0:
        assert abs(P[n // 2][0] - P[1][0]) < 1e-9 and len(tops) == 2 and n // 2 in tops
        assert (n // 2 == 2) == (n == 4)
    else:
        assert len(tops) == 1 and abs(P[tops[0]][0]) < 1e-9

# solution 2: the fan at B has n-2 gaps of 180/n; every perpendicular diagonal is parallel to a fan line at B
for n in range(3, 51):
    P = pts(n)
    fan = [0] + list(range(n - 1, 1, -1))  # from BA round to BC
    assert len(fan) == n - 1
    for m, k in enumerate(fan):
        ax, ay, kx, ky = P[0][0] - P[1][0], P[0][1] - P[1][1], P[k][0] - P[1][0], P[k][1] - P[1][1]
        ang = math.degrees(math.acos(max(-1, min(1, (ax * kx + ay * ky) / math.hypot(ax, ay) / math.hypot(kx, ky)))))
        assert abs(ang - m * 180 / n) < 1e-5
    if n % 2 == 0:
        assert fan[n // 2] == n // 2 and (n // 2 < n - 2) == (n >= 6)
    for i, j in makes(n, 90):
        k = (i + j - 1) % n
        assert k != 1 and between(P[i], P[j], P[1], P[k]) < 1e-7
assert [180 / 5 * m for m in (1, 2, 3)] == [36, 72, 108]
assert 2 * (180 / 4) == 90 and 3 * (180 / 6) == 90
# slide demo in the 10-gon: JH -> AG -> BF, all perpendicular to AB
P = pts(10)
assert all(between(P[0], P[1], P[i], P[j]) > 90 - 1e-7 for i, j in [(9, 7), (0, 6), (1, 5)])

# traps
assert len(range(4, 51, 4)) == 12 and len(range(8, 51, 4)) == 11 and len(range(4, 51, 2)) == 24 and len(range(3, 51)) == 48
assert all(n in good and n % 4 for n in (6, 10, 14))
assert not makes(4, 90) and len(makes(4, 45)) == 2 and not diagonals(3) and not makes(5, 90)

# variant: 45 degrees, 3..100
v = [n for n in range(3, 101) if makes(n, 45)]
assert v == list(range(4, 101, 4)) and len(v) == 25

# bank + narration
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    q = next(x for x in json.loads(bank.read_text())["questions"] if x["id"] == "c2-041")
    assert "23" in q["choices"][q["correct_index"]]
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)

if __name__ == "__main__":
    print("all checks pass; answer 23, variant 25, lines", len(lines))
    for name, n, R, cx, cy in [("octagon", 8, 300, 500, 440), ("hexagon", 6, 300, 500, 440), ("pentagon", 5, 300, 500, 440),
                               ("square", 4, 300, 500, 440), ("decagon", 10, 320, 500, 440)]:
        print(name, [(chr(65 + k), round(x), round(y)) for k, (x, y) in enumerate(pts(n, R, cx, cy))])
