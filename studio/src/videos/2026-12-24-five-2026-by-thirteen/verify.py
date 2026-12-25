"""Verify 2026-12-24-five-2026-by-thirteen (amc_practice_amc8_mixed_template:c1-323). Every number and list the narration says is derived here, turned into words, and looked up in narration.json."""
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

choices, correct_index = [0, 1, 5, 8, 12], 4
E = 2026
assert 5 ** E % 13 == choices[correct_index] == 12
c = cycle(5, 13)
assert c == [5, 12, 8, 1]; said(', '.join(map(w, c)))
assert 5 * 5 - 13 == 12 and 12 * 5 == 60 and 60 - 52 == 8 and 52 == 4 * 13 and 8 * 5 == 40 and 40 - 39 == 1 and 39 % 13 == 0
assert E == 4 * 506 + 2 and 4 * 506 == 2024; said(w(506) + ' loops make ' + w(2024))
assert c[E % 4 - 1] == 12
# solution 2
assert 25 == 26 - 1 and 26 == 2 * 13 and 25 * 25 == 625 and 48 * 13 == 624
assert 5 ** E == 25 ** 1013 and 1013 % 2 == 1 and pow(25, 1012, 13) == 1 and pow(25, 1013, 13) == 12
# traps as spoken
assert pow(5, 2024, 13) == 1 == choices[1]          # stopped after the full loops
assert c[0] == 5 == choices[2] and c[2] == 8 == choices[3]
assert {pow(5, k, 13) for k in range(2, 400, 2)} == {c[1], c[3]}    # even exponent: never spots 1 or 3
assert choices[0] == 0 and all(pow(5, k, 13) for k in range(1, 400)) and all(13 % d for d in range(2, 13))
assert len(str(5 ** E)) > 1000
# variant
v = cycle(4, 17)
assert v == [4, 16, 13, 1] and 16 * 4 == 64 and 64 - 51 == 13 and 51 == 3 * 17 and 13 * 4 == 52 and 52 - 51 == 1
assert 43 == 4 * 10 + 3 and 4 ** 43 % 17 == v[43 % 4 - 1] == 13
before_reveal("Twelve! That's choice E.", 'twelve', ('intro', 'question', 'asked'))
assert [pow(2, k, 12) for k in range(1, 6)] == [2, 4, 8, 4, 8]   # why the recap needs 'once the remainders reach one'
said(w(64), w(51), 'three seventeens', w(13) + ' is left')
# every "Choice X, <number>" spoken sits under its own letter
import re
heard = [(m[0], m[1].strip()) for l in TEXT for m in re.findall(r'Choice ([A-E]), ([a-z -]+?),? (?:is|leaves|would)\b', l)]
assert sorted(x for x, _ in heard) == [x for i, x in enumerate('ABCDE') if i != correct_index], heard
for x, word in heard: assert word == w(choices['ABCDE'.index(x)]), (x, word)
print('ok: answer 12 (E), variant 13')
