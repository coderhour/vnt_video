"""Verification for amc_practice_amc10_number_theory_template:c4-058.
For how many integers x, 0 <= x <= 999, is x^3 - x^2 divisible by 1000?  Choices 4, 6, 9, 12, 18 (correct E = 18).
Variant: x^3 + x^2 divisible by 400, 0 <= x <= 399 -> 30.
Run: python3 verify.py (asserts everything spoken or shown)."""
import json, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[3] / '.claude/skills/math-explainer/scripts'))
from tts import caption

def f(x):
    return x ** 3 - x ** 2

def passing(mod, g=f):
    return [r for r in range(mod) if g(r) % mod == 0]

good = [x for x in range(1000) if f(x) % 1000 == 0]
choices = [4, 6, 9, 12, 18]
assert len(good) == 18 and choices.index(18) == 4  # bank correct_index

# --- intro / asked / factor / split ---
assert 376 ** 3 == 53157376 and 376 ** 2 == 141376 and f(376) == 53016000 == 53016 * 1000
assert f(0) == 0 and 0 in good
assert all(f(x) == x ** 2 * (x - 1) for x in range(-50, 1000))
assert 10 ** 3 - 10 ** 2 == 900 == 100 * 9
assert 8 * 125 == 1000 and 2 ** 3 == 8 and 5 ** 3 == 125
assert all((m % 1000 == 0) == (m % 8 == 0 and m % 125 == 0) for m in range(100000))

# --- gates ---
def v(p, n):  # number of factors p in n > 0
    k = 0
    while n % p == 0:
        n //= p; k += 1
    return k
assert passing(8) == [0, 1, 4]
assert passing(125) == [0, 1, 25, 50, 75, 100]
for x in range(1000):
    assert (x % 2 == 0) != ((x - 1) % 2 == 0)
    assert not (x % 5 == 0 and (x - 1) % 5 == 0)
    assert (f(x) % 8 == 0) == (x % 8 == 1 if x % 2 else x % 4 == 0)
    assert (f(x) % 125 == 0) == (x % 125 == 1 if x % 5 else x % 25 == 0)
    if x:
        assert v(2, x * x) == 2 * v(2, x) and v(5, x * x) == 2 * v(5, x)

# --- Solution 1: two lists ---
A, B = list(range(0, 1000, 25)), list(range(1, 1000, 125))
assert len(A) == 40 and A[-1] == 975 and 25 == 3 * 8 + 1 and 40 == 5 * 8
assert [x % 8 for x in A] == list(range(8)) * 5
assert [x for x in A[:8] if x % 8 in (0, 1, 4)] == [0, 25, 100]
assert sum(x % 8 in (0, 1, 4) for x in A) == 15 == 5 * 3
assert B == [1, 126, 251, 376, 501, 626, 751, 876] and not set(A) & set(B)
assert [x % 8 for x in B] == [1, 6, 3, 0, 5, 2, 7, 4]
assert [x for x in B if x in good] == [1, 376, 876]
assert sorted(A + B) == [x for x in range(1000) if f(x) % 125 == 0]
assert 15 + 3 == 18

# --- Solution 2: fingerprints ---
prints = {(x % 8, x % 125) for x in range(1000)}
assert len(prints) == 1000 and (376 % 8, 376 % 125) == (0, 1)
assert {(x % 8, x % 125) for x in good} == {(a, b) for a in passing(8) for b in passing(125)}
assert 3 * 6 == 18

# --- traps: count of x whose remainders are in the wrong pass lists ---
def cnt(a, b):
    return sum(x % 8 in a and x % 125 in b for x in range(1000))
assert cnt((0, 1), passing(125)) == 12 == 2 * 6       # misses 4 at gate 8
assert 100 % 8 == 4 and f(100) == 990000 == 990 * 1000 and 100 in good
assert [r for r in range(125) if r % 125 == 0 or (r - 1) % 125 == 0] == [0, 1]
assert cnt((0, 1, 4), (0, 1)) == 6 == 3 * 2           # 125 | x instead of 125 | x^2
assert 25 ** 2 == 625 == 5 * 125
assert cnt((0, 1, 4), (0, 1, 25)) == 9 == 3 * 3       # finds 25, misses 50, 75, 100
assert cnt((0, 1), (0, 1)) == 4 == 2 * 2              # misses the square at both gates

# --- variant ---
def g(x):
    return x ** 3 + x ** 2
assert all(g(x) == x ** 2 * (x + 1) for x in range(400)) and 16 * 25 == 400
assert passing(16, g) == [0, 4, 8, 12, 15] == [r for r in range(16) if r % 4 == 0 or (r + 1) % 16 == 0]
assert passing(25, g) == [0, 5, 10, 15, 20, 24] == [r for r in range(25) if r % 5 == 0 or (r + 1) % 25 == 0]
assert sum(g(x) % 400 == 0 for x in range(400)) == 30 == 5 * 6

# --- script limits ---
lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 58, len(lines)
caps = [caption(l, True) for l in lines]
assert max(map(len, caps)) <= 95, [c for c in caps if len(c) > 95]
if '-v' in sys.argv:
    print('\n'.join(caps))
print('all checks pass:', len(good), good, 'variant 30, lines', len(lines))
