"""Checks for 2026-12-24-palindrome-even-digit-sum: question, variant and every number the narration states."""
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
CH = [450, 900, 2250, 4500, 9000]
P = pals(7)
assert P == [n for n in range(10 ** 6, 10 ** 7) if pal(n)]
E = [n for n in P if ds(n) % 2 == 0]
assert len(E) == 4500 == CH[3]
said('question', 5, *CH)
said('asked', 2, *map(int, '3405043'), ds(3405043)); assert ds(3405043) % 2 == 1
assert all((ds(n) % 2 == 0) == (int(str(n)[3]) % 2 == 0) for n in P)
assert len({str(n)[:4] for n in P}) == len(P)  # first four digits fix it
first, other = len({str(n)[0] for n in P}), len({str(n)[1] for n in P})
mid = sorted({int(str(n)[3]) for n in E})
said('sol1-count', 1, first); said('sol1-count', 2, 0, 9, other); said('sol1-count', 3, *mid, len(mid))
said('sol1-count', 4, first, other, other, first * other ** 2); said('sol1-count', 5, len(mid)); said('sol1-count', 6, len(E))
said('sol2', 2, first, other, other, other, len(P))
def partner(n):
    s = str(n); return int(s[:3] + str(int(s[3]) ^ 1) + s[4:])
assert all(partner(partner(n)) == n and abs(ds(partner(n)) - ds(n)) == 1 and pal(partner(n)) for n in P)
said('sol2', 4, *range(10)); assert all(m ^ 1 == m + 1 for m in range(0, 10, 2))
said('sol2', 6, len(P), len(E))
trap(1, 'E', len(P)); trap(2, 'B', 9 * 10 * 10); said('traps', 2, 9, 10, 10)
trap(3, 'C', sum(int(str(n)[2]) % 2 == 0 for n in E))
trap(5, 'A', 9 * 10 * 5); said('traps', 5, 9, 10, 5); assert sum(ds(n) % 2 == 0 for n in pals(5)) == 450
V9 = pals(9); O = [n for n in V9 if ds(n) % 2]
assert len(O) == 45000
said('variant-answer', 1, 9, 4); said('variant-answer', 3, *sorted({int(str(n)[4]) for n in O}))
said('variant-answer', 4, 9, 3, 10, 9 * 10 ** 3); said('variant-answer', 5, 9000, 5); said('variant-answer', 6, len(O))
print('answer', len(E), 'variant', len(O))
