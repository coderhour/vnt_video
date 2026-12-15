"""verify.py for 2026-12-14-flip-still-by-four (amc_practice_amc8_mixed_template:c1-305).
Three-digit number, digit sum 15, number and its reversal both divisible by 4. How many? Answer 3 (choice B, index 1)."""
import json, subprocess, sys

CHOICES = [2, 3, 4, 5, 6]
CORRECT_INDEX = 1
ds = lambda n: sum(map(int, str(n)))
rev = lambda n: int(str(n)[::-1])

def solve(s, allow_trailing_zero=True):
    out = []
    for n in range(100, 1000):
        if ds(n) != s or n % 4 or rev(n) % 4:
            continue
        if not allow_trailing_zero and n % 10 == 0:
            continue
        out.append(n)
    return out

# --- main answer (brute force) ---
sols = solve(15)
assert sols == [276, 636, 672], sols
assert CHOICES[CORRECT_INDEX] == len(sols) == 3
# no ambiguity from a trailing zero (a reversal like 078): no such number qualifies either way
assert solve(15, allow_trailing_zero=False) == sols
assert all(n % 10 != 0 for n in sols)

# --- hook / asked: 236 -> 632, both multiples of 4, digit sum 11 ---
assert rev(236) == 632 and 236 % 4 == 0 and 632 % 4 == 0 and ds(236) == 11
assert 236 == 4 * 59 and 632 == 4 * 158

# --- solution 1 claims ---
assert 100 == 4 * 25                                 # hundreds never matter
for n in range(100, 1000):                           # only the last two digits decide
    assert (n % 4 == 0) == ((n % 100) % 4 == 0)
# both endings even -> first and last digits even; sum 15 odd -> middle odd
for n in sols + solve(15):
    a, b, c = map(int, str(n))
    assert a % 2 == 0 and c % 2 == 0 and b % 2 == 1
assert 70 == 4 * 17 + 2 and 72 == 4 * 18 and 76 == 4 * 19
# with an odd tens digit, the ones digit must be 2 or 6 (never 0, 4, 8)
for t in (1, 3, 5, 7, 9):
    assert [u for u in range(10) if (10 * t + u) % 4 == 0] == [2, 6]
# four outer pairs, middle = 15 - first - last
pairs = {(a, c): 15 - a - c for a in (2, 6) for c in (2, 6)}
assert pairs == {(2, 2): 11, (2, 6): 7, (6, 2): 7, (6, 6): 3}
built = sorted(100 * a + 10 * b + c for (a, c), b in pairs.items() if 0 <= b <= 9)
assert built == sols
assert rev(276) == 672 and rev(636) == 636
assert 76 % 4 == 0 and 72 % 4 == 0 and 36 == 4 * 9

# --- solution 2: start from the middle ---
middles = [1, 3, 5, 7, 9]
assert [15 - b for b in middles] == [14, 12, 10, 8, 6]
end_sums = sorted({a + c for a in (2, 6) for c in (2, 6)})
assert end_sums == [4, 8, 12]
hits = {b: [(a, c) for a in (2, 6) for c in (2, 6) if a + c == 15 - b] for b in middles}
assert hits == {1: [], 3: [(6, 6)], 5: [], 7: [(2, 6), (6, 2)], 9: []}
assert sum(map(len, hits.values())) == 3

# --- traps (as spoken) ---
# A (2): throw out 636 because it flips into itself (bank choice note: equal outer digits)
assert len([n for n in sols if rev(n) != n]) == 2
# C (4): count all four outer pairs without checking the middle
assert len(pairs) == 4 and pairs[(2, 2)] == 11 > 9
# E (6): count each number and its flip separately: three times two
assert 3 * 2 == 6 and set(rev(n) for n in sols) == set(sols)
# D (5): would need two more numbers; brute force shows exactly 3 exist
assert 5 - 3 == 2

# --- variant: digit sum 13 ---
v = solve(13)
assert v == [256, 292, 616, 652], v
assert len(v) == 4
vm = {a + c: 13 - (a + c) for a in (2, 6) for c in (2, 6)}
assert vm == {4: 9, 8: 5, 12: 1}
assert all(13 % 2 == 1 for _ in [0])

# --- narration: answer numbers never spoken before their reveal lines ---
nar = json.load(open(__file__.replace('verify.py', 'narration.json')))
lines = [(s['id'], l) for s in nar['scenes'] for l in s['lines']]
texts = [l for _, l in lines]
ri = texts.index('Three! Choice B.')
vi = texts.index('Four!')
for t in texts[:ri]:
    for w in ('Three!', 'three numbers', 'three in all'):
        assert w.lower() not in t.lower(), t
vs = [i for i, (sid, _) in enumerate(lines) if sid == 'variant'][0]
for t in texts[vs:vi]:
    assert 'four numbers' not in t.lower() and 'Four!' not in t, t
assert 'Vantee' not in ' '.join(t for t in texts if t != "Hi, I'm Vantee.")
assert texts[0] != "Hi, I'm Vantee."
print('lines:', len(texts))
assert 46 <= len(texts) <= 50
print('all checks pass: answer', sols, '-> 3 (B); variant', v, '-> 4')
