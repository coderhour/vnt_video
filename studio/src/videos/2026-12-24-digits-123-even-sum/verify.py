"""Checks for 2026-12-24-digits-123-even-sum: question, variant and every number the narration states."""
import json, os, re, sys
from itertools import product
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(D + '/narration.json'))
CAP = {s['id']: [N['captions'].get(l) or tts.caption(l, True) for l in s['lines']] for s in N['scenes']}
def said(scene, line, *vals):
    """The caption of this line (1-based) states these derived values, in this order."""
    got = [int(x) for x in re.findall(r'\d+', re.sub(r'(?<=\d),(?=\d{3})', '', CAP[scene][line - 1]))]
    it = iter(got)
    assert all(v in it for v in vals), (scene, line, vals, got)
def trap(line, letter, value):
    c = CAP['traps'][line - 1]
    assert c.startswith(f'Choice {letter}'), c
    said('traps', line, value)
    assert CH['ABCDE'.index(letter)] == value, (letter, value)
pal = lambda n: str(n) == str(n)[::-1]
ds = lambda n: sum(map(int, str(n)))
def pals(k):  # every k-digit palindrome, from its first half
    h = (k + 1) // 2
    return [int(str(x) + str(x)[::-1][k % 2:]) for x in range(10 ** (h - 1), 10 ** h)]
assert pals(4) == [n for n in range(1000, 10000) if pal(n)] and pals(5) == [n for n in range(10000, 100000) if pal(n)]
CH = [243, 364, 365, 486, 729]
W = {k: list(product((1, 2, 3), repeat=k)) for k in range(1, 7)}
ev = {k: sum(sum(w) % 2 == 0 for w in W[k]) for k in W}; od = {k: len(W[k]) - ev[k] for k in W}
A = ev[6]
assert A == 365 == CH[2]
said('question', 4, *CH)
assert sum((1, 1, 2, 3, 3, 2)) == 12; said('asked', 1, 112332, 12)
for k in range(1, 6):
    assert ev[k + 1] == ev[k] + 2 * od[k] and od[k + 1] == od[k] + 2 * ev[k]
said('sol1-table', 1, 1, 2, 1, 3, ev[1], od[1])
said('sol1-table', 2, 2, ev[1], 2, od[1], ev[2], od[1], 2, ev[1], od[2])
said('sol1-table', 3, 3, ev[2], 2, od[2], ev[3], od[2], 2, ev[2], od[3])
for k in (4, 5):
    said('sol1-table', k, k, ev[k - 1], 2 * od[k - 1], ev[k], od[k - 1], 2 * ev[k - 1], od[k])
said('sol1-table', 6, ev[5], 2, od[5]); said('sol1-table', 7, A)
def partner(w):
    i = next(j for j, x in enumerate(w) if x != 3); return w[:i] + (3 - w[i],) + w[i + 1:]
R6 = [w for w in W[6] if w != (3,) * 6]
assert all(partner(partner(w)) == w and abs(sum(w) - sum(partner(w))) == 1 for w in R6)
assert partner((3, 1, 2, 2, 3, 1)) == (3, 2, 2, 2, 3, 1); said('sol2', 3, 312231, 322231)
said('sol2', 1, 3, 6, len(W[6])); said('sol2', 5, 6 * 3); said('sol2', 6, len(R6), len(R6) // 2); said('sol2', 7, len(R6) // 2 + 1)
trap(1, 'A', len(W[5])); trap(2, 'E', len(W[6])); trap(3, 'D', 2 * len(W[5])); said('traps', 3, 486, 2, 243)
trap(5, 'B', 2 * ev[5] + od[5]); assert od[6] == 364
X = {k: [sum(w) % 2 for w in product((1, 2, 3, 5), repeat=k)] for k in (1, 2, 3)}
e, o = {k: X[k].count(0) for k in X}, {k: X[k].count(1) for k in X}
assert e[3] == 28 == e[2] + 3 * o[2]
said('variant-answer', 1, 1, 3, 5, 2, e[1], o[1]); said('variant-answer', 2, e[1], 3, o[1], e[2], o[1], 3, e[1], o[2])
said('variant-answer', 4, e[2], 3, o[2]); said('variant-answer', 5, e[3])
print('answer', A, 'variant', e[3])
