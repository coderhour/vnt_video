"""Verify amc_practice_amc10_geometry_template:c3-002 (two equal circles between a chord and its minor arc).
Run: python3 verify.py (from anywhere)"""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [8, 9, 12, 14, 16]


def fits(R, d, r):
    """Largest slack along the chord: can a radius-r circle on the chord, inside the arc, sit r or more off the middle?"""
    reach = (R - r) ** 2 - (d + r) ** 2  # squared largest horizontal offset of its center from O
    return reach >= r * r


def solve(R, d):
    """Independent of the script's algebra: bisect on 'two radius-r circles fit side by side above the chord y = d'."""
    lo, hi = 0.0, (R - d) / 2
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if fits(R, d, mid) else (lo, mid)
    return lo


def check(R, d, r):
    assert math.isclose(solve(R, d), r)
    p, q = (r, d + r), (-r, d + r)  # d < 0 gives the bigger region
    assert math.isclose(math.dist(p, q), 2 * r)  # touch each other
    assert math.isclose(math.hypot(*p), R - r)  # touch the arc from inside
    t = [c * R / (R - r) for c in p]
    assert t[1] > d and r < math.sqrt(R * R - d * d)  # both touching points are on that arc / on the chord itself
    # the whole circle stays in the region (sampled)
    for k in range(3600):
        x, y = p[0] + r * math.cos(k * math.pi / 1800), p[1] + r * math.sin(k * math.pi / 1800)
        assert y >= d - 1e-9 and math.hypot(x, y) <= R + 1e-9
    # script's equation: r^2 + 2(R + d) r = R^2 - d^2, unique positive solution
    c, n = 2 * (R + d), R * R - d * d
    assert r * (r + c) == n
    assert [k for k in range(1, n + 1) if k * (k + c) == n] == [r]
    return c, n


# main question
assert 25**2 == 625 and 24**2 == 576 and 625 - 576 == 49 == 7**2
assert check(25, 7, 8) == (64, 576)
for r in range(-20, 30):  # expansion rows
    assert r**2 + (7 + r) ** 2 == 2 * r**2 + 14 * r + 49
    assert (25 - r) ** 2 == 625 - 50 * r + r**2
    assert (r**2 + (7 + r) ** 2) - (25 - r) ** 2 == r**2 + 64 * r - 576
assert 6 * 70 == 420 < 576 == 8 * 72
assert (7 + 8, 25 - 8) == (15, 17) and 8**2 + 15**2 == 64 + 225 == 289 == 17**2

# solution 2: arch height 18; r = 9 fits only at the middle; bigger choices don't fit even once
assert 25 - 7 == 18 and 18 / 2 == 9
assert (25 - 9) ** 2 - (7 + 9) ** 2 == 0  # zero horizontal room
assert not fits(25, 7, 9) and all(2 * r > 18 for r in CHOICES[2:])

# traps
assert 7 + 2 * 9 == 25
assert 12**2 + (7 - 12) ** 2 == (25 - 12) ** 2 == 13**2  # 7 - r sign slip
assert check(25, -7, 12) == (36, 576)  # 12 really is the answer for the bigger region
assert 2 * 7 == 14 and 2 * 14 == 28 > 18 and 48 / 3 == 16 == 2 * 8

# variant
assert check(8, 1, 3) == (18, 63)
assert 3 * 21 == 63 and (1 + 3, 8 - 3) == (4, 5) and 9 + 16 == 25

# bank and script agree with this file (the bank lives in the vnt repo, so skip it where that is missing)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    stack, q = [json.loads(bank.read_text())], None
    while stack:
        o = stack.pop()
        if isinstance(o, dict):
            if o.get("id") == "c3-002" and "prompt" in o:
                q = o
            stack += o.values()
        elif isinstance(o, list):
            stack += o
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES and q["correct_index"] == 0

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
assert max(map(len, lines)) <= 105, [l for l in lines if len(l) > 105]
print("all checks pass:", len(lines), "lines; answer 8 (A); variant 3")
