"""Verify amc_practice_amc10_geometry_template:c3-005 (perpendicular chords, 8 / 22 / 48) and every number in the video.
Run: python3 verify.py (from anywhere)"""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [25, 26, 27, 30, 35]


def solve(ae, ce, bd):
    """Independent of both taught solutions: put E at the origin and bisect on the center's height below AC."""
    mx = (ce - ae) / 2

    def chord(k):  # length of the chord cut from the line x = 0 by the circle through A and C with center (mx, -k)
        r = math.hypot(ce - mx, k)
        return 2 * math.sqrt(r * r - mx * mx)

    lo, hi = 0.0, 10.0 * bd  # chord() grows with k, so the answer is unique up to the mirror image
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if chord(mid) < bd else (lo, mid)
    return mx, lo, math.hypot(ce - mx, lo)


def check(ae, ce, bd, be, r2):
    de, m, n = bd - be, (ae + ce) / 2, bd / 2
    mx, k, r = solve(ae, ce, bd)
    assert math.isclose(r * r, r2)
    assert [b for b in range(1, bd // 2 + 1) if b * (bd - b) == ae * ce] == [be]
    pts = {"A": (-ae, 0), "B": (0, be), "C": (ce, 0), "D": (0, -de)}
    o = (ce - m, -(n - be))
    assert math.isclose(o[0], mx) and math.isclose(-o[1], k)
    assert all(math.isclose(math.dist(o, p) ** 2, r2) for p in pts.values())
    q = list(pts.values())  # convex, clockwise in the order A B C D
    for i in range(4):
        (x1, y1), (x2, y2), (x3, y3) = q[i], q[(i + 1) % 4], q[(i + 2) % 4]
        assert (x2 - x1) * (y3 - y2) - (y2 - y1) * (x3 - x2) < 0
    assert m**2 + (n - be) ** 2 == r2  # solution 1: triangle OMC
    assert (ce - m) ** 2 + n**2 == r2  # solution 2: triangle OND


# main question
check(8, 22, 48, 4, 625)
assert math.isqrt(625) == 25 == CHOICES[0]
pairs = [(a, 176 // a) for a in range(1, 14) if 176 % a == 0]
assert pairs == [(1, 176), (2, 88), (4, 44), (8, 22), (11, 16)]
assert [sum(p) for p in pairs] == [177, 90, 48, 30, 27]
assert (15**2, 20**2, 7**2, 24**2) == (225, 400, 49, 576)
assert 225 + 400 == 49 + 576 == 625
# hook: the chord AC (30) is longer than the radius (25)
assert 8 + 22 > 25
# traps, in choice order B C D E
assert [22 + 4, 7 + 20, 8 + 22, 15 + 20] == CHOICES[1:]
assert math.hypot(7, 20) < 25  # E is inside the circle

# variant
check(5, 9, 18, 3, 85)

# bank and script agree with this file (the bank lives in the vnt repo, so skip it where that is missing)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    stack = [json.loads(bank.read_text())]
    q = None
    while stack:
        o = stack.pop()
        if isinstance(o, dict):
            if o.get("id") == "c3-005" and "prompt" in o:
                q = o
            stack += o.values()
        elif isinstance(o, list):
            stack += o
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES and q["correct_index"] == 0

scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 60
assert max(map(len, lines)) <= 100, [l for l in lines if len(l) > 100]
print("all checks pass:", len(lines), "lines; answer 25 (A); variant sqrt(85)")
