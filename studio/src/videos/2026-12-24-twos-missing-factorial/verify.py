"""Checks every number in the video. Run: python3 verify.py (any directory)."""
import json
from itertools import combinations
from math import factorial
from pathlib import Path

HERE = Path(__file__).resolve().parent
twos = lambda m: (m & -m).bit_length() - 1          # factors of 2 in m
short = lambda n: n - twos(factorial(n))            # how many twos n! is short of n
count = lambda top: sum(factorial(n) % 2 ** (n - 2) == 0 for n in range(2, top + 1))

# the question, straight from its wording
assert count(100) == 27
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == "c4-119":
                return x
            x = list(x.values())
        return next((r for v in x if (r := find(v))), None) if isinstance(x, list) else None
    q = find(json.loads(bank.read_text()))
    assert "27" in q["choices"][q["correct_index"]]

# examples on screen
assert twos(factorial(100)) == 97 and 64 + 32 + 4 == 100
assert factorial(6) == 720 == 16 * 45 and twos(720) == 4 == 6 - 2
assert [12 // 2, 12 // 4, 12 // 8] == [6, 3, 1] and twos(factorial(12)) == 10
assert twos(factorial(8)) == 7 == 4 + 2 + 1 and twos(factorial(4)) == 3 == 2 + 1
assert [13 // 2, 13 // 4, 13 // 8] == [6, 3, 1] and short(13) == 3 and 13 == 8 + 4 + 1
assert factorial(6) == 2 * 4 * 6 * 15 and 2 * 4 * 6 == 2 ** 3 * factorial(3)

# solution 1: shortage = number of blocks (ones in base 2)
assert all(short(n) == bin(n).count("1") for n in range(1, 301))
powers = [2 ** k for k in range(1, 7)]
pairs = [a + b for a, b in combinations([1] + powers, 2)]
assert len(powers) == 6 and len(pairs) == len(set(pairs)) == 21 == 7 * 6 // 2
assert max(pairs) == 96 and not set(pairs) & set(powers)
assert sorted(powers + pairs) == [n for n in range(2, 101) if short(n) <= 2]

# solution 2: odd step +1, doubling keeps the shortage
assert all(short(2 * n) == short(n) and short(2 * n + 1) == short(n) + 1 for n in range(1, 151))
rows = [[s * 2 ** k for k in range(7) if s * 2 ** k <= 100] for s in (3, 5, 9, 17, 33, 65)]
assert [len(r) for r in rows] == [6, 5, 4, 3, 2, 1]
assert sorted(sum(rows, [])) == sorted(pairs)

# traps: A 6, B 21, D 28 (n = 1 let in), E 34 (powers of 2 counted twice)
assert len(powers) == 6 and len(pairs) == 21 and 21 + 7 == 28 and short(1) == 1 and 28 + 6 == 34

# variant: 2 <= n <= 40
vp = [2, 4, 8, 16, 32]
vpairs = [a + b for a, b in combinations([1] + vp, 2)]
assert len(vpairs) == 15 and [p for p in vpairs if p > 40] == [48] and 32 + 8 == 40
assert count(40) == 19 == 5 + 14

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("all checks passed:", len(lines), "lines; answer 27 (C); variant 19")
