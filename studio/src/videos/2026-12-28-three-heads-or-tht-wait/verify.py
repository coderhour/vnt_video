"""Verify c2-045: flip a fair coin until HHH or THT. Expected flips = 35/6 (choice C, index 2).
Variant: until HHH or HTT -> 28/5. Every number in narration.json is checked here."""
import json
from fractions import Fraction as Fr
from itertools import product
from pathlib import Path

half = Fr(1, 2)

def expect(pats, start='', N=400):
    """Average number of FURTHER flips when `start` is what has been flipped so far (exact DP, truncated at N)."""
    dist, E = {start[-2:]: Fr(1)}, Fr(0)
    for n in range(1, N + 1):
        nd = {}
        for k, p in dist.items():
            for c in 'HT':
                s = k + c
                if s in pats: E += n * p * half
                else: nd[s[-2:]] = nd.get(s[-2:], 0) + p * half
        dist = nd
    assert sum(dist.values()) < Fr(1, 10 ** 12)
    return float(E)

def brute(pats, n=16):
    """Sum of P(still going after k flips), k < n, by listing sequences: a lower bound that matches the DP's partial sum."""
    return sum(Fr(sum(not any(''.join(s)[i:i+3] in pats for i in range(k - 2)) for s in product('HT', repeat=k)), 2 ** k)
               for k in range(n))

def alive_sum(pats, n=16):
    dist, tot = {'': Fr(1)}, Fr(0)
    for _ in range(n):
        tot += sum(dist.values()); nd = {}
        for k, p in dist.items():
            for c in 'HT':
                if k + c not in pats: nd[(k + c)[-2:]] = nd.get((k + c)[-2:], 0) + p * half
        dist = nd
    return tot

near = lambda a, b: abs(a - float(b)) < 1e-9

PATS, VP = {'HHH', 'THT'}, {'HHH', 'HTT'}
for P in (PATS, VP): assert brute(P) == alive_sum(P)

# Solution 1: F start, w first heads, x tails, y tails-heads, z heads-heads
F, w, x, y, z = Fr(35, 6), Fr(5), Fr(14, 3), Fr(8, 3), Fr(10, 3)
assert x == 1 + x / 2 + y / 2 and y == 1 + z / 2 and z == 1 + x / 2
assert w == 1 + z / 2 + x / 2 and F == 1 + w / 2 + x / 2
assert x == 2 + y and y == Fr(3, 2) + x / 4
assert x == Fr(7, 2) + x / 4 and Fr(3, 4) * x == Fr(7, 2)
assert z / 2 == Fr(5, 3) and x / 2 == Fr(7, 3) and 1 + Fr(5, 3) + Fr(7, 3) == 5
for start, v in {'': F, 'H': w, 'T': x, 'HT': x, 'TT': x, 'TH': y, 'HH': z}.items():
    assert near(expect(PATS, start), v), start      # each box really depends only on its ending

# Solution 2: from tails, wait for a heads (2), then the tree T / HH / HT
assert near(sum(Fr(k, 2 ** k) for k in range(1, 200)), 2)
def end(s): return next((i for i in range(3, len(s) + 1) if s[i-3:i] in PATS), None)
assert end('THT') == 3 and end('THHH') == 4 and end('THHT') is None
assert half * 1 + half * 2 == Fr(3, 2) == 1 + half
assert x == 2 + Fr(3, 2) + x / 4
first = {'T': 1, 'HT': 2, 'HHT': 3, 'HHH': 3}       # the four openings
assert sum(half ** k for k in first.values()) == 1
assert sum(k * half ** k for k in first.values()) == Fr(7, 4) == 1 + half + Fr(1, 4)
assert half ** 3 == Fr(1, 8)
assert F == Fr(7, 4) + Fr(7, 8) * Fr(14, 3)
assert Fr(7, 4) == Fr(21, 12) and Fr(7, 8) * Fr(14, 3) == Fr(49, 12) and Fr(21 + 49, 12) == F

# Traps
choices = [Fr(5), Fr(17, 3), Fr(35, 6), Fr(6), Fr(7)]
assert choices.index(F) == 2 and choices.count(F) == 1
assert choices[3] == 2 + 1 / Fr(len(PATS), 8)       # D: two flips, then four tries
assert choices[0] == w                              # A: flips left after a first heads
assert choices[1] == 1 + x                          # B: average when the first flip is tails
assert near(expect({'HHH'}), 14) and choices[4] == Fr(14, 2)   # E: half of HHH's wait

# Variant: HHH or HTT, w after a first heads, z heads-heads, y heads-tails
vw, vz, vy, V = Fr(18, 5), Fr(12, 5), Fr(14, 5), Fr(28, 5)
assert vw == 1 + vz / 2 + vy / 2 and vz == 1 + vy / 2 and vy == 1 + vw / 2
assert vw == Fr(9, 4) + Fr(3, 8) * vw and 2 + vw == V
for start, v in {'': V, 'H': vw, 'HTH': vw, 'HH': vz, 'HT': vy}.items():
    assert near(expect(VP, start), v), start
assert V not in choices and VP not in (PATS, {'HHT', 'HTT'})

# Bank and script contract
here = Path(__file__).resolve().parent
n = json.loads((here / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-045': return o
            o = list(o.values())
        if isinstance(o, list): return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 2 and 'HHH or THT' in q['prompt'] and '35' in q['choices'][2]
print('OK: answer 35/6 (choice C, index 2); variant 28/5')
