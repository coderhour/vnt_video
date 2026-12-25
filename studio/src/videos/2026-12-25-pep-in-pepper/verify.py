"""PEP in shuffled PEPPER: expected count 2/5 (choice C). Variant: ANA in BANANAS = 2/7. Brute force plus every number in the script."""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import permutations
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')


def hits(word, pat):
    return [i + 1 for i in range(len(word) - len(pat) + 1) if word.startswith(pat, i)]


def average(letters, pat):
    cards = {''.join(p) for p in permutations(letters)}
    return cards, F(sum(len(hits(c, pat)) for c in cards), len(cards))


cards, avg = average('PEPPER', 'PEP')
assert len(cards) == 60 == 720 // (6 * 2)
assert set(Counter(''.join(p) for p in permutations('PEPPER')).values()) == {12}  # tile orders per card
assert avg == F(24, 60) == F(2, 5)

# Solution 1: six cards per starting spot, exactly the lists drawn on screen
FILL = {1: 'PEPPER PEPPRE PEPEPR PEPERP PEPRPE PEPREP', 2: 'PPEPER PPEPRE EPEPPR EPEPRP RPEPPE RPEPEP',
        3: 'PEPEPR PRPEPE EPPEPR ERPEPP RPPEPE REPEPP', 4: 'PERPEP PREPEP EPRPEP ERPPEP RPEPEP REPPEP'}
for spot, words in FILL.items():
    assert set(words.split()) == {c for c in cards if spot in hits(c, 'PEP')} and len(words.split()) == 6
assert sum(len(hits(c, 'PEP')) for c in cards) == 4 * 6 == 24
assert hits('PEPEPR', 'PEP') == [1, 3]

# Solution 2
one = F(3, 6) * F(2, 5) * F(2, 4)
assert one == F(12, 120) == F(1, 10) == F(6, 60) and 4 * one == F(2, 5)

# Traps
assert 3 * one == F(3, 10) and 5 * one == F(1, 2)
assert F(3, 6) * F(2, 5) == F(1, 5) and 4 * F(1, 5) == F(4, 5)
for i in range(4):
    assert F(sum(c[i:i + 2] == 'PE' for c in cards), 60) == F(1, 5)
assert Counter(len(hits(c, 'PEP')) for c in cards) == {0: 38, 1: 20, 2: 2}
assert {c for c in cards if len(hits(c, 'PEP')) == 2} == {'PEPEPR', 'RPEPEP'}

# Variant, both ways
vcards, vavg = average('BANANAS', 'ANA')
assert vavg == F(2, 7) and len(vcards) == 420
vone = F(3, 7) * F(2, 6) * F(2, 5)
assert vone == F(12, 210) == F(2, 35) and 5 * vone == F(10, 35) == F(2, 7) == F(5 * 24, 420)


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-359' and 'prompt' in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(json.loads(BANK.read_text()))
assert 'PEPPER' in q['prompt'] and q['correct_index'] == 2 and q['choices'][2] == r'\(\frac{2}{5}\)'

n = json.loads((HERE / 'narration.json').read_text())
assert sum(len(s['lines']) for s in n['scenes']) <= 60
print('ok: 2/5 (C); variant 2/7')
