"""Checks for 2026-12-24-palindromes-abba-by-three: question, variant and every number the narration states."""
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
CH = [27, 30, 33, 36, 90]
P = pals(4); G = [n for n in P if n % 3 == 0]
assert len(G) == 30 == CH[1]
said('question', 5, *CH)
AB = lambda n: (n // 1000, n // 100 % 10)
assert all(ds(n) == 2 * sum(AB(n)) and (n % 3 == 0) == (sum(AB(n)) % 3 == 0) == (n // 100 % 3 == 0) for n in P)
assert 3773 % 3; said('sol1-rule', 5, 3773, 3, 7, 10, 3)
row = {a: [b for b in range(10) if (a * 1001 + b * 110) % 3 == 0] for a in range(1, 10)}
said('sol1-rows', 1, 1, *row[1], len(row[1])); said('sol1-rows', 2, 2, *row[2]); said('sol1-rows', 3, 3, *row[3], len(row[3]))
assert len(row[2]) == 3 and all(row[a] == row[a + 3] for a in range(1, 7))
w = [len(row[a]) for a in range(1, 10)]
said('sol1-rows', 5, 4, 5, 6, *w[3:6], 7, 8, 9); assert w[6:] == w[3:6]
said('sol1-rows', 6, *w[:3], sum(w[:3]), 3, 3, 10); said('sol1-rows', 7, len(G))
half = [n // 100 for n in G]
assert half == [m for m in range(10, 100) if m % 3 == 0]
said('sol2', 3, 12, 3, 12, 1221); assert 1221 % 3 == 0
said('sol2', 4, 3, half[0], half[-1])
one = [m for m in range(1, 10) if m % 3 == 0]
said('sol2', 5, 99, 3, 99 // 3, *one); said('sol2', 6, 33, len(one), len(half))
trap(1, 'A', 9 * 3); trap(2, 'D', 9 * 4); trap(6, 'E', len(P))
said('traps', 3, *[a for a in row if len(row[a]) == 4], 4, 3)
m3 = [m for m in range(3, 100) if m % 3 == 0]  # every multiple of 3 from 3 to 99, one-digit ones too
trap(4, 'C', len(m3)); said('traps', 4, 33, 3, m3[0], m3[-1]); said('traps', 5, *[m for m in m3 if m not in half], 330)
assert [m for m in m3 if m not in half] == [3, 6, 9]
assert pal(3773); said('intro', 1, 3773)
assert all((ds(n) % 9 == 0) == (n % 9 == 0) == (sum(AB(n)) % 9 == 0) for n in P)
N9 = [n for n in P if n % 9 == 0]
assert len(N9) == 10 and {sum(AB(n)) for n in N9} == {9, 18}
assert sum(sum(AB(n)) == 9 for n in N9) == 9 and [n for n in N9 if sum(AB(n)) == 18] == [9999]
said('variant-answer', 3, 18, 0, 9, 18); said('variant-answer', 6, len(N9))
print('answer', len(G), 'variant', len(N9))
