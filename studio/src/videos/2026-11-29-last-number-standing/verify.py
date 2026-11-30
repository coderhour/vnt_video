"""Verify amc_practice_amc8_number_theory_template:c1-871 (board 1..8, erase two, write |a-b|).

Run: python3 studio/src/videos/2026-11-29-last-number-standing/verify.py
"""
from functools import lru_cache

CHOICES = [4, 5, 8, 9, 18]
CORRECT_INDEX = 1


@lru_cache(maxsize=None)
def finals(board):
    """All possible last numbers from a sorted tuple board (brute force over every move)."""
    if len(board) == 1:
        return frozenset(board)
    out = set()
    n = len(board)
    for i in range(n):
        for j in range(i + 1, n):
            rest = list(board[:i] + board[i + 1:j] + board[j + 1:])
            rest.append(abs(board[i] - board[j]))
            out |= finals(tuple(sorted(rest)))
    return frozenset(out)


def play(board, moves):
    """Play the spoken moves (a, b) = erase a and b, write |a-b|; return the last number."""
    b = list(board)
    for x, y in moves:
        b.remove(x)
        b.remove(y)
        b.append(abs(x - y))
    assert len(b) == 1, b
    return b[0]


# --- Main question -------------------------------------------------------------
main = finals(tuple(range(1, 9)))
assert sorted(main) == [0, 2, 4, 6, 8], sorted(main)
assert CHOICES[CORRECT_INDEX] == len(main) == 5

# Solution 1: invariant. Total 36; erasing 7 and 3 (spoken example): loses 10, gains 4 -> 30, drop 6 = 2*3.
assert sum(range(1, 9)) == 36
assert 7 + 3 == 10 and 7 - 3 == 4 and 36 - 10 + 4 == 30 and 36 - 30 == 6 == 2 * 3
# Every move drops the total by twice the smaller number (even), including equal numbers.
for a in range(0, 9):
    for b in range(0, a + 1):
        assert (a + b) - (a - b) == 2 * b
        assert 0 <= a - b <= a <= 8  # never passes 8
candidates = [k for k in range(0, 9) if k % 2 == 0]
assert candidates == [0, 2, 4, 6, 8]

# Build zero: 2-1, 4-3, 6-5, 8-7 -> four ones; 1-1, 1-1 -> two zeros; 0-0 -> 0.
assert play(range(1, 9), [(2, 1), (4, 3), (6, 5), (8, 7), (1, 1), (1, 1), (0, 0)]) == 0

# Set the target k aside; the other numbers except 1 pair into neighbours, giving three ones + the 1 -> 0; k - 0 = k.
for k in (2, 4, 6, 8):
    rest = [x for x in range(2, 9) if x != k]
    pairs = [(rest[i + 1], rest[i]) for i in range(0, 6, 2)]
    assert all(p - q == 1 for p, q in pairs), (k, pairs)  # neat neighbour pairs
    assert play(range(1, 9), pairs + [(1, 1), (1, 1), (0, 0), (k, 0)]) == k
# Spoken example k = 6: rest 1,2,3,4,5,7,8; pairs 3-2, 5-4, 8-7.
assert [x for x in range(1, 9) if x != 6] == [1, 2, 3, 4, 5, 7, 8]
assert play(range(1, 9), [(3, 2), (5, 4), (8, 7), (1, 1), (1, 1), (0, 0), (6, 0)]) == 6

# Solution 2: the last number is +-1 +-2 ... +-8 (each once). Check every reachable final is such a sum,
# all plus = 36, flipping +5 to -5 drops 10, and every sign pattern is even.
from itertools import product
signed = {sum(s * x for s, x in zip(signs, range(1, 9))) for signs in product((1, -1), repeat=8)}
assert all(v % 2 == 0 for v in signed)
assert all(f in signed for f in main)
assert 36 - 2 * 5 == 26 and 2 * 5 == 10

# --- Traps (as spoken) ----------------------------------------------------------
assert len([2, 4, 6, 8]) == 4 == CHOICES[0]          # A: evens 2..8, forgets zero
assert len(range(1, 9)) == 8 == CHOICES[2]           # C: every number 1..8
assert len(range(0, 9)) == 9 == CHOICES[3]           # D: 0..8
assert 7 not in main and all(f % 2 == 0 for f in main)  # a final seven never happens
assert 36 // 2 == 18 == CHOICES[4]                   # E: half the total
assert len(range(0, 9)) < 18                         # results live in 0..8: no room for 18

# --- Variant: board 1..6 --------------------------------------------------------
var = finals(tuple(range(1, 7)))
assert sum(range(1, 7)) == 21
assert sorted(var) == [1, 3, 5] and len(var) == 3
# five: 6-1=5, 3-2=1, 5-4=1, 1-1=0, 5-0=5
assert play(range(1, 7), [(6, 1), (3, 2), (5, 4), (1, 1), (5, 0)]) == 5
# three: 6-3=3, 5-4=1, 2-1=1, 1-1=0, 3-0=3
assert play(range(1, 7), [(6, 3), (5, 4), (2, 1), (1, 1), (3, 0)]) == 3
# one: 2-1, 4-3, 6-5 -> three ones; 1-1=0; 1-0=1
assert play(range(1, 7), [(2, 1), (4, 3), (6, 5), (1, 1), (1, 0)]) == 1

print("main finals:", sorted(main), "->", len(main), "| variant finals:", sorted(var), "->", len(var))
print("ALL CHECKS PASS")
