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
def zeros_upto(N):
    """zeros at the end of n! for n = 1..N, from the real factorials"""
    f, out = 1, {}
    for n in range(1, N + 1):
        f *= n; s = str(f); out[n] = len(s) - len(s.rstrip('0'))
    return out
Z = zeros_upto(300)
CHOICES, CORRECT = [0, 1, 4, 5, 6], 0
said('question', seq(CHOICES, ', or '))
assert len([n for n in Z if Z[n] == 5]) == CHOICES[CORRECT] == 0
assert all(Z[n] <= Z[n + 1] for n in range(1, 300))               # never comes back down
said('sol1-count', 'Zero of them! Choice A')
def fives(m):
    k = 0
    while m % 5 == 0: m //= 5; k += 1
    return k
assert 1 * 2 * 3 * 4 * 5 == 120 and Z[5] == 1
assert [n for n in range(1, 25) if fives(n)] == [5, 10, 15, 20] and all(fives(n) == 1 for n in (5, 10, 15, 20))
assert {Z[n] for n in range(20, 25)} == {4} and max(Z[n] for n in range(1, 25)) == 4
assert fives(25) == 2 and Z[25] == 6 and min(Z[n] for n in range(25, 301)) == 6
# solution 2 (n under 125; past that there are only more)
assert all(Z[n] == n // 5 + n // 25 for n in range(1, 125)) and all(Z[n] >= n // 5 + n // 25 for n in Z)
assert all(Z[n] == n // 5 + n // 25 + n // 125 for n in Z) and Z[125] > 125 // 5 + 125 // 25   # 'from 125 on, divide by that too'
assert max(n // 5 for n in range(1, 25)) == 4 and 25 // 5 == 5 and 25 // 25 == 1
# traps
trap('C', 4, Z[24]); assert CHOICES[4] == 6 == Z[25]; said('traps', 'Choice E, six')
one5 = [n for n in range(1, 125) if n // 5 == 5]                   # every multiple of five brings one five
assert one5 == list(range(25, 30)); trap('D', 5, len(one5)); trap('B', 1, 1)
said('traps', 'twenty-five to twenty-nine', 'twenty to twenty-four')
assert [n for n in Z if Z[n] == 4] == list(range(20, 25))
# variant
V = [n for n in Z if Z[n] in (16, 17, 18)]
assert V == list(range(70, 80)) and len(V) == 10
assert 70 // 5 == 14 and [m for m in range(1, 71) if fives(m) == 2] == [25, 50] and Z[69] == 15 and Z[70] == 16 == Z[74] and Z[75] == 18 == Z[79] and Z[80] == 19
assert 75 == 3 * 25 and 17 not in Z.values()
said('variant-answer', 'Ten values')
# recap: up only at multiples of five, by two or more at multiples of 25
for n in range(2, 301):
    d = Z[n] - Z[n - 1]
    assert (d > 0) == (n % 5 == 0) and (n % 25 or d >= 2)
print('OK 0, variant', len(V))
