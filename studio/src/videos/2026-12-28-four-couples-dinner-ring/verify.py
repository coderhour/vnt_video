"""Verify 2026-12-28-four-couples-dinner-ring (amc_practice_amc10_mock_test_template:c4-022).

Four couples, round table of 8, rotations the same, no one beside their spouse: 1488 (choice B, index 1).
"""
import json
import re
from collections import Counter
from itertools import permutations
from math import comb, factorial as f
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [1392, 1488, 2160, 2790, 5040]
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")


def ring(couples, solo=0):
    """Person 0 pinned at the top (one seating per rotation class); returns Counter: couples together -> seatings."""
    n = 2 * couples + solo
    # couples are (1,2),(3,4).. when a solo guest is person 0, else (0,1),(2,3)..
    mate = lambda p: -1 if solo and p == 0 else (p - solo) // 2
    out = Counter()
    for p in permutations(range(1, n)):
        s = (0,) + p
        out[sum(mate(s[i]) == mate(s[(i + 1) % n]) for i in range(n))] += 1
    return out


# ---- the answer, by brute force ----
c = ring(4)
assert sum(c.values()) == f(7) == 5040 and c[0] == 1488 == CHOICES[1]
if BANK.exists():
    found = []
    def walk(x):
        if isinstance(x, dict):
            if x.get("id") == "c4-022": found.append(x)
            for v in x.values(): walk(v)
        elif isinstance(x, list):
            for v in x: walk(v)
    walk(json.loads(BANK.read_text()))
    assert found and found[0]["correct_index"] == 1
    assert [int(re.sub(r"\D", "", t)) for t in found[0]["choices"]] == CHOICES

# ---- Solution 1 ----
assert f(6) == 720 and 2 * 720 == 1440 and 4 * 1440 == 5760 > 5040
assert f(5) == 120 and 4 * 120 == 480 and comb(4, 2) == 6 and 6 * 480 == 2880
assert f(4) == 24 and 8 * 24 == 192 and comb(4, 3) == 4 and 4 * 192 == 768
assert f(3) == 6 and 16 * 6 == 96
for k, total in enumerate([5040, 5760, 2880, 768, 96]):   # each glued total against the brute force
    assert total == sum(comb(j, k) * m for j, m in c.items())
assert 5040 - 5760 + 2880 - 768 + 96 == 1488
assert 1 - 3 + 3 == 1 and 1 - 4 + 6 - 4 == -1             # tallies: three together, four together

# ---- Solution 2 ----
words = sorted(set(permutations("NNTTRR")))
def ok(w, cut=None):      # cut = number of letters before Ian; the twins across him don't touch
    return all(w[i] != w[i + 1] for i in range(5) if i + 1 != cut)
plain = ["".join(w) for w in words if ok(w)]
assert len(plain) == 30 == 3 * 2 * 5
assert sorted(w[2:] for w in plain if w.startswith("NT")) == ["NRTR", "RNRT", "RNTR", "RTNR", "RTRN"]
rows = [sum(ok(w, cut) for w in words) for cut in range(1, 6)]   # Ian in chairs k2..k6
assert rows == [36, 36, 42, 36, 36] and sum(rows) == 4 * 36 + 42 == 186
assert [r - 30 for r in rows[:3]] == [3 * 2, 3 * 2, 3 * 2 * 2] == [6, 6, 12]
assert 8 * 186 == 1488
assert ok("NNTRTR", 1) and ok("TNNRTR", 2) and ok("TRNNTR", 3)   # the three rows drawn (brief)
assert not any(ok(w) for w in ("NNTRTR", "TNNRTR", "TRNNTR"))

# ---- traps ----
assert 5040 - 5760 + 2880 == 2160 and c[3] > 0
assert 5040 - 5760 + 2880 - 768 == 1392 and 1488 - 1392 == 96
assert 5040 - 4 * 720 + 6 * 120 - 4 * 24 + 6 == 2790             # no flips
assert CHOICES[4] == 5040

# ---- seatings drawn (brief): chairs clockwise from the top; same first letter = couple ----
def apart(s): return all(s[i][0] != s[(i + 1) % len(s)][0] for i in range(len(s)))
good = "Ivy Nora Tom Ian Rosa Ned Tess Ray".split()
assert apart(good)
mirror = [good[0]] + good[:0:-1]
assert mirror not in [good[i:] + good[:i] for i in range(8)] and apart(mirror)
assert not apart("Ivy Nora Rosa Tess Tom Ian Ned Ray".split())   # Thumb: exactly one couple touches

# ---- variant: three couples + Hazel, seven chairs ----
v = ring(3, solo=1)
assert v[0] == 240 and sum(v.values()) == 720
assert 3 * 2 * f(5) == 720 and 3 * 4 * f(4) == 288 and 8 * f(3) == 48 and 720 - 720 + 288 - 48 == 240
for k, total in enumerate([720, 720, 288, 48]):
    assert total == sum(comb(j, k) * m for j, m in v.items())
assert 240 not in CHOICES

# ---- script limits ----
n = json.loads((HERE / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 58

print("all checks passed: answer 1488 (B), variant 240")
