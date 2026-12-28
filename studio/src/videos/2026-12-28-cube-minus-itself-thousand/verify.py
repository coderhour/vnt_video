"""Verification for amc_practice_amc10_mixed_template:c4-069.
For how many integers n, 1 <= n <= 1000, is n^3 - n divisible by 1000?  Choices 6, 12, 15, 24, 30 (correct C = 15).
Variant: n^3 - 4n divisible by 200, 1 <= n <= 200 -> 12.
Run: python3 verify.py (asserts everything spoken or shown)."""
import json, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[3] / '.claude/skills/math-explainer/scripts'))
from tts import caption

def f(n):
    return n ** 3 - n

def passing(mod, g=f):
    return [r for r in range(mod) if g(r) % mod == 0]

N = range(1, 1001)
good = [n for n in N if f(n) % 1000 == 0]
choices = [6, 12, 15, 24, 30]
assert len(good) == 15 and choices.index(15) == 2  # bank correct_index

# --- intro / asked / factor / split ---
assert 499 ** 3 == 124251499 and f(499) == 124251000 == 124251 * 1000 and 499 in good
assert f(1) == 0 and 1 in good
assert all(f(n) == n * (n ** 2 - 1) == (n - 1) * n * (n + 1) for n in range(-50, 1001))
assert f(4) == 64 - 4 == 60 == 3 * 4 * 5
assert 8 * 125 == 1000 and 2 ** 3 == 8 and 5 ** 3 == 125
assert all((m % 1000 == 0) == (m % 8 == 0 and m % 125 == 0) for m in range(100000))

# --- gates ---
assert passing(8) == [0, 1, 3, 5, 7]
assert passing(125) == [0, 1, 124]
for n in N:
    assert sum((n + d) % 5 == 0 for d in (-1, 0, 1)) <= 1
    assert (f(n) % 125 == 0) == any((n + d) % 125 == 0 for d in (-1, 0, 1))
    assert (f(n) % 8 == 0) == (n % 2 == 1 or n % 8 == 0)
    if n % 2:
        assert sorted(((n - 1) % 4, (n + 1) % 4)) == [0, 2]  # one is a multiple of 4, the other only even

# --- Solution 1: the list ---
M = list(range(125, 1001, 125))
assert len(M) == 8
near = sorted({m + d for m in M for d in (-1, 0, 1)} - {1001} | {1})
assert near == [n for n in N if f(n) % 125 == 0] and len(near) == 24
odd, even = [n for n in near if n % 2], [n for n in near if n % 2 == 0]
assert odd == [1, 125, 249, 251, 375, 499, 501, 625, 749, 751, 875, 999]
assert even == [124, 126, 250, 374, 376, 500, 624, 626, 750, 874, 876, 1000]
assert [n % 8 for n in even] == [4, 6, 2, 6, 0, 4, 0, 2, 6, 2, 4, 0]
assert [n for n in even if n % 8 == 0] == [376, 624, 1000]
assert sorted(odd + [376, 624, 1000]) == good and 12 + 3 == 15

# --- Solution 2: fingerprints ---
prints = {(n % 8, n % 125) for n in N}
assert len(prints) == 1000 and (376 % 8, 376 % 125) == (0, 1)
assert {(n % 8, n % 125) for n in good} == {(a, b) for a in passing(8) for b in passing(125)}
assert 5 * 3 == 15

# --- traps ---
def cnt(a):  # wrong pass list at gate 8, right one at gate 125
    return sum(n % 8 in a and n % 125 in (0, 1, 124) for n in N)
assert cnt((1, 3, 5, 7)) == 12 == 4 * 3
assert 376 == 47 * 8 and 376 in good and f(376) == 375 * 376 * 377 == 53157000
assert cnt((1, 7)) == 6 == 2 * 3
assert 125 % 8 == 5 and 125 in good and 124 == 4 * 31 and 126 == 2 * 63
assert cnt(range(8)) == 24 == 8 * 3
assert 250 == 2 * 125 and f(250) % 125 == 0 and f(250) % 8 != 0 and 250 not in good
assert sum(f(n) % 1000 == 0 for n in range(1, 2001)) == 30

# --- variant ---
def g(n):
    return n ** 3 - 4 * n
assert all(g(n) == (n - 2) * n * (n + 2) for n in range(-10, 201)) and 8 * 25 == 200
assert passing(8, g) == [0, 2, 4, 6] and passing(25, g) == [0, 2, 23]
assert all(sum((n + d) % 5 == 0 for d in (-2, 0, 2)) <= 1 for n in range(1, 201))
assert sum(g(n) % 200 == 0 for n in range(1, 201)) == 12 == 4 * 3

# --- script limits ---
lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 58, len(lines)
caps = [caption(l, True) for l in lines]
if '-v' in sys.argv:
    print('\n'.join(caps))
assert max(map(len, caps)) <= 95, [c for c in caps if len(c) > 95]
print('all checks pass:', len(good), good, 'variant 12, lines', len(lines))
