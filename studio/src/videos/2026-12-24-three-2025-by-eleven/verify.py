"""Verify 2026-12-24-three-2025-by-eleven (amc_practice_amc8_mixed_template:c1-327). Every number and list the narration says is derived here, turned into words, and looked up in narration.json."""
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

choices, correct_index = [1, 3, 4, 5, 9], 0
E = 2025
assert 3 ** E % 11 == choices[correct_index] == 1
c = cycle(3, 11)
assert c == [3, 9, 5, 4, 1] and [pow(3, k, 11) for k in range(1, 200)] == (c * 40)[:199]
# spoken chain
assert 9 * 3 == 27 == 22 + 5 and 5 * 3 == 15 == 11 + 4 and 4 * 3 == 12 == 11 + 1 and 1 * 3 == 3
said(w(9 * 3), w(27 - 27 % 11), w(27 % 11) + ' is left')
said(w(15) + ', which leaves ' + w(15 % 11), w(12) + ', which leaves ' + w(12 % 11))
assert 3 ** 5 == 243 == 242 + 1 and 242 == 22 * 11
said(w(22) + ' elevens make ' + w(242), w(243))
for a in range(1, 300, 11):
    for b in range(1, 300, 11): assert a * b % 11 == 1   # leaves-one times leaves-one
for k in range(1, 50): assert pow(243, k, 11) == 1
assert len(str(3 ** E)) == 967
said(w(len(str(3 ** E))) + ' digits')

assert E == 5 * 405 and str(E)[-1] == '5' and E % 5 == 0
said(w(405) + ' full rounds')
said(', '.join(map(w, c)))
# traps as spoken
assert c[0] == 3 == choices[1]                      # one step left over
assert E % 11 == 1 and 3 ** (E % 11) == 3           # exponent divided by eleven
assert c[1] == 9 == choices[4] and c[2] == 5 == choices[3]
assert pow(3, E + 2, 11) == 9 and pow(3, E + 3, 11) == 5
assert pow(3, 2024, 11) == 4 == choices[2]          # one step short
# variant
v = cycle(2, 31)
assert v == [2, 4, 8, 16, 1] and 32 % 31 == 1 and 62 == 12 * 5 + 2 and 60 == 12 * 5
said(', '.join(map(w, v[:4])))
assert 2 ** 62 % 31 == v[62 % 5 - 1] == 4
before_reveal("One! That's choice A.", 'one', ('intro', 'question', 'asked'))
# every "Choice X, <number>" spoken sits under its own letter
import re
heard = [(m[0], m[1].strip()) for l in TEXT for m in re.findall(r'Choice ([A-E]), ([a-z -]+?),? (?:is|leaves|would)\b', l)]
assert sorted(x for x, _ in heard) == [x for i, x in enumerate('ABCDE') if i != correct_index], heard
for x, word in heard: assert word == w(choices['ABCDE'.index(x)]), (x, word)
print('ok: answer 1 (A), variant 4')
