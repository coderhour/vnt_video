"""Checks every number in 2026-12-24-fifty-factorial-seven-zeros. Run from anywhere: python3 verify.py"""
import json
from math import factorial
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def zeros(n, b):
    """Trailing zeros of n in base b, by dividing (brute force)."""
    k = 0
    while n % b == 0:
        n //= b
        k += 1
    return k


F = factorial(50)
Z = {b: zeros(F, b) for b in range(2, 201)}

# Answer
assert min(b for b in Z if Z[b] == 7) == 27
CHOICES = [7, 25, 27, 54, 64]
assert [Z[b] for b in CHOICES] == [8, 6, 7, 7, 7]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    d = json.loads(bank.read_text())
    q = next(x for x in (d if isinstance(d, list) else d["questions"]) if x["id"] == "c2-072")
    assert q["correct_index"] == 2 and [int(c[2:-2]) for c in q["choices"]] == CHOICES

# Intro, warm-up
assert Z[10] == 12 and Z[2] == 47
assert 12 == 3 * 2 * 2 == int("1100", 2) and zeros(12, 2) == 2 and zeros(600, 10) == 2

# Prime supply of 50!
assert (25 + 12 + 6 + 3 + 1, 16 + 5 + 1, 10 + 2, 7 + 1) == (47, 22, 12, 8) == tuple(Z[p] for p in (2, 3, 5, 7))
assert Z[11] == 4
primes = [p for p in range(2, 201) if all(p % i for i in range(2, p))]
assert max(Z[p] for p in primes if p >= 13) == 3

# Solution 1: bases 2..26 split into groups
big = [b for b in range(2, 27) if any(b % p == 0 for p in primes if p >= 11)]
assert big == [11, 13, 17, 19, 22, 23, 26] and max(Z[b] for b in big) == 4
assert [b for b in range(2, 27) if b % 7 == 0] == [7, 14, 21] and {Z[b] for b in (7, 14, 21)} == {8}
assert [b for b in range(2, 27) if b % 5 == 0] == [5, 10, 15, 20, 25]
assert {Z[b] for b in (5, 10, 15, 20)} == {12} and Z[25] == 6 and 47 // 2 == 23
rest = [b for b in range(2, 27) if b not in big and b % 7 and b % 5]
assert {b: Z[b] for b in rest} == {2: 47, 3: 22, 4: 23, 6: 22, 8: 15, 9: 11, 12: 22, 16: 11, 18: 11, 24: 15}
assert 22 // 2 == 11 and divmod(22, 3) == (7, 1)

# Solution 2: 54 -> 27, and prime powers with exactly 7 zeros
assert 54 == 2 * 27 and 47 // 1 == 47
assert [b for p in primes for a in range(1, 48) for b in [p**a] if zeros(F, b) == 7] == [64, 27]
assert (47 // 5, 47 // 6) == (9, 7) and (12 // 2, 8 // 2) == (6, 4)


def pieces(b):
    out = []
    for p in primes:
        q = 1
        while b % p == 0:
            b //= p
            q *= p
        if q > 1:
            out.append(q)
    return out


for b in Z:  # keeping only the piece that runs out first keeps the zeros and never grows the base
    piece = min(pieces(b), key=lambda q: Z.get(q) if q in Z else zeros(F, q))
    assert piece <= b and Z[piece] == Z[b]

# Variant: 30!, exactly 3 zeros
G = factorial(30)
assert (15 + 7 + 3 + 1, 10 + 3 + 1, 6 + 1, 4, 2) == (26, 14, 7, 4, 2) == tuple(zeros(G, p) for p in (2, 3, 5, 7, 11))
assert max(zeros(G, p) for p in primes if p >= 11) == 2
assert min(b for b in range(2, 500) if zeros(G, b) == 3) == 25
assert min(2**a for a in range(1, 27) if zeros(G, 2**a) == 3) == 2**7 == 128
assert min(3**a for a in range(1, 15) if zeros(G, 3**a) == 3) == 3**4 == 81
assert (26 // 6, 26 // 7, 14 // 3, 14 // 4, 7 // 2, 4 // 2) == (4, 3, 4, 3, 3, 2)

# Script
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
assert sum(len(s["lines"]) for s in scenes) <= 60
print("all checks pass; answer 27 (choice C), variant 25")
