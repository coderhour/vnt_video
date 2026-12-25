"""Verify 2026-12-24-seven-2026-by-hundred (amc_practice_amc8_mixed_template:c1-321). Every number and list the narration says is derived here, turned into words, and looked up in narration.json."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
TEXT = [l for s in json.load(open(D + '/narration.json'))['scenes'] for l in s['lines']]
U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10] + ('-' + U[n % 10] if n % 10 else '')
    if n < 1000: return U[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def said(*frag):
    "one spoken line contains all these fragments (case ignored)"
    assert any(all(f.lower() in l.lower() for f in frag) for l in TEXT), frag
def cycle(b, m):
    "remainders of b^1, b^2, ... up to the first 1"
    out, r = [], b % m
    while True:
        out.append(r)
        if r == 1: return out
        r = r * b % m
def before_reveal(reveal, answer_word, scene_ids):
    "the scenes before solution 1 never say the answer, except in the choice list"
    for s in json.load(open(D + '/narration.json'))['scenes']:
        if s['id'] in scene_ids:
            for l in s['lines']: assert l.startswith('Is it ') or answer_word not in l.lower().replace('-', ' ').replace('.', '').split(), l
    assert reveal in TEXT

choices, correct_index = [1, 7, 43, 49, 51], 3
E = 2026
assert 7 ** E % 100 == choices[correct_index] == 49
assert len(str(7 ** E)) == 1713; said(w(1713) + ' digits')
c = cycle(7, 100)
assert c == [7, 49, 43, 1] and 365 % 100 == 65
assert 49 * 7 == 343 and 43 * 7 == 301; said(w(343)); said(w(301))
assert all(h * 100 * 7 % 100 == 0 for h in range(100))
assert E == 4 * 506 + 2 and 4 * 506 == 2024; said(w(506) + ' full rounds')
assert c[E % 4 - 1] == 49
# solution 2
assert E // 2 == 1013 and 1013 % 2 == 1 and 50 * 49 == 2450 and 2450 - 49 == 2401 == 49 * 49 and 2401 % 100 == 1
for a in range(1, 1000, 100):
    for b in range(1, 1000, 100): assert a * b % 100 == 1
assert pow(49, 1012, 100) == 1 and pow(49, 1013, 100) == 49
# traps as spoken
assert pow(7, 2024, 100) == 1 == choices[0]         # stopped after the full rounds
assert c[0] == 7 == choices[1] and c[2] == 43 == choices[2]
assert {pow(7, k, 100) for k in range(2, 400, 2)} == {c[1], c[3]}   # even exponent: 2nd or 4th spot
assert 100 - 49 == 51 == choices[4] and all(pow(7, k, 100) != 51 for k in range(1, 401)) and len(c) == 4
# variant
v = cycle(43, 100)
assert 43 * 43 == 1849 and 49 * 43 == 2107 and 7 * 43 == 301 and v == [43, 49, 7, 1]
said(w(1849)); said(w(2107))
assert 83 == 4 * 20 + 3 and 43 ** 83 % 100 == v[83 % 4 - 1] == 7
before_reveal("Forty-nine! That's choice D.", 'forty', ('intro', 'question', 'asked'))
spoken = [w(43) + ' is first', 'keep ' + w(49), 'keep zero ' + w(7), 'keep zero ' + w(1)]   # the list as heard, 43 in spot 1
va = [l.lower() for s in json.load(open(D + '/narration.json'))['scenes'] if s['id'] == 'variant-answer' for l in s['lines']]
pos = [' '.join(va).index(x) for x in spoken]
assert pos == sorted(pos)
# every "Choice X, <number>" spoken sits under its own letter
import re
heard = [(m[0], m[1].strip()) for l in TEXT for m in re.findall(r'Choice ([A-E]), ([a-z -]+?),? (?:is|leaves|would)\b', l)]
assert sorted(x for x, _ in heard) == [x for i, x in enumerate('ABCDE') if i != correct_index], heard
for x, word in heard: assert word == w(choices['ABCDE'.index(x)]), (x, word)
print('ok: answer 49 (D), variant 7')
