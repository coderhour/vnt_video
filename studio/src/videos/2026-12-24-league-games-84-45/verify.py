"""2026-12-24-league-games-84-45: every number in narration.json / brief.md, by brute force."""
import json
from math import lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent
N = 1260
assert 84 == 4 * 3 * 7 and 45 == 9 * 5 and lcm(84, 45) == N == 4 * 9 * 5 * 7
A = lambda n: n * (n - 1)
B = lambda n: n * (n + 1)
R = range(1, N + 1)

# the answer
good = [n for n in R if A(n) % 84 == 0 and B(n) % 45 == 0]
assert good == [189, 225, 504, 540, 729, 945, 1044, 1260]
assert [4, 8, 12, 16, 24][1] == len(good) == 2 * 1 * 2 * 2

# intro: ordered (host, guest) pairs; asked: 21 passes 84, fails 45
assert sum(h != g for h in range(5) for g in range(5)) == 20 == A(5) and 6 * 5 == 30 == B(5)
assert 21 * 20 == 420 == 84 * 5 and 21 * 22 == 462 == 45 * 10 + 12

# solution 1: good remainders per prime; each remainder combo hits exactly one n in 1..1260
ok4 = {r for r in range(4) if A(r) % 4 == 0}
ok9 = {r for r in range(9) if A(r) % 3 == 0 and B(r) % 9 == 0}
ok5 = {r for r in range(5) if B(r) % 5 == 0}
ok7 = {r for r in range(7) if A(r) % 7 == 0}
assert (ok4, ok9, ok5, ok7) == ({0, 1}, {0}, {0, 4}, {0, 1})
assert {r for r in range(9) if B(r) % 9 == 0} == {0, 8}
assert len({(n % 4, n % 9, n % 5, n % 7) for n in R}) == N
assert all((n - 1) % 3 and n % 3 for n in range(8, 5000, 9))  # n + 1 a multiple of 9 kills both

# solution 2: two families from the 45 rule, then the 4 and 7 tests
t4 = lambda n: A(n) % 4 == 0
t7 = lambda n: A(n) % 7 == 0
f1 = [45 * m for m in range(1, 29)]
f2 = [45 * m + 9 for m in range(28)]
assert sorted(f1 + f2) == [n for n in R if n % 9 == 0 and B(n) % 5 == 0]
assert f1[-1] == 1260 and f2[-1] == 1224
assert [i + 1 for i, n in enumerate(f1) if t4(n)] == [m for m in range(1, 29) if m % 4 in (0, 1)]
assert [i + 1 for i, n in enumerate(f1) if t7(n)] == [m for m in range(1, 29) if m % 7 in (0, 5)]
assert [m for m, n in enumerate(f2) if t4(n)] == [m for m in range(28) if m % 4 in (0, 3)]
assert [m for m, n in enumerate(f2) if t7(n)] == [m for m in range(28) if m % 7 in (2, 4)]
assert sum(map(t4, f1)) == 14 == sum(map(t4, f2))
assert [n for n in f1 if t4(n) and t7(n)] == [225, 540, 945, 1260]
assert [n for n in f2 if t4(n) and t7(n)] == [189, 504, 729, 1044]
assert 189 == 7 * 27 and 188 == 4 * 47 and 190 == 5 * 38 and 189 == 9 * 21  # on-screen check of 189

# traps: count of each slip + the example number shown
cnt = lambda c4, c3, c5, c7: sum(c4(n) and c3(n) and c5(n) and c7(n) for n in R)
c3 = lambda n: n % 9 == 0
c5 = lambda n: B(n) % 5 == 0
assert cnt(t4, lambda n: n % 9 in (0, 8), c5, t7) == 16                # D: skipped the 3 in 84
assert 224 == 4 * 56 == 7 * 32 and 225 == 45 * 5 and A(224) % 3 != 0 and B(224) % 45 == 0
assert 224 == 3 * 74 + 2 and 223 == 3 * 74 + 1
assert cnt(t4, lambda n: n % 3 == 0, c5, t7) == 24                     # E: multiple of 3, not of 9
assert A(84) % 84 == 0 and B(84) % 5 == 0 and B(84) % 9 != 0 and 84 * 85 == 7140 == 9 * 793 + 3
assert cnt(lambda n: n % 4 == 0, c3, c5, t7) == 4                      # A: 4 must divide n itself
assert 225 in good and 225 % 4 and 224 % 4 == 0
assert cnt(t4, c3, lambda n: n % 5 in (0, 1, 4), t7) == 12             # C: also lets 5 divide n - 1
assert A(36) == 1260 == 84 * 15 and B(36) == 1332 == 9 * 148 and B(36) % 5

# variant: n <= 180, 36 | n(n-1), 15 | n(n+1)
assert lcm(36, 15) == 180 == 4 * 9 * 5
assert [n for n in range(1, 181) if A(n) % 36 == 0 and B(n) % 15 == 0] == [9, 45, 144, 180]
assert {r for r in range(9) if A(r) % 9 == 0} == {0, 1} and 1 * 2 % 3
assert all(n % 3 and (n + 1) % 3 for n in range(1, 5000, 9))
assert 9 * 8 == 72 == 36 * 2 and 9 * 10 == 90 == 15 * 6

# script + packaging
d = json.loads((HERE / "narration.json").read_text())
lines = [l for s in d["scenes"] for l in s["lines"]]
assert len(lines) <= 60
assert all(len(l) <= 125 for l in lines), [l for l in lines if len(l) > 125]
assert [l for l in lines if "Vantee" in l] == ["Hi, I'm Vantee."]
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("all checks pass;", len(lines), "lines, title", len(meta["title"]))
