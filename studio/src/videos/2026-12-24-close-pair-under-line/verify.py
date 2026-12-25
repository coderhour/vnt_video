"""amc_practice_amc8_mixed_template:c1-584: x, y in [0, 4]; P(|x - y| < 1 and x + y < 4)."""
from fractions import Fraction as F

import json, pathlib, re
def bank(name, qid, ci):
    p = pathlib.Path(f"/home/brad/code/vnt/priv/quiz_banks/{name}.json")
    if not p.exists(): return
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == qid and "choices" in o: yield o
            for v in o.values(): yield from walk(v)
        elif isinstance(o, list):
            for v in o: yield from walk(v)
    q = next(walk(json.loads(p.read_text())))
    assert q["correct_index"] == ci
    return q
N = json.loads((pathlib.Path(__file__).parent / "narration.json").read_text())
SC = {s["id"]: s["lines"] for s in N["scenes"]}

CH = [F(3, 16), F(7, 32), F(1, 4), F(7, 16), F(1, 2)]; CI = 1
bank("amc_practice_amc8_mixed_template", "c1-584", CI)
def poly(p): return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / F(2)
def brute(L, k, x0=0, y0=0, S=None, n=800, rule=True):
    """share of midpoints in the S-square at (x0, y0) inside the good region of the L-square"""
    S = S or L; h = S / n
    ok = 0
    for i in range(n):
        x = x0 + (i + .5) * h
        for j in range(n):
            y = y0 + (j + .5) * h
            ok += abs(x - y) < k and (x + y < L or not rule)
    return ok / n / n
H = F(1, 2)
region = [(F(0), F(0)), (F(1), F(0)), (F(5, 2), F(3, 2)), (F(3, 2), F(5, 2)), (F(0), F(1))]
assert poly(region) == F(7, 2) and poly(region) / 16 == F(7, 32) == CH[CI]
assert abs(brute(4, 1) - 7 / 32) < 3e-3
# solution 1
corner = [(F(0), F(1)), (F(0), F(4)), (F(3), F(4))]
assert poly(corner) == F(3 * 3, 2) == F(9, 2) and 2 * poly(corner) == 9 and 16 - 9 == 7
assert abs(brute(4, 1, rule=False) - 7 / 16) < 3e-3
for x, y in [(F(1, 3), F(1)), (F(5, 2), F(3, 2)), (F(1), F(7, 2))]:     # fold (x, y) -> (4 - y, 4 - x) keeps x - y, flips the sum side
    X, Y = 4 - y, 4 - x
    assert X - Y == x - y and X + Y == 8 - (x + y)
assert F(7, 2) / 16 == F(7, 32)
assert 4 - 1 == 3 and corner[1][1] - corner[0][1] == 3 == corner[2][0] - corner[1][0]     # both straight sides
# solution 2
assert F(4 * 4, 2) == 8
tri = [(F(0), F(1)), (F(0), F(4)), (F(3, 2), F(5, 2))]
assert F(5, 2) - F(3, 2) == 1 and F(5, 2) + F(3, 2) == 4 and 4 - 1 == 3
assert poly(tri) == 3 * F(3, 2) / 2 == F(9, 4) and 2 * F(9, 4) == F(9, 2) and 8 - F(9, 2) == F(7, 2)
# traps
assert F(8, 16) == CH[4] and F(7, 16) == CH[3] and F(1, 4) == CH[2]
assert F(1, 4) < F(2, 4)     # x in the middle: y's window is 2 of 4
cells = {(i, j): round(brute(4, 1, i, j, 1, 400), 2) for i in range(4) for j in range(4)}
assert {c: v for c, v in cells.items() if v > .01} == {(0, 0): 1, (1, 1): 1, (0, 1): .5, (1, 0): .5, (1, 2): .25, (2, 1): .25}, cells
assert (2 + 2 * H) / 16 == CH[0] and 2 * F(1, 4) == H
# variant: [0, 5], differ < 2, sum < 5
assert 5 * 5 == 25 and 5 - 2 == 3 and F(9, 2) * 2 == 9 and 25 - 9 == 16 and F(16, 2) / 25 == F(8, 25)
assert abs(brute(5, 2) - 8 / 25) < 3e-3
# pre-pause number line: gap between the dots drawn at 7/10 of a unit on a line of 4 -> as a share nearest choice is 3/16, not the answer
g = F(7, 10) / 4
assert min(CH, key=lambda c: abs(c - g)) != CH[CI]
# variant number line: gap 6/5 on a line of 5 is not 8/25
assert abs(F(6, 5) / 5 - F(8, 25)) > F(1, 20)
assert SC["sol1-line"][-1].startswith("Seven over thirty-two") and SC["variant-answer"][-1].startswith("Eight over twenty-five")
print("answer 7/32 (B), variant 8/25, all checks pass")
