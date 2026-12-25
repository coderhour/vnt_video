"""Verify amc_practice_amc8_mock_test_template:c2-540: circle through two corners of a square of side 8, touching the opposite side."""

import json, os
_1 = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_10 = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()
def say(n):
    n = int(n)
    if n < 20: return _1[n]
    if n < 100: return _10[n // 10] + ("-" + _1[n % 10] if n % 10 else "")
    return _1[n // 100] + " hundred" + (" " + say(n % 100) if n % 100 else "")
SC = {s["id"]: " ".join(s["lines"]) for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"]}
def spoken(scene, phrase):  # the narration really says this derived phrase
    assert phrase.lower() in SC[scene].lower(), (scene, phrase)
BEFORE = " ".join(SC[k] for k in ("intro", "asked", "try1")).lower()

from math import hypot, isclose
CH, IDX = [16, 20, 25, 32, 64], 2  # times pi
# brute force: center (4, y) anywhere; distance to the corner = distance to the top line
def center(w, H):
    lo, hi = -50.0, float(H); f = lambda y: hypot(w / 2, y) - (H - y)
    assert f(lo) < 0 < f(hi)
    v = [f(-50 + i * (H + 50) / 5000) for i in range(5001)]; assert all(a < b for a, b in zip(v, v[1:]))  # strictly rising: one center only
    for _ in range(80):
        m = (lo + hi) / 2; lo, hi = (m, hi) if f(m) < 0 else (lo, m)
    return lo
k = center(8, 8); r = 8 - k
assert isclose(k, 3, abs_tol=1e-9) and isclose(r * r, CH[IDX])
assert isclose(hypot(4, 3), 5) and isclose(hypot(8 - 4, 3), 5) and 3 + 5 == 8
# test table as spoken
T = {h: (8 - h, 16 + h * h, (8 - h) ** 2) for h in (1, 2, 3)}
assert T == {1: (7, 17, 49), 2: (6, 20, 36), 3: (5, 25, 25)}
assert [h for h in range(0, 8) if 16 + h * h == (8 - h) ** 2] == [3]
for h, name in ((1, "one"), (2, "two"), (3, "three")):
    spoken("sol1-test", f"Height {name}: the radius is {say(T[h][0])}. Sixteen plus {say(h * h)} is {say(T[h][1])}")
    spoken("sol1-test", f"{say(T[h][0])} squared is {say(T[h][2])}")
assert all(hypot(4, a / 100) < hypot(4, (a + 1) / 100) and 8 - a / 100 > 8 - (a + 1) / 100 for a in range(800))  # going up: corner farther, top closer
# equation
assert all((8 - x) ** 2 == 64 - 16 * x + x * x for x in range(-9, 10)) and 16 == 64 - 16 * 3 and 16 * 3 == 48
# traps
assert 4 * 4 == CH[0] and min(hypot(4 - a, 4 - b) for a in (0, 8) for b in (0, 8)) > 4   # inscribed circle misses the corners
assert 8 * 8 == CH[4] and isclose(hypot(4, 4) ** 2, CH[3]) and 4 + hypot(4, 4) > 8          # circle through all 4 corners pokes past the top
assert T[2][1] == CH[1] and 8 - 2 == 6
# off-scale figure before the reveal: 8 wide, drawn 6.8 tall
dr = lambda w, H: (w * w / 4 + H * H) / (2 * H)
near = lambda x: min(CH, key=lambda c: abs(c - x)); rd = dr(8, 6.8)
assert isclose(dr(8, 8), 5) and 4.57 < rd < 4.58 and near(rd ** 2) == 20 and near((rd / 6.8 * 8) ** 2) == 32
assert rd > 4 and 6.8 - rd > 2.2  # still bulges past the sides, center inside
# variant 24 x 18
vk = center(24, 18); vr = 18 - vk
assert isclose(vk, 5, abs_tol=1e-9) and isclose(vr ** 2, 169) and 18 * 18 == 324 and 144 == 324 - 36 * 5 and 36 * 5 == 180 and 12**2 + 5**2 == 13**2
vd = dr(24, 15); assert isclose(vd, 12.3) and round(vd) != 13 and round(vd / 15 * 18) != 13  # drawn 15 tall
spoken("sol1-test", "twenty-five pi!"); spoken("variant-answer", say(169) + " pi!")
for s in ("intro", "asked", "sol1-center", "sol1-triangle"): assert "five" not in SC[s].lower()
assert "thirteen" not in SC["variant"].lower() + SC["try2"].lower()
print("k", round(k, 9), "area/pi", round(r * r, 9), "| variant r", round(vr, 9), "| OK")
