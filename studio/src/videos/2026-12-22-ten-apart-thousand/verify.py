"""Checks for 2026-12-22-ten-apart-thousand (amc_practice_amc10_mock_test_template:c3-034)."""
import json, subprocess

def v(p, x):
    if x == 0: return 99
    c = 0
    while x % p == 0: x //= p; c += 1
    return c

# --- brute force the question ---
good = [n for n in range(1, 501) if (n*n-1)*(n*n-11) % 1000 == 0]
assert len(good) == 40, len(good)
choices = [20, 40, 60, 80, 100]
q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
    "amc_practice_amc10_mock_test_template:c3-034"], capture_output=True, text=True, cwd="/home/brad/code/vnt_video").stdout)
assert q["correct_index"] == choices.index(40) == 1

# --- solution 1: twos and fives ---
for n in range(1, 501):
    a, b = n*n-1, n*n-11
    prod = a*b
    # twos: even n -> product odd; odd n -> n^2-1 multiple of 8
    if n % 2 == 0: assert prod % 2 == 1
    else: assert a % 8 == 0
    # the two factors differ by ten: 5 | one <=> 5 | other, never both multiples of 25
    assert a - b == 10
    assert (a % 5 == 0) == (b % 5 == 0)
    assert not (a % 25 == 0 and b % 25 == 0) or a == 0
    # 5 | factors <=> n ends in 1,4,6,9 (n = +-1 mod 5)
    assert (a % 5 == 0) == (n % 5 in (1, 4))
    # 125 | product <=> 25 | a or 25 | b
    assert (prod % 125 == 0) == (a % 25 == 0 or b % 25 == 0)
    # n^2-11 and n^2-36 differ by 25
    assert (b % 25 == 0) == ((n-6)*(n+6) % 25 == 0)
assert [r for r in range(25) if (r*r-1) % 25 == 0] == [1, 24]
assert [r for r in range(25) if (r*r-11) % 25 == 0] == [6, 19]
# n-6 and n+6 differ by 12 -> not both multiples of 5; n-1, n+1 differ by 2 -> same
assert all(not ((n-6) % 5 == 0 and (n+6) % 5 == 0) for n in range(100))
block = [n for n in range(1, 51) if (n*n-1)*(n*n-11) % 1000 == 0]
assert block == [1, 19, 31, 49], block
assert all((n % 50) in (1, 19, 31, 49) for n in good) and 500 // 50 * 4 == 40
assert (1*1-1)*(1-11) == 0  # n = 1 gives zero, which counts

# --- solution 2: last two digits ---
for n in range(1, 501):
    if n % 2 == 1 and n % 10 in (1, 9):
        k = (n*n-1)//10
        assert (n*n-1)*(n*n-11) == 100*k*(k-1)
        assert k*(k-1) % 2 == 0
        tens = (n*n // 10) % 10
        assert k % 10 == tens
        assert ((n*n-1)*(n*n-11) % 1000 == 0) == (tens in (0, 1, 5, 6))
    elif n % 2 == 1:  # odd, ends in 3, 5, 7: no five at all
        assert (n*n-1)*(n*n-11) % 5 != 0
    assert (n*n) % 100 == ((n+50)**2) % 100 or n + 50 > 10**9
cands = [n for n in range(1, 50, 2) if n % 10 in (1, 9)]
assert cands == [1, 9, 11, 19, 21, 29, 31, 39, 41, 49]
ends = {n: n*n % 100 for n in cands}
assert ends == {1: 1, 9: 81, 11: 21, 19: 61, 21: 41, 29: 41, 31: 61, 39: 21, 41: 81, 49: 1}
assert [n for n in cands if (ends[n]//10) in (0, 1, 5, 6)] == [1, 19, 31, 49]
assert [n*n for n in (1, 19, 31, 49)] == [1, 361, 961, 2401]
assert [(n*n-1, n*n-11) for n in (19, 31, 49)] == [(360, 350), (960, 950), (2400, 2390)]

# --- traps ---
cnt = lambda f: sum(1 for n in range(1, 501) if f(n))
A = cnt(lambda n: n % 2 == 1 and n % 25 in (1, 24))                     # only n^2-1 case
assert A == 20
C = cnt(lambda n: n % 25 in (1, 24)) + cnt(lambda n: n % 2 == 1 and n % 25 in (6, 19))  # odd rule on one family only
assert C == 60
D = cnt(lambda n: n % 25 in (1, 6, 19, 24))                               # forget odd
assert D == 80
E = cnt(lambda n: n % 2 == 1 and n % 5 in (1, 4))                         # only 25 | product
assert E == 100 and all((n*n-1)*(n*n-11) % 200 == 0 for n in range(1, 501) if n % 2 and n % 5 in (1, 4))
# trap example n = 9: 80 * 70 only two fives
assert (81-1, 81-11) == (80, 70) and v(5, 80*70) == 2

# --- variant: (n^2-4)(n^2-14) divisible by 1000, 1 <= n <= 300 ---
vg = [n for n in range(1, 301) if (n*n-4)*(n*n-14) % 1000 == 0]
assert len(vg) == 24, len(vg)
for n in range(1, 301):
    a, b = n*n-4, n*n-14
    if n % 2: assert a*b % 2 == 1
    else: assert a % 4 == 0 and b % 2 == 0 and a*b % 8 == 0
    assert (b % 25 == 0) == ((n-8)*(n+8) % 25 == 0)   # 64 - 14 = 50
assert [r for r in range(25) if (r*r-4) % 25 == 0] == [2, 23]
assert [r for r in range(25) if (r*r-14) % 25 == 0] == [8, 17]
assert [n for n in range(1, 51) if (n*n-4)*(n*n-14) % 1000 == 0] == [2, 8, 42, 48]
assert 300 // 50 * 4 == 24
print("all checks pass: answer 40 (B), variant 24")
