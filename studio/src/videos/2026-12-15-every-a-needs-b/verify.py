"""verify.py for 2026-12-15-every-a-needs-b (amc_practice_amc10_mock_test_template:c2-112).
Words over {A,B,C}: every A immediately followed by B, every C immediately after a B."""
from itertools import product
from math import comb

def ok(w):
    n = len(w)
    for i, ch in enumerate(w):
        if ch == 'A' and not (i + 1 < n and w[i + 1] == 'B'):
            return False
        if ch == 'C' and not (i > 0 and w[i - 1] == 'B'):
            return False
    return True

def brute(n, test=ok):
    return sum(1 for w in product('ABC', repeat=n) if test(''.join(w)))

def words(n, test=ok):
    return [''.join(w) for w in product('ABC', repeat=n) if test(''.join(w))]

CHOICES = [595, 683, 1024, 1278, 2745]
CORRECT_INDEX = 3

# --- main answer (brute force)
assert brute(10) == 1278 == CHOICES[CORRECT_INDEX]

# --- alternative reading (bank review flagged 'ambiguous'): all three letters must appear -> 1101, not a choice
assert brute(10, lambda w: ok(w) and set(w) == set('ABC')) == 1101
assert 1101 not in CHOICES
# asked scene examples
assert ok('BABBCBBABB') and 'ABC' not in 'BABBCBBABB'  # intro + thumb word
assert ok('B' * 10) and ok('BABBC') and not ok('CB') and not ok('BA')

# --- Solution 1: pieces B, AB, BC, ABC; f(n) = f(n-1) + 2 f(n-2) + f(n-3)
f = [1, 1, 3]
for n in range(3, 12):
    f.append(f[n - 1] + 2 * f[n - 2] + f[n - 3])
assert f == [1, 1, 3, 6, 13, 28, 60, 129, 277, 595, 1278, 2745]
for n in range(0, 12):
    assert brute(n) == f[n], n
# unique split into pieces (greedy parse check: every valid word parses into exactly one tiling)
def tilings(w, pieces=('B', 'AB', 'BC', 'ABC')):
    if not w:
        return 1
    return sum(tilings(w[len(p):], pieces) for p in pieces if w.startswith(p))
for n in range(0, 9):
    for w in product('ABC', repeat=n):
        w = ''.join(w)
        assert tilings(w) == (1 if ok(w) else 0)
def parse(w, pieces=('ABC', 'AB', 'BC', 'B')):
    out = []
    while w:
        p = next(p for p in pieces if w.startswith(p) and (p != 'AB' or not w.startswith('ABC')))
        out.append(p); w = w[len(p):]
    return out
assert parse('BABBCBBABB') == ['B', 'AB', 'BC', 'B', 'B', 'AB', 'B']  # 7 pieces (sol1-teams)
# starting values as spoken
assert words(1) == ['B']
assert sorted(words(2)) == sorted(['BB', 'AB', 'BC'])
assert sorted(words(3)) == sorted(['BBB', 'ABB', 'BAB', 'BBC', 'BCB', 'ABC'])  # "exactly six"
# run lines as spoken
assert 3 + 2 + 1 == 6 == f[3]          # f3 = f2 + 2 f1 + f0
assert 6 + 6 + 1 == 13 == f[4]         # f4 = f3 + 2 f2 + f1
assert 13 + 12 + 3 == 28 == f[5]
assert (f[6], f[7], f[8]) == (60, 129, 277)
assert f[9] == 595
assert 2 * 277 == 554 and 595 + 554 + 129 == 1278

# --- Solution 2: k B's -> 2k seats (A before, C after each B), choose 10-k of them
terms = {k: comb(2 * k, 10 - k) for k in range(0, 11) if 10 - k <= 2 * k}
assert min(terms) == 4
assert 2 * 3 == 6 and 10 - 3 == 7 and 7 > 6  # three B's: six seats, need seven letters
assert terms == {4: 28, 5: 252, 6: 495, 7: 364, 8: 120, 9: 18, 10: 1}
assert comb(8, 6) == 28 and comb(10, 5) == 252 and comb(12, 4) == 495
assert comb(14, 3) == 364 and comb(16, 2) == 120 and comb(18, 1) == 18 and comb(20, 0) == 1
assert sum(terms.values()) == 1278
# brute force per number of B's
for k, v in terms.items():
    assert sum(1 for w in words(10) if w.count('B') == k) == v

# --- Traps
# 683: only pieces B, AB, BC (forget ABC): g(n) = g(n-1) + 2 g(n-2)
g = [1, 1]
for n in range(2, 11):
    g.append(g[n - 1] + 2 * g[n - 2])
assert g == [1, 1, 3, 5, 11, 21, 43, 85, 171, 341, 683]
assert brute(10, lambda w: ok(w) and 'ABC' not in w) == 683
# 595 = nine letters, 2745 = eleven letters (brute force)
assert brute(9) == 595
assert brute(11) == 2745
assert 1278 + 2 * 595 + 277 == 2745
# 1024 = two to the tenth
assert 2 ** 10 == 1024

# --- Variant: 8 letters, every A right before a B, every C right before an A -> pieces B, AB, CAB
def ok_v(w):
    n = len(w)
    for i, ch in enumerate(w):
        if ch == 'A' and not (i + 1 < n and w[i + 1] == 'B'):
            return False
        if ch == 'C' and not (i + 1 < n and w[i + 1] == 'A'):
            return False
    return True
h = [1, 1, 2]
for n in range(3, 9):
    h.append(h[n - 1] + h[n - 2] + h[n - 3])
assert h == [1, 1, 2, 4, 7, 13, 24, 44, 81]
for n in range(0, 9):
    assert brute(n, ok_v) == h[n]
assert sorted(words(2, ok_v)) == ['AB', 'BB']
VARIANT = 81
assert brute(8, ok_v) == VARIANT
# variant answer must not appear in any number shown before its pause
shown_before = set(f[:11]) | set(g) | set(terms.values()) | set(CHOICES) | {554, 2 ** 10}
assert VARIANT not in shown_before

print('all checks pass: answer 1278 (index 3), variant 81')
