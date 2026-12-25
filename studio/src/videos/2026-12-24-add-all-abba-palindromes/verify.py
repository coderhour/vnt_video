"""Checks for 2026-12-24-add-all-abba-palindromes: question, variant and every number the narration states."""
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
CH = [449955, 450450, 495000, 499950, 544500]
P = pals(4); A = sum(P)
assert A == 495000 == CH[2] and all(abs(c - 500000) <= 50100 for c in CH)
said('asked', 1, P[0], P[1]); said('asked', 2, P[-1])
assert all(n == 1001 * (n // 1000) + 110 * (n // 100 % 10) for n in P)
said('sol1-split', 2, 1001); said('sol1-split', 3, 110); said('sol1-split', 4, 3553, 1001 * 3, 110 * 5)
a, b = [n // 1000 for n in P], [n // 100 % 10 for n in P]
assert {a.count(x) for x in range(1, 10)} == {10} and {b.count(x) for x in range(10)} == {9}
said('sol1-outer', 1, 0, 9, 10); said('sol1-outer', 2, 1, 2, 3, 9, 45, sum(a)); said('sol1-outer', 3, 1001, 1001 * sum(a))
said('sol1-inner', 1, 1, 9, 9); said('sol1-inner', 2, 0, 9, 45, sum(b)); said('sol1-inner', 3, 110, 110 * sum(b)); said('sol1-inner', 5, A)
partner = lambda n: 1001 * (10 - n // 1000) + 110 * (9 - n // 100 % 10)
assert all(partner(n) in P and n + partner(n) == 11000 and partner(n) != n for n in P)
assert partner(1001) == 9999 and partner(P[1]) == P[-2]
said('sol2', 1, 11000); said('sol2', 2, P[1], P[-2], P[1] + P[-2]); said('sol2', 4, 10, 1001 * 10, 9, 110 * 9)
said('sol2', 6, 9, 10, len(P), len(P) // 2); said('sol2', 7, 45, 11000, A)
trap(1, 'B', 1001 * sum(a)); trap(2, 'D', 90 * 5555); said('traps', 2, 90, 5555); assert 1001 * 5 + 110 * 5 == 5555
assert sum(a) / 90 == 5 and sum(b) / 90 == 4.5; said('traps', 3, 5, 0, 4)
trap(4, 'A', 45 * 9999); said('traps', 4, 45, 9999)
trap(6, 'E', 99 * 5500); said('traps', 6, 99, 5500); assert A / 90 == 5500
halves = [n // 100 for n in P]; said('traps', 7, halves[0], halves[-1], len(halves), 99)
E = [n for n in P if n % 2 == 0]
assert sum(E) == 220000 and all(partner(n) in E for n in E)
said('variant-answer', 1, *sorted({n // 1000 for n in E})); said('variant-answer', 2, 10, len(E))
said('variant-answer', 4, len(E), len(E) // 2, 11000); said('variant-answer', 5, sum(E))
print('answer', A, 'variant', sum(E))
