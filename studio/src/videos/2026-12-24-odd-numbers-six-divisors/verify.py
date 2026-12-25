import json, os
SCRIPT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
SC = {s['id']: ' '.join(s['lines']) for s in SCRIPT['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def said(scene, *parts):
    """the scene's spoken text contains each part; ints and lists are turned into words"""
    for p in parts:
        if isinstance(p, int): p = say(p)
        if isinstance(p, (list, tuple)): p = ', '.join(map(say, p[:-1])) + ' and ' + say(p[-1])
        assert p.lower() in SC[scene].lower(), (scene, p)
def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def is_prime(n): return n > 1 and len(divs(n)) == 2

def good(N, k): return [n for n in range(1, N, 2) if len(divs(n)) == k]   # odd, less than N
CHOICES, CORRECT = [6, 7, 8, 9, 10], 3
G = good(200, 6)
assert len(G) == CHOICES[CORRECT] == 9
said('question', 'A is six, B is seven, C is eight, D is nine, and E is ten')
said('asked', divs(15)); assert len(divs(15)) == 4
said('sol1-recipe', divs(12)); assert len(divs(12)) == 6 and 12 == 2 * 2 * 3
assert 2 ** 5 == 32 and len(divs(32)) == 6
P = [p for p in range(3, 400) if is_prime(p)]   # odd primes
# Solution 1: p^5 is out, then p^2 q
assert 3 ** 5 == 243 > 199
S = {p: [p * p * q for q in P if q != p and p * p * q < 200] for p in P}
assert sorted(sum(S.values(), [])) == G and [p for p in S if S[p]] == [3, 5, 7]
said('sol1-list', ', '.join(map(say, S[3][:3])), ', '.join(map(say, S[3][3:])), *S[5], *S[7], 243, 207, 121)
assert [n // 9 for n in S[3]] == [5, 7, 11, 13, 17, 19] and P[P.index(19) + 1] == 23 and 9 * 23 == 207
assert S[5] == [25 * 3, 25 * 7] and 25 * 11 > 199 and S[7] == [49 * 3] and 49 * 5 > 199 and 121 * 3 > 199
assert (len(S[3]), len(S[5]), len(S[7])) == (6, 2, 1)
# Solution 2: single prime first
T = {q: [p * p for p in P if p != q and p * p * q < 200] for q in P}
assert T[3] == [25, 49] and T[5] == [9] and T[7] == [9, 25] and all(T[q] == [9] for q in (11, 13, 17, 19))
assert not any(T[q] for q in P if q >= 23) and 3 * 121 > 199 and 5 * 49 > 199
said('sol2', ', plus '.join(map(say, [len(T[3]), len(T[5]), len(T[7]), sum(len(T[q]) for q in (11, 13, 17, 19))])))
assert sorted(q * s for q in T for s in T[q]) == G
# traps as spoken
assert len(S[3]) == CHOICES[0] and len(S[5]) + len(S[7]) == 3
assert len(set(G) - set(S[5])) == CHOICES[1] and S[5] == [75, 175]
assert len(set(G) - {147}) == CHOICES[2] and 147 == 49 * 3
assert len(set(G) | {27}) == CHOICES[4] and 9 * 3 == 27 == 3 ** 3 and len(divs(27)) == 4
# variant
V = good(1000, 10); assert V == [81 * 5, 81 * 7, 81 * 11] and 81 * 13 > 999 and 625 * 3 > 999 and 7 ** 4 > 999 and 3 ** 9 > 999
said('variant-answer', ', '.join(map(say, V)), 3 ** 4, 5 ** 4, 'Three numbers')
print('OK', G, 'variant', V)
