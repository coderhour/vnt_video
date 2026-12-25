"""Checks for 2026-12-24-palindromes-by-forty-four: question, variant and every number the narration states."""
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
CH = [10, 20, 25, 40, 45]
P = pals(4); G = [n for n in P if n % 44 == 0]
assert len(G) == 20 == CH[1]
said('question', 5, *CH)
assert all((n % 44 == 0) == (n % 4 == 0 and n % 11 == 0) for n in range(100000))
alt = lambda n: sum((-1) ** i * int(c) for i, c in enumerate(str(n)))
assert all((n % 11 == 0) == (alt(n) % 11 == 0) for n in range(1, 100000))
assert all(alt(n) == 0 for n in P + pals(6)) and all(n % 11 == 0 for k in (2, 4, 6, 8) for n in pals(k))
last = {a: [f'{n % 100:02d}' for n in G if n % 10 == a] for a in range(10)}
assert [a for a in last if last[a]] == [2, 4, 6, 8]
said('sol1-four', 2, 2, 4, 6, 8)
for line, a in ((3, 2), (5, 4), (6, 6), (7, 8)):
    said('sol1-four', line, a, *map(int, last[a]), *([5] if line == 3 else [])); assert len(last[a]) == 5
assert all(e % 4 == 2 for e in (2, 22, 42, 62, 82)); said('sol1-four', 4, 22, 2)
said('sol1-four', 8, 4, 5, 4, 5); said('sol1-four', 9, len(G))
assert 2112 in G; said('sol2', 1, 12, 2112)
end = [e for e in range(100) if e % 4 == 0]; bad = [e for e in end if e % 10 == 0]
said('sol2', 2, 4, end[-1], 4, end[-1] // 4); said('sol2', 3, 0, len(end)); said('sol2', 4, 0, 0, *bad)
said('sol2', 5, len(end), len(bad), len(G))
trap(1, 'C', len(end)); said('traps', 1, 25, len(bad))
trap(2, 'D', sum(n % 2 == 0 for n in P)); said('traps', 2, 40, 4, 10)
assert 2222 % 2 == 0 and 2222 % 4; said('traps', 3, 2222, 4)
trap(4, 'E', len(P) // 2); said('traps', 4, 45, len(P), len(G))
trap(5, 'A', sum(n // 10 % 10 % 2 == 0 for n in G)); assert 12 // 10 % 2 == 1
S = [n for n in pals(6) if n % 44 == 0]
assert len(S) == 200 and len({n % 100 for n in S}) == 20
said('variant-answer', 3, 2, 20); said('variant-answer', 4, 0, 9, 10); said('variant-answer', 5, 20, 10); said('variant-answer', 6, len(S))
print('answer', len(G), 'variant', len(S))
