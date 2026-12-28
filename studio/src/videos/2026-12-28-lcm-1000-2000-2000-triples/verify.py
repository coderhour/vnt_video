"""Asserts every number used in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json, re
from itertools import product
from math import lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def divs(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def exps(ab, bc, ca):
    m = max(ab, bc, ca)
    return {t for t in product(range(m + 1), repeat=3) if (max(t[0], t[1]), max(t[1], t[2]), max(t[2], t[0])) == (ab, bc, ca)}


# the question: every a, b up to 1000 and c up to 2000 (each number divides its own lcms, so nothing bigger works)
R = range(1, 1001)
pairs = [(a, b) for a in R for b in R if lcm(a, b) == 1000]
Cs = [c for c in range(1, 2001) if 2000 % c == 0]
T = [(a, b, c) for a, b in pairs for c in Cs if lcm(b, c) == 2000 == lcm(c, a)]
assert len(T) == 70 and len(pairs) == 49
# hook: c is ALWAYS a multiple of 16, a and b never
assert all(c % 16 == 0 and a % 16 and b % 16 for a, b, c in T)

# solution 1, counts in order (a, b, c)
assert 1000 == 10 * 10 * 10 == 2**3 * 5**3 and 2000 == 2 * 1000 == 2**4 * 5**3 and 2**4 == 16
twos, fives = exps(3, 4, 4), exps(3, 3, 3)
assert twos == {(3, 0, 4), (3, 1, 4), (3, 2, 4), (3, 3, 4), (0, 3, 4), (1, 3, 4), (2, 3, 4)}
assert all(sum(x < 3 for x in t) <= 1 for t in fives)
one_short = {tuple(v if i == s else 3 for i in range(3)) for s in range(3) for v in range(3)}
assert fives == {(3, 3, 3)} | one_short and len(one_short) == 9
assert (len(twos), len(fives)) == (7, 10) and 7 * 10 == 70
assert (125, 1000, 16) in T

# solution 2: start with c
assert 2000 == 16 * 125 and {t[2] for t in T} == {16, 80, 400, 2000} == {c for c in Cs if c % 16 == 0}
assert min(len({t[i] for t in T}) for i in (0, 1)) == 16 > 4  # c has the shortest list
assert all(lcm(d, 2000) == 2000 for d in divs(1000))
by_c = {c: [t[:2] for t in T if t[2] == c] for c in (16, 80, 400, 2000)}
assert by_c[2000] == pairs and len(pairs) == 7 * 7
FULL = (125, 250, 500, 1000)  # three 5s, zero to three 2s
for c in (16, 80, 400):
    assert c % 125 and set(by_c[c]) == {(a, b) for a in FULL for b in FULL if 1000 in (a, b)} and len(by_c[c]) == 7
assert 3 * 7 == 21 and 49 + 21 == 70

# traps: number of patterns counted for (2s, 5s)
locked5 = {t for t in fives if t[2] == 3}          # A: c locked for the 5s too
bad5 = fives | {(0, 0, 0)}                         # D: one bad case let in
assert len(fives - locked5) == 3 and all(t[:2] == (3, 3) for t in fives - locked5)  # c short needs a, b full
match2 = 1 + 3 * 3                                 # E: the 2s treated as if all three clues matched
story = {'A': 7 * len(locked5), 'B': 7 * len(one_short), 'D': 7 * len(bad5), 'E': match2 * len(fives)}
assert (len(locked5), len(bad5), match2) == (7, 11, 10)

# variant: lcm(a, b) = 500, lcm(b, c) = 100, lcm(c, a) = 500
V = [t for t in product(divs(500), divs(500), divs(100)) if (lcm(t[0], t[1]), lcm(t[1], t[2]), lcm(t[2], t[0])) == (500, 100, 500)]
assert 500 == 2**2 * 5**3 and 100 == 2**2 * 5**2
assert exps(3, 2, 3) == {(3, 2, 0), (3, 2, 1), (3, 2, 2), (3, 0, 2), (3, 1, 2)}
assert exps(2, 2, 2) == {(2, 2, 2)} | {tuple(v if i == s else 2 for i in range(3)) for s in range(3) for v in range(2)}
assert len(exps(2, 2, 2)) == 1 + 6 == 7 and len(V) == 35 == 5 * 7 and all(t[0] % 125 == 0 for t in V)

# recap rules
for lo in range(4):
    for hi in range(lo + 1, 5):
        assert all(t[2] == hi for t in exps(lo, hi, hi)) and len(exps(lo, hi, hi)) == 2 * lo + 1
    assert all(sum(x < lo for x in t) <= 1 for t in exps(lo, lo, lo))

# bank key
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-007' and 'choices' in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    vals = dict(zip('ABCDE', (int(re.search(r'\d+', c).group()) for c in q['choices'])))
    assert q['correct_index'] == 2 and vals == {**story, 'C': 70}

# script and meta shape
N = json.loads((HERE / 'narration.json').read_text())
L = [l for s in N['scenes'] for l in s['lines']]
assert len(L) <= 58 and set(N['captions']) <= set(L)
assert not [l for l in L if len(N['captions'].get(l, l)) > 96]
assert not [l for l in L if re.search(r'\d', l.replace('AMC 10-style', ''))]
M = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert M['title'] == N['title'] and len(M['title']) <= 60
print('ok:', len(L), 'lines,', sum(len(l.split()) for l in L), 'words')
