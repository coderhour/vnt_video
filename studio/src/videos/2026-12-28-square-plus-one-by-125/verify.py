"""Checks every number in narration.json for 2026-12-28-square-plus-one-by-125 (answer 57 = C, variant 38)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
M = 125
f = lambda n: n * n + 1
choices, correct_index = [7, 43, 57, 68, 118], 2

# answer; hook: exactly two numbers in 1..125 pass, and we want the smaller
sols = [n for n in range(1, M + 1) if f(n) % M == 0]
assert sols == [57, 68] and choices[correct_index] == sols[0]

# Solution 1, rung 5: n^2+1 ends in 0/5 <=> n^2 ends in 9/4 <=> n ends in 2,3,7,8
ends = {d for d in range(10) if f(d) % 5 == 0}
assert ends == {2, 3, 7, 8} == {d for d in range(10) if d * d % 10 in (9, 4)}
# rung 25: ten candidates, two pass
cand = [n for n in range(1, 26) if n % 10 in ends]
assert cand == [2, 3, 7, 8, 12, 13, 17, 18, 22, 23]
assert [f(n) for n in cand] == [5, 10, 50, 65, 145, 170, 290, 325, 485, 530]
assert [n for n in cand if f(n) % 25 == 0] == [7, 18] and len(cand[4:]) == 6
assert 325 == 13 * 25
for n in range(1, 500):
    assert (n + 25) ** 2 - n * n == 50 * n + 625
    assert (f(n) % 25 == 0) == (f(n + 25) % 25 == 0) == (n % 25 in (7, 18))
# rung 125: last three digits
lst = [n for n in range(1, 69) if n % 25 in (7, 18)]
assert lst == [7, 18, 32, 43, 57, 68]
ok = [e for e in range(1000) if e % M == 0]
assert 8 * M == 1000 and ok == [0, 125, 250, 375, 500, 625, 750, 875]
assert [f(n) for n in lst] == [50, 325, 1025, 1850, 3250, 4625]
assert [f(n) % 1000 for n in lst[:5]] == [50, 325, 25, 850, 250]
assert [f(n) % 1000 in ok for n in lst[:5]] == [False] * 4 + [True]
assert 3250 == 26 * M and 57 == 7 + 2 * 25

# Solution 2: count the jumps
assert 625 == 5 * M
for k in range(200):
    assert f(7 + 25 * k) == 50 + 350 * k + 625 * k * k and 50 + 350 * k == 25 * (2 + 14 * k)
    assert f(18 + 25 * k) == 325 + 900 * k + 625 * k * k and 325 + 900 * k == 25 * (13 + 36 * k)
    assert (f(7 + 25 * k) % M == 0) == ((2 + 14 * k) % 5 == 0)
    assert (f(18 + 25 * k) % M == 0) == ((13 + 36 * k) % 5 == 0)
assert [2 + 14 * k for k in range(3)] == [2, 16, 30]
assert [13 + 36 * k for k in range(3)] == [13, 49, 85]
assert 18 + 2 * 25 == 68

# traps
assert f(7) == 50 and 50 % 25 == 0 and 50 % M
assert 43 == 18 + 25 and f(43) == 1850 == 74 * 25 and 74 % 5
assert f(68) == 4625 == 37 * M and 68 > 57
assert 118 == M - 7 and f(118) == 13925 == 557 * 25 and 557 % 5
assert all((f(n) % M == 0) == (f(M - n) % M == 0) for n in range(1, M))
assert 118**2 % M == 49 == 7**2 % M
assert all((M - n) ** 2 == M * (M - 2 * n) + n * n for n in range(1, M))
assert [c for c in choices if f(c) % M == 0] == [57, 68]

# variant: 289 = 17^2, answer 38 (parent's variant was 185 -> 43)
V = 289
assert V == 17 * 17 and [n for n in range(1, 18) if f(n) % 17 == 0] == [4, 13]
vl = [n for n in range(1, 39) if n % 17 in (4, 13)]
assert vl == [4, 13, 21, 30, 38] and 38 == 4 + 2 * 17
assert [f(n) for n in vl] == [17, 170, 442, 901, 1445]
assert [f(n) // 17 for n in vl] == [1, 10, 26, 53, 85] and 85 == 5 * 17
assert min(n for n in range(1, V + 1) if f(n) % V == 0) == 38

# script shape
sc = json.loads((HERE / 'narration.json').read_text())['scenes']
n_lines = sum(len(s['lines']) for s in sc)
assert n_lines <= 58
print(f'all checks pass: answer 57 (C), variant 38, {n_lines} lines')
