"""verify.py for 2026-12-15-flip-doubles-tie (amc_practice_amc10_mock_test_template:c4-132)."""
from itertools import product
from math import comb

def hh(s): return sum(s[i] == s[i+1] == 'H' for i in range(len(s)-1))
def tt(s): return sum(s[i] == s[i+1] == 'T' for i in range(len(s)-1))
def switches(s): return sum(s[i] != s[i+1] for i in range(len(s)-1))
def runs(s, c):
    return sum(1 for i in range(len(s)) if s[i] == c and (i == 0 or s[i-1] != c))

def ties(n): return [''.join(p) for p in product('HT', repeat=n) if hh(''.join(p)) == tt(''.join(p))]

choices = [70, 112, 126, 140, 252]
T10 = ties(10)
assert len(T10) == 140 == choices[3]          # answer D (index 3)
# intro: alternating string ties at zero
alt = 'HTHTHTHTHT'
assert hh(alt) == 0 == tt(alt)
# asked: three heads in a row hold two doubles
assert hh('HHH') == 2
# sol1: 9 neighbor pairs, each HH/TT/switch; tie -> odd switches -> ends differ
for s in (''.join(p) for p in product('HT', repeat=10)):
    assert hh(s) + tt(s) + switches(s) == 9
    assert (switches(s) % 2 == 1) == (s[0] != s[-1])
    assert hh(s) == s.count('H') - runs(s, 'H')     # doubles = heads - head runs
    assert tt(s) == s.count('T') - runs(s, 'T')
    if s[0] != s[-1]:
        assert runs(s, 'H') == runs(s, 'T')
    # hand count: 2h = 2HH + S + heads at ends
    eh = (s[0] == 'H') + (s[-1] == 'H'); et = 2 - eh
    assert 2*s.count('H') == 2*hh(s) + switches(s) + eh
    assert 2*s.count('T') == 2*tt(s) + switches(s) + et
for s in T10:
    assert switches(s) % 2 == 1 and s[0] != s[-1] and s.count('H') == 5
# converse: five each + different ends always ties
five = [''.join(p) for p in product('HT', repeat=10) if ''.join(p).count('H') == 5]
assert len(five) == 252
diff = [s for s in five if s[0] != s[-1]]
assert set(diff) == set(T10)
assert hh('HHHH') == 3                              # run of four heads holds three
assert comb(8, 4) == 70 and 70 + 70 == 140
assert len([s for s in diff if s[0] == 'H']) == 70  # starts H ends T
# traps
assert len(five) == 252                             # E
ex = 'H' + 'T'*5 + 'H'*4                            # heads, five tails, four heads
assert len(ex) == 10 and ex.count('H') == 5 and hh(ex) == 3 and tt(ex) == 4
same = [s for s in five if s[0] == s[-1]]
assert len(same) == 112 == 252 - 140                # B
assert all(hh(s) != tt(s) for s in same)            # those never tie
assert 252 // 2 == 126                              # C
assert 70 == choices[0]                             # A: only H...T
# variant: 8 flips
T8 = ties(8)
assert comb(6, 3) == 20 and 2 * 20 == 40 == len(T8)
assert all(s.count('H') == 4 and s[0] != s[-1] for s in T8)
print('OK: answer 140 (D), variant 40')

# ambiguity check: non-overlapping (greedy) counting of HH / TT
def greedy(s, c):
    n = i = 0
    while i < len(s) - 1:
        if s[i] == s[i+1] == c: n += 1; i += 2
        else: i += 1
    return n
g = sum(1 for p in product('HT', repeat=10) if greedy(''.join(p), 'H') == greedy(''.join(p), 'T'))
print('non-overlapping reading gives', g)
assert g not in choices
# new runs example: a run of three tails holds two double tails
assert tt('TTT') == 2
# brief examples
ex1 = 'HHTTTHTHHT'
assert (hh(ex1), tt(ex1), switches(ex1), runs(ex1,'H'), runs(ex1,'T')) == (2, 2, 5, 3, 3)
ex2 = 'HTTHHT'  # hands demo: 2h = 2HH + S + heads ends
assert 2*ex2.count('H') == 2*hh(ex2) + switches(ex2) + 1
print('examples OK')
