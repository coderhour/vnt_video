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
def under(n, L):
    """exact: sqrt(n) + sqrt(n+1) < L  <=>  2 sqrt(n(n+1)) < L^2 - 2n - 1"""
    r = L * L - 2 * n - 1
    return r > 0 and 4 * n * (n + 1) < r * r
CHOICES, CORRECT = [98, 99, 100, 199, 200], 1
said('question', seq(CHOICES, ', or '))
G = [n for n in range(1, 5000) if under(n, 20)]
assert G == list(range(1, 100)) and len(G) == CHOICES[CORRECT] == 99
said('sol1-count', 'Ninety-nine numbers! Choice B')
for s in ('intro', 'asked', 'sol1-aim', 'sol1-test'): assert 'ninety-nine' not in SC[s]
assert under(9, 20) and not under(9, 6) and under(9, 7)          # "just over six"
assert 10 * 10 == 100 and not under(100, 20)
# solution 2: 4n+1 < (sum)^2 < 4n+3, since n^2 < n(n+1) < (n+1)^2
for n in range(1, 2000): assert n * n < n * (n + 1) < (n + 1) ** 2
assert 4 * 99 + 3 == 399 < 400 < 401 == 4 * 100 + 1
said('sol2', 399, 401, 400)
for n in (1, 99, 100): assert n + (n + 1) + n + n == 4 * n + 1 and n + (n + 1) + 2 * (n + 1) == 4 * n + 3   # the sums on screen
assert max(n for n in range(1, 500) if 2 * n + 1 < 400) == 199 and 15 / 2 == 7.5
assert 15 % 2 == 1
V15 = [n for n in range(1, 500) if under(n, 15)]                  # the 'when' line: the bounds do settle a limit of 15
assert V15 == [n for n in range(1, 500) if 4 * n + 3 <= 225] and 4 * (len(V15) + 1) + 1 >= 225
# traps
trap('C', 100, len(G) + 1)
trap('A', 98, len([n for n in range(1, 500) if n < 100 and n + 1 < 100]))        # both roots less than ten
trap('D', 199, len([n for n in range(1, 5000) if n + (n + 1) < 400]))            # one single root
trap('E', 200, 400 // 2)
assert 3 * 3 == 9 and 4 * 4 == 16 and 9 + 16 == 25 == 5 * 5 and 3 + 4 == 7
# variant
V = [n for n in range(1, 5000) if under(n, 14)]
assert V == list(range(1, 49)) and len(V) == 48 and 14 // 2 == 7 and 7 * 7 == 49 and not under(49, 14)
said('variant-answer', 'Forty-eight numbers'); assert SC['variant-answer'].count('forty-eight') == 1
print('OK', len(G), 'variant', len(V))
