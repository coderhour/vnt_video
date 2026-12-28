"""Verify amc_practice_amc10_mock_test_template:c1-092 (720 whole-minute readings, smaller angle < 30 deg)."""
import json
from fractions import Fraction as F
from math import gcd
from pathlib import Path

choices = [60, 119, 120, 121, 240]
correct_index = 1


def angle(h, m):
    a = abs(F(30 * h) - F(11, 2) * m) % 360
    return min(a, 360 - a)


times = [(h, m) for h in range(12) for m in range(60)]
ang = {t: angle(*t) for t in times}
hits = {t for t in times if ang[t] < 30}
assert len(times) == 720 and len(hits) == 119 == choices[correct_index]

# --- Solution 1: meetings ---
assert 6 - F(1, 2) == F(11, 2) and 360 / F(11, 2) == 65 + F(5, 11) == F(720, 11)
W = 30 / F(11, 2)
assert W == 5 + F(5, 11)
meet = [F(720 * k, 11) for k in range(11)]
assert [int(x // 60) for x in meet] == list(range(11))  # once an hour, none in the 11 o'clock hour


def around(k):
    """(readings before, at, after) meeting k inside the window; minutes wrap past 12:00."""
    ds = [F(t) - meet[k] for t in range(-60, 800)]
    ds = [d for d in ds if abs(d) < W]
    return sum(d < 0 for d in ds), sum(d == 0 for d in ds), sum(d > 0 for d in ds)


left = [(60 * k) % 11 for k in range(11)]  # elevenths past the whole minute
assert left == [0, 5, 10, 4, 9, 3, 8, 2, 7, 1, 6]
assert all(left[k] == (left[k - 1] + 5) % 11 for k in range(1, 11))
for k, r in enumerate(left):
    want = (5, 1, 5) if r == 0 else (6, 0, 5) if r <= 4 else (5, 0, 6) if r >= 7 else (5, 0, 5)
    assert around(k) == want, (k, r, around(k))
totals = [sum(around(k)) for k in range(11)]
assert totals.count(11) == 9 and totals.count(10) == 2 and 9 * 11 == 99 and 99 + 2 * 10 == 119 == sum(totals)
# the windows are the hits, wrapped, with no reading in two windows
win = [t % 720 for k in range(11) for t in range(-60, 800) if abs(t - meet[k]) < W]
assert len(win) == len(set(win)) and {divmod(t, 60) for t in win} == hits
# 12:00: before = 11:55..11:59, after = 12:01..12:05
assert {(11, m) for m in range(60)} & hits == {(11, m) for m in range(55, 60)}
assert {(0, m) for m in range(30)} & hits == {(0, m) for m in range(6)}
# 5 o'clock: 150 to catch up, 27 3/11; 5:22 fits (5 3/11 before), 5:33 doesn't (5 8/11 after)
p = 150 / F(11, 2)
assert p == 27 + F(3, 11) and p - 22 == 5 + F(3, 11) < W and 33 - p == 5 + F(8, 11) > W
assert {m for h, m in hits if h == 5} == set(range(22, 33))
# 1 o'clock: 30 to catch up, 5 5/11; 1:00 is exactly on the edge; 1:01-1:05 and 1:06-1:10 fit
assert 30 / F(11, 2) == 5 + F(5, 11) and ang[(1, 0)] == 30
assert {m for h, m in hits if h == 1} == set(range(1, 11))
assert left[1] == 5 and left[10] == 6 and left[5] == 3
assert {m for h, m in hits if h == 10} == set(range(50, 60)) and meet[10] == 654 + F(6, 11) and ang[(11, 0)] == 30

# --- Solution 2: the lead in half degrees ---
assert 360 * 2 == 720 and F(11, 2) * 2 == 11 and gcd(11, 720) == 1
lead = {(h, m): 11 * (60 * h + m) % 720 for h, m in times}
assert sorted(lead.values()) == list(range(720))
assert all(ang[t] == F(min(d, 720 - d), 2) for t, d in lead.items())
ahead = {t for t in times if lead[t] <= 59}
behind = {t for t in times if 1 <= 720 - lead[t] <= 59}
assert len(ahead) == 60 and len(behind) == 59 and ahead | behind == hits and not ahead & behind

# --- traps ---
assert len(ahead) == choices[0]                                           # 60: one side only
assert 2 * len(ahead) == choices[2] and lead[(0, 0)] == 0                 # 120: zero (12:00) counted twice
assert [t for t in times if ang[t] == 30] == [(1, 0), (11, 0)]
assert sum(a <= 30 for a in ang.values()) == choices[3]                   # 121: exactly 30 allowed
assert F(720, 3) == choices[4] and F(30 + 30, 360) == F(1, 6)             # 240: a third of the readings; the window is a sixth
assert sum(a < 60 for a in ang.values()) == 239                           # so "60 degrees each side" is NOT the story of 240

# --- variant: less than 45 degrees (parent's: less than 4) ---
assert sum(a < 45 for a in ang.values()) == 179 == 90 + 89
assert sum(d <= 89 for d in lead.values()) == 90 and sum(1 <= 720 - d <= 89 for d in lead.values()) == 89

# neutral clock shown before the pause
assert ang[(10, 8)] == 104

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print("all checks passed: answer 119, variant 179,", len(lines), "lines")
