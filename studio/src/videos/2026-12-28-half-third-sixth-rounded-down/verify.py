"""Verify: #{k in 1..1000 : k = n//2 + n//3 + n//6 for some positive integer n} = 667 (bank choice index 2),
plus every number the script says, every wrong choice's story and the variant (n//2 + n//3, 1..100 -> 80)."""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent


def f(n):
    return n // 2 + n // 3 + n // 6


choices = [500, 664, 667, 833, 1000]
correct_index = 2

# ---- main question (f is non-decreasing and f(1100) > 1000, so n <= 1100 is exhaustive) ----
assert all(f(n) <= f(n + 1) for n in range(1, 1200)) and f(1100) > 1000
made = {f(n) for n in range(1, 1101)}
hit = [k for k in range(1, 1001) if k in made]
assert len(hit) == 667 == choices[correct_index]
assert hit == [k for k in range(1, 1001) if k % 6 in (0, 1, 2, 3)]

# asked / intro
assert 3 + 2 + 1 == 6  # 1/2 + 1/3 + 1/6 = 6/6
assert (7 // 2, 7 // 3, 7 // 6, f(7)) == (3, 2, 1, 6)

# solution 1: table, repeat, rows
assert [f(n) for n in range(1, 13)] == [0, 1, 2, 3, 3, 6, 6, 7, 8, 9, 9, 12]
assert (4 // 2, 4 // 3, 4 // 6) == (2, 1, 0) and (6 // 2, 6 // 3, 6 // 6) == (3, 2, 1)
for n in range(1, 1100):
    assert ((n + 6) // 2 - n // 2, (n + 6) // 3 - n // 3, (n + 6) // 6 - n // 6) == (3, 2, 1)
rows = [range(a, a + 6) for a in range(1, 997, 6)]
assert len(rows) == 166 and rows[-1][-1] == 996
assert all([k in made for k in r] == [True, True, True, False, False, True] for r in rows)
assert 166 * 4 == 664 and [k for k in range(997, 1001) if k in made] == [997, 998, 999]
assert 1000 % 6 == 4 and 664 + 3 == 667

# solution 2: which floors step up at n
step = lambda n: [n // d - (n - 1) // d for d in (2, 3, 6)]
for n in range(1, 1100):
    assert step(n) == [int(n % d == 0) for d in (2, 3, 6)]
    assert sum(step(n)) == {0: 3, 1: 0, 2: 1, 3: 1, 4: 1, 5: 0}[n % 6]
assert f(5) == 3 and f(6) == 6
r4 = [k for k in range(1, 1001) if k % 6 == 4]
r5 = [k for k in range(1, 1001) if k % 6 == 5]
assert 1000 == 6 * 166 + 4 and len(r4) == 167 and r4[-1] == 1000 and len(r5) == 166 and r5[-1] == 995
assert 167 + 166 == 333 == 1000 - len(hit) and 333 < 667

# ---- traps ----
count = lambda rem: sum(k % 6 in rem for k in range(1, 1001))
assert count({0, 1, 2}) == 500 == choices[0]          # A: missed that remainder 3 works
assert 166 * 4 == choices[1]                          # B: stopped after the full rows
assert count({0, 1, 2, 3, 5}) == 833 == 1000 - 167 == choices[3]  # D: skipped only remainder 4
assert all(3 * n + 2 * n + n == 6 * n for n in range(1, 1001))    # E: no rounding -> total is n, so every k

# ---- variant ----
g = lambda n: n // 2 + n // 3
assert [g(n) for n in range(1, 7)] == [0, 1, 2, 3, 3, 5]
assert all(g(n + 6) == g(n) + 5 for n in range(1, 400))
vmade = {g(n) for n in range(1, 400)}
vhit = [k for k in range(1, 101) if k in vmade]
assert g(399) > 100 and vhit == [k for k in range(1, 101) if k % 5 != 4]
assert 100 == 5 * 20 and len(vhit) == 20 * 4 == 80

# ---- script format ----
nar = json.loads((HERE / "narration.json").read_text())
lines = [re.sub(r"<[^>]+> ?", "", l) for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 95, (len(lines), max(lines, key=len))
print(f"answer 667 (C), variant 80, {len(lines)} lines: all checks passed")
