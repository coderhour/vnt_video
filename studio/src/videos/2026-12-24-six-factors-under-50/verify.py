import json, os
SCRIPT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
SC = {s['id']: ' '.join(s['lines']).lower() for s in SCRIPT['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
def seq(L, last=', '): return ', '.join(map(say, L[:-1])) + last + say(L[-1])
def said(scene, *parts):
    """the scene's spoken text contains each part; an int is turned into words"""
    for p in parts:
        p = say(p) if isinstance(p, int) else p
        assert p.lower() in SC[scene], (scene, p)
def trap(letter, value, story):
    """the story's result is this wrong choice, and the script names it"""
    i = 'ABCDE'.index(letter)
    assert CHOICES[i] == value == story and i != CORRECT, (letter, value, story)
    said('traps', f'choice {letter}, {say(value)}')
def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def good(N, k): return [n for n in range(1, N) if len(divs(n)) == k]     # less than N
P = [p for p in range(2, 120) if len(divs(p)) == 2]
CHOICES, CORRECT = [5, 6, 7, 8, 9], 2
said('question', seq(CHOICES, ', or '))
G = good(50, 6)
assert G == [12, 18, 20, 28, 32, 44, 45] and len(G) == CHOICES[CORRECT] == 7
said('sol1-list', 'Seven numbers! Choice C')
said('asked', seq(divs(10), ' and ')); said('sol1-recipe', seq(divs(12), ' and ')); assert len(divs(10)) == 4 and len(divs(12)) == 6 and 12 == 2 * 2 * 3
# shapes: p^5, or p^2 q
fifth = [p ** 5 for p in P if p ** 5 < 50]; assert fifth == [32] and 3 ** 5 == 243
sq = {p: [p * p * q for q in P if q != p and p * p * q < 50] for p in P}
assert {p: v for p, v in sq.items() if v} == {2: [12, 20, 28, 44], 3: [18, 45]}
assert sorted(fifth + sq[2] + sq[3]) == G and [n // 4 for n in sq[2]] == [3, 5, 7, 11]
assert 4 * 13 == 52 and 9 * 7 > 49 and 25 * 2 == 50 and 49 * 2 > 49
said('sol1-list', seq(sq[2]), 18, 45, 52)
# solution 2: by the number of twos
assert [n for n in G if n % 2] == [45] and [n for n in G if n % 4 == 2] == [18] and [n for n in G if n % 8 == 4] == [12, 20, 28, 44]
assert [n for n in G if n % 8 == 0] == [32] and 1 + 1 + 4 + 1 == 7
assert [m for m in range(1, 26, 2) if len(divs(m)) == 3] == [9, 25] and 2 * 9 == 18 and 2 * 25 == 50
assert [n for n in range(1, 64, 2) if len(divs(n)) == 6] == [45, 63]      # odd fits: first 45, next 63
said('sol2', 'nine times five, forty-five', 'the next is sixty-three')
assert all(len(divs(n)) % 4 == 0 for n in range(8, 50, 16)) and all(len(divs(n)) % 5 == 0 for n in range(16, 50, 32))
said('sol2', seq(sq[2]))
# traps
trap('B', 6, len([n for n in G if n != 32]))
trap('A', 5, len([n for n in G if n % 9])); assert [n for n in G if n % 9 == 0] == [18, 45]
trap('D', 8, len(good(51, 6))); assert len(divs(50)) == 6
same = [p ** 3 for p in P if p ** 3 < 50]; assert same == [8, 27] == [4 * 2, 9 * 3] and {len(divs(n)) for n in same} == {4}
trap('E', 9, len(set(G) | set(same)))
# variant
V = good(200, 10)
assert V == [48, 80, 112, 162, 176] and len(V) == 5 and 2 ** 9 == 512
t = [16 * q for q in P if q > 2 and 16 * q < 200]
assert t == [48, 80, 112, 176] and 16 * 13 == 208 and 81 * 2 == 162 and 81 * 5 > 199 and 5 ** 4 == 625
said('variant-answer', seq(t), 162, 208, 512, 625, 'Five numbers')
print('OK', G, 'variant', V)
