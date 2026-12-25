"""7^2026: repeated digit sum."""
import json, math, re
_b, _q = "amc_practice_amc8_number_theory_template:c1-042".split(":")
Q = next(q for q in json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{_b}.json"))["questions"] if q["id"] == _q)
CH = [int(re.search(r"\d+", c)[0]) for c in Q["choices"]]
ANS = CH[Q["correct_index"]]
import sys
sys.set_int_max_str_digits(0)
def once(n): return sum(map(int, str(n)))
def chain(n):
    c = [n]
    while c[-1] > 9: c.append(once(c[-1]))
    return c
N = 7**2026
root = chain(N)[-1]
assert root == 7 == ANS and Q["correct_index"] == 2 and CH == [1, 4, 7, 8, 9]
assert 1700 < len(str(N)) < 1800
assert chain(86) == [86, 14, 5]
# spoken chains
assert [chain(7**k) for k in (1, 2, 3, 4)] == [[7], [49, 13, 4], [343, 10, 1], [2401, 7]]
loop = [chain(7**k)[-1] for k in range(1, 301)]
assert loop == [7, 4, 1] * 100
assert all(once(n) % 9 == n % 9 for n in range(1, 20000)) and once(N) % 9 == N % 9 and all((10**k) % 9 == 1 for k in range(1, 50))
assert divmod(2026, 3) == (675, 1) and 343 == 9*38 + 1
assert pow(343, 675, 9) == 1 and [d for d in range(1, 10) if d % 9 == N % 9] == [7]
# traps
assert chain(7**2025)[-1] == CH[0] and chain(7**2)[-1] == CH[1] and N % 10 == CH[4] and N % 3 != 0 and 8 not in loop and 9 not in loop
# variant 2^75
pw = [(2**k, chain(2**k)[-1]) for k in range(1, 8)]
assert pw == [(2, 2), (4, 4), (8, 8), (16, 7), (32, 5), (64, 1), (128, 2)]
assert divmod(75, 6) == (12, 3) and chain(2**75)[-1] == 8 == pw[2][1]
assert all(7**k % 9 for k in range(1, 400))      # a power of 7 is never a multiple of 9
print("OK: 7 (index 2), variant 8; digits of 7^2026:", len(str(N)), "chain:", chain(N)[1:])
