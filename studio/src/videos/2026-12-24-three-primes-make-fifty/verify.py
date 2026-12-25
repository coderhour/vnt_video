"""amc_practice_amc8_number_theory_template:c1-961: sets of 3 different primes with sum 50 -> 5 (C). Variant: sum 36 -> 3."""
import json, os
from itertools import combinations
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
say = {s['id']: s['lines'] for s in N['scenes']}
P = lambda n: n > 1 and all(n % d for d in range(2, n))
pr = [n for n in range(60) if P(n)]
trios = lambda t: [c for c in combinations(pr, 3) if sum(c) == t]
choices = [3, 4, 5, 6, 10]
T = trios(50)
assert T == [(2, 5, 43), (2, 7, 41), (2, 11, 37), (2, 17, 31), (2, 19, 29)]
assert choices.index(len(T)) == 2
assert pr[:5] == [2, 3, 5, 7, 11] and [p for p in pr if p % 2 == 0] == [2]
# Solution 1
small = [p for p in pr if 2 < p < 24]
assert small == [3, 5, 7, 11, 13, 17, 19, 23]
assert {p: 48 - p for p in small} == {3: 45, 5: 43, 7: 41, 11: 37, 13: 35, 17: 31, 19: 29, 23: 25}
good = [p for p in small if P(48 - p)]
assert good == [5, 7, 11, 17, 19]
assert 45 == 5 * 9 and 35 == 5 * 7 and 25 == 5 * 5
# Solution 2: cross out
pairs = [(a, 48 - a) for a in range(1, 24, 2)]
assert len(pairs) == 12 and pairs[0] == (1, 47) and pairs[1] == (3, 45) and pairs[-1] == (23, 25)
assert all((a % 3 == 0) == (b % 3 == 0) for a, b in pairs)
t3 = [p for p in pairs if p[0] % 3 == 0]
assert [a for a, _ in t3] == [3, 9, 15, 21] and not any(P(a) and P(b) for a, b in t3)
left = [p for p in pairs if p not in t3]; assert len(left) == 8
t5 = [p for p in left if any(x % 5 == 0 and x > 5 for x in p)]
assert t5 == [(13, 35), (23, 25)]
left = [p for p in left if p not in t5 and 1 not in p]
assert len(left) == 5 == 8 - 2 - 1 and left == [t[1:] for t in T]
assert next(n for n in range(3, 99, 2) if n % 3 and n % 5 and not P(n)) == 7 * 7 == 49 > 47
# Traps
assert 2 * len(T) == 10
assert 1 + 2 + 47 == 50 and P(47)
wide = [c for c in combinations([1] + pr, 3) if sum(c) == 50]; assert len(wide) == 6
assert len([p for p in good if p < 13]) == 3
assert len([p for p in good if p <= 17]) == 4
# Variant
V = trios(36)
assert V == [(2, 3, 31), (2, 5, 29), (2, 11, 23)]
assert [p for p in pr if 2 < p <= 17] == [3, 5, 7, 11, 13, 17] and 34 - 7 == 27 and 34 - 13 == 21 and 34 - 17 == 17
assert not P(27) and not P(21)
assert say['sol1-answer'][-1].startswith('Five sets') and say['variant-answer'][-1] == 'Three sets!'
# the numbers SPOKEN in the lists, read back from the captions, against the computed ones
import re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../.claude/skills/math-explainer/scripts'))
import tts
def heard(sc, i):
    t = say[sc][i]
    return [int(x) for x in re.findall(r'\d+', N['captions'].get(t) or tts.caption(t, True))]
got = {}
for i in range(2, 7):
    t = heard('sol1-pairs', i)
    for a in small:
        if a in t and 48 - a in t: got[a] = 48 - a
assert got == {a: 48 - a for a in small}
t = heard('variant-answer', 1); assert list(zip(t[::2], t[1::2])) == [x[1:] for x in V]
print('ok: 5 (C), variant 3')
