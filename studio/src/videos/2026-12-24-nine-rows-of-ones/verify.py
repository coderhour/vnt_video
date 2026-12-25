"""Verify 2026-12-24-nine-rows-of-ones (amc_practice_amc8_mixed_template:c1-293). Every number and list the narration says is derived here, turned into words, and looked up in narration.json."""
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

choices, correct_index = [0, 1, 4, 5, 9], 3
rows = [int('1' * k) for k in range(1, 10)]
N = sum(rows)
assert N % 11 == choices[correct_index] == 5
assert all(set(str(r)) == {'1'} for r in rows) and len(rows) == 9 and [len(str(r)) for r in rows] == list(range(1, 10))
# solution 1
left = [r % 11 for r in rows]
assert left[:4] == [1, 0, 1, 0]
assert 111 == 110 + 1 and 110 == 10 * 11 and 1111 == 1100 + 11 and 1100 % 11 == 0
for k in range(1, 60):                              # pairs cut from the left: 11 with zeros after it, single 1 only if odd
    s = '1' * k; r = int(s); pairs = [11 * 10 ** (k - 2 * i - 2) for i in range(k // 2)]
    assert r - sum(pairs) == k % 2 == r % 11 and all(p % 11 == 0 for p in pairs)
odd = [k for k in range(1, 10) if left[k - 1] == 1]
said(', '.join(map(w, odd[:-1])) + ', and ' + w(odd[-1]) + ' digits')
said('the other ' + w(9 - len(odd)), 'even number of ones')
assert sum(left) == len(odd) == 5 < 11
# solution 2
assert N == 123456789 and [sum(len(str(r)) > c for r in rows) for c in range(9)] == [9, 8, 7, 6, 5, 4, 3, 2, 1]
r, steps = 0, []
for d in str(N):
    cur = r * 10 + int(d); r = cur % 11
    if cur >= 11: steps.append((cur, r))
assert steps == [(12, 1), (13, 2), (24, 2), (25, 3), (36, 3), (37, 4), (48, 4), (49, 5)] and r == 5
for cur, r in steps: said(w(cur) + ' leaves ' + w(r))
# traps as spoken
assert 1 * len(rows) == 9 == choices[4]             # all nine leave one
assert sum(left[:-1]) == 4 == choices[2] and left[-1] == 1   # last number left out
assert rows[-1] % 11 == 1 == choices[1]             # only the last number
assert 0 == choices[0] and 111 % 11 == 1            # "every number of ones is a multiple of 11"
# variant
tw = [int('2' * k) for k in range(1, 8)]
odd2 = [k for k in range(1, 8) if tw[k - 1] % 11 == 2]
assert all(t % 11 == (2 if k % 2 else 0) for k, t in enumerate(tw, 1))
said(', '.join(map(w, odd2[:-1])) + ', and ' + w(odd2[-1]) + ' digits', w(len(odd2)) + ' numbers')
assert sum(tw) % 11 == len(odd2) * 2 == 8
before_reveal("Five! That's choice D.", 'five', ('intro', 'question', 'asked', 'sol1-small', 'sol1-why'))
# every "Choice X, <number>" spoken sits under its own letter
import re
heard = [(m[0], m[1].strip()) for l in TEXT for m in re.findall(r'Choice ([A-E]), ([a-z -]+?),? (?:is|leaves|would)\b', l)]
assert sorted(x for x, _ in heard) == [x for i, x in enumerate('ABCDE') if i != correct_index], heard
for x, word in heard: assert word == w(choices['ABCDE'.index(x)]), (x, word)
print('ok: answer 5 (D), variant 8')
