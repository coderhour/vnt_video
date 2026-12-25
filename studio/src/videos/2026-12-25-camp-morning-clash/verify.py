"""Brute-force every number in the script. Run from anywhere: python3 verify.py"""
import json
import sys
from itertools import product
from math import comb, dist
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def sheets(n):
    """(A, B, C) as bitmasks: together they cover 1..n, A and B share nothing. Empty sets still allowed."""
    r = range(2 ** n)
    return [(a, b, c) for a in r for b in r if not a & b for c in r if a | b | c == 2 ** n - 1]


def check(n, total, no_a, no_b, no_c, answer):
    w = sheets(n)
    e = [{i for i in range(3) if not t[i]} for t in w]
    assert len(w) == total == 5 ** n
    assert [sum(i in x for x in e) for i in range(3)] == [no_a, no_b, no_c] == [3 ** n, 3 ** n, 2 ** n]
    assert all(sum(p <= x for x in e) == 1 for p in ({0, 1}, {0, 2}, {1, 2})) and {0, 1, 2} not in e
    good = [t for t, x in zip(w, e) if not x]
    assert len(good) == answer == total - (no_a + no_b + no_c) + 3
    by = {}
    for a, b, c in good:  # solution 2: how many are in neither A nor B
        k = n - bin(a | b).count("1")
        by[k] = by.get(k, 0) + 1
    return good, e, by


# --- question and solution 1
assert len([s for s in product((0, 1), repeat=3) if any(s) and not (s[0] and s[1])]) == 5
good, empties, by = check(5, 3125, 243, 243, 32, 2610)
assert 243 + 243 + 32 == 518 and 3125 - 518 == 2607 and 2607 + 3 == 2610
assert all((b, a, c) in good and a != b for a, b, c in good)  # swapping A and B is always a new sheet
sheet = lambda *s: tuple(sum(1 << (i - 1) for i in x) for x in s)
assert sheet({1, 4}, {2}, {3, 4, 5}) in good  # example sheet on screen

# --- solution 2
assert by == {0: 930, 1: 1120, 2: 480, 3: 80} and sum(by.values()) == 2610
assert (32 - 2) * (32 - 1) == 930 and 5 * (16 - 2) * 16 == 1120
assert comb(5, 2) == comb(5, 3) == 5 * 4 // 2 == 10 and 10 * (8 - 2) * 8 == 480 and 10 * (4 - 2) * 4 == 80

# --- traps
assert 3125 - 243 - 32 + 1 == 2851 == sum(not x & {0, 2} for x in empties)
assert 3125 - 243 - 243 + 1 == 2640 == sum(not x & {0, 1} for x in empties)
assert 3125 - 243 - 243 == 2639

# --- variant
assert check(4, 625, 81, 81, 16, 450)[2] == {0: 210, 1: 192, 2: 48}
assert 81 + 81 + 16 == 178 and 625 - 178 == 447 and 447 + 3 == 450

# --- circle map: every camper disc (radius 26) sits fully inside exactly the right region
R = {"A": ((520, 340), 190), "B": ((1000, 340), 190), "C": ((760, 520), 230)}
A5 = [(420, 250), (500, 220), (580, 230), (400, 330), (480, 310)]
SPOTS = {"A": A5, "B": [(1520 - x, y) for x, y in A5],
         "C": [(660, 640), (725, 600), (795, 600), (860, 640), (760, 680)],
         "AC": [(620, 430)], "BC": [(900, 430)]}
assert dist(R["A"][0], R["B"][0]) > 2 * 190  # A and B never touch
for zone, pts in SPOTS.items():
    for p in pts:
        for k, (m, r) in R.items():
            assert dist(p, m) + 26 < r if k in zone else dist(p, m) - 26 > r, (zone, p, k)
    assert all(dist(p, q) > 56 for p in pts for q in pts if p != q)

# --- bank and script limits
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == "c3-010" and "choices" in x:
                return x
            x = list(x.values())
        return next((f for v in x if (f := find(v))), None) if isinstance(x, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(2610\)"
sys.path.insert(0, str(ROOT / ".claude/skills/math-explainer/scripts"))
from tts import caption  # noqa: E402
n = json.loads((HERE / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
for x in lines:
    c = n["captions"].get(x) or caption(x, True)
    if "-v" in sys.argv:
        print(len(c), c)
    assert len(c) <= 100, c
print(f"all checks pass, {len(lines)} lines")
