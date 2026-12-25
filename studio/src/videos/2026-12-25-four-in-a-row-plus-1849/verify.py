"""Checks every number in narration.json / brief.md for amc_practice_amc10_mock_test_template:c2-102."""
import json
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def sq(m):
    return m >= 0 and isqrt(m) ** 2 == m


def prod(n):
    return n * (n + 1) * (n + 2) * (n + 3)


def pairs(m):
    return [(a, m // a) for a in range(1, isqrt(m) + 1) if m % a == 0]


def solve(k):
    """n -> found by factor pairs; complete, since y^2 - x^2 = k - 1 has finitely many pairs."""
    out = {}
    for a, b in pairs((k - 1) // 4):
        x = b - a
        n = next((n for n in range(x + 1) if n * (n + 3) == x - 1), None)
        assert (n is not None) == sq(4 * x + 5)  # the odd square test agrees
        if n is not None:
            assert (2 * n + 3) ** 2 == 4 * x + 5
        out[x] = n
    return out


def brute(k):
    # past x = (k - 5) / 4, y >= x + 2 already overshoots, so n < k covers every case
    return [n for n in range(1, k) if sq(prod(n) + k)]


# identities (enough points for these degrees)
for n in range(60):
    x = n * n + 3 * n + 1
    assert n * (n + 3) == x - 1 and (n + 1) * (n + 2) == x + 1 and prod(n) == x * x - 1
    assert 4 * x == 4 * n * n + 12 * n + 4
    assert 4 * n * n + 12 * n + 9 == (2 * n + 3) ** 2 == 4 * x + 5

# question scenes
assert prod(1) == 24 == 5**2 - 1 and prod(2) == 120 == 11**2 - 1
assert 24 + 1849 == 1873 and 43**2 == 1849 < 1873 < 44**2 == 1936

# main question
assert 2 * 3 * 7 * 11 == 462 == 1848 // 4
assert pairs(462) == [(1, 462), (2, 231), (3, 154), (6, 77), (7, 66), (11, 42), (14, 33), (21, 22)]
assert solve(1849) == {461: 20, 229: None, 151: None, 71: 7, 59: None, 31: None, 19: 3, 1: 0}
assert brute(1849) == [3, 7, 20]
assert 20 * 23 == 460 and 7 * 10 == 70 and 3 * 6 == 18
for lo, v in ((13, 228), (10, 150), (6, 58), (4, 30)):
    assert lo * (lo + 3) < v < (lo + 1) * (lo + 4)
assert (prod(3), prod(3) + 1849) == (360, 2209) and 47**2 == 2209 and 14 + 33 == 47
assert prod(7) + 1849 == 83**2 and prod(20) + 1849 == 463**2

# odd square test
assert [4 * x + 5 for x in solve(1849)] == [1849, 921, 609, 289, 241, 129, 81, 9]
for r, v in ((30, 921), (24, 609), (15, 241), (11, 129)):
    assert r * r < v < (r + 1) ** 2

# traps: 4 counts n = 0, 7 = every x > 1, 8 = every pair, 2 = only n below 20
xs = solve(1849)
assert sum(n is not None for n in xs.values()) == 4
assert sum(x > 1 for x in xs) == 7 and len(xs) == 8 and len([n for n in brute(1849) if n < 20]) == 2

# variant
assert 37**2 == 1369 and 1368 // 4 == 342 == 2 * 9 * 19
assert pairs(342) == [(1, 342), (2, 171), (3, 114), (6, 57), (9, 38), (18, 19)]
assert solve(1369) == {341: 17, 169: None, 111: None, 51: None, 29: 4, 1: 0}
assert brute(1369) == [4, 17]
for lo, v in ((11, 168), (9, 110), (5, 50)):
    assert lo * (lo + 3) < v < (lo + 1) * (lo + 4)
assert prod(4) + 1369 == 2209 == 47**2 and prod(17) + 1369 == 343**2

# bank + packaging
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json").read_text())
q = next(q for q in bank["questions"] if q["id"] == "c2-102")
assert q["choices"][q["correct_index"]] == r"\(3\)" and "1849" in q["prompt"]
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(nar["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == nar["title"]
print("ok", len(lines), "lines; answer B = 3 (n = 3, 7, 20); variant 2 (n = 4, 17)")
