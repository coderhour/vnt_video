"""Every number in narration.json / on screen for ep 11 "20 Questions to a Million" (math-ai).
Halving questions, powers of 2, the animal decision tree, ep 1's 0-255 as 8 bits, the challenge.
Run: python3 studio/src/videos/2026-12-08-ai-20-questions/verify.py"""
from math import ceil


def worst_case(n):
    """Fewest yes/no questions that ALWAYS find a secret among n, by brute force over the halving strategy
    (ask 'more than the middle?', keep the bigger half in the worst case)."""
    q = 0
    while n > 1:
        n = ceil(n / 2)
        q += 1
    return q


def lucky_case(n):
    q = 0
    while n > 1:
        n = n // 2
        q += 1
    return q


def fewest(n):
    """Lower bound: q answers give only 2**q different answer patterns, so q questions can tell apart at most 2**q
    secrets. Fewest q with 2**q >= n. Must equal the halving strategy's worst case (so halving is the best you can do)."""
    q = next(q for q in range(64) if 2 ** q >= n)
    assert q == worst_case(n)
    return q


for n in range(1, 5000):
    fewest(n)

# 1. Hook: any whole number from 1 to 1,000,000 in 20 questions.
assert 2 ** 20 == 1_048_576 >= 1_000_000 > 2 ** 19 == 524_288
assert fewest(1_000_000) == 20

# 2. The game 1..16, secret 11, questions "is it more than m?" with m = the middle of what's left.
lo, hi, secret, log = 1, 16, 11, []
while lo < hi:
    m = (lo + hi) // 2
    yes = secret > m
    log.append((m, 'yes' if yes else 'no', hi - lo + 1))
    lo, hi = (m + 1, hi) if yes else (lo, m)
print('1-16 game:', log, '->', lo)
assert lo == secret
assert log == [(8, 'yes', 16), (12, 'no', 8), (10, 'yes', 4), (11, 'no', 2)]
# ranges said: yes -> 9..16; no -> 9..12 ("nine, ten, eleven or twelve"); yes -> 11..12; no -> 11
sizes = [s for _, _, s in log] + [1]
assert sizes == [16, 8, 4, 2, 1]  # "sixteen, eight, four, two, one"
assert len(log) == 4 == fewest(16)
# bad question "is it seven?": a no (15 of 16 secrets) rules out one number
assert sum(1 for s in range(1, 17) if s != 7) == 15
# good question "more than eight?": either answer rules out 8
assert len([s for s in range(1, 17) if s > 8]) == 8 == len([s for s in range(1, 17) if s <= 8])

# 3. Doubling: q questions -> 2**q answer patterns (leaves of the tree). "two to the fourth power" = 16.
DOUBLING = {q: 2 ** q for q in range(0, 11)}
print('doubling:', DOUBLING)
assert [DOUBLING[q] for q in (1, 2, 3, 4)] == [2, 4, 8, 16]
assert 2 * 2 * 2 * 2 == 16

# 4. Try it 1: 1..1,000 -> 10 questions. 2**8 = 256, 2**9 = 512 < 1,000 <= 1,024 = 2**10.
assert [2 ** q for q in range(1, 11)] == [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024]
assert 2 ** 9 == 512 < 1000 <= 1024 == 2 ** 10
assert fewest(1000) == 10

# 5. Scale: halving a million. Worst case keeps the bigger half (rounds up).
n, seq = 1_000_000, [1_000_000]
while n > 1:
    n = ceil(n / 2)
    seq.append(n)
print('halving a million (worst case):', seq)
assert seq[:4] == [1_000_000, 500_000, 250_000, 125_000]  # said: five hundred thousand, two hundred fifty thousand, ...
assert len(seq) - 1 == 20                                  # "by the twentieth answer, only one number is left"
assert lucky_case(1_000_000) == 19                         # lucky answers can finish one sooner: hence "by", not "after exactly"
# thirty questions: over a billion
assert 2 ** 30 == 1_073_741_824 > 1_000_000_000

# 6. The animal tree (each fact chosen to be clear-cut for these 8 animals).
ANIMALS = {  #          feathers fur   flies  (asked only inside a branch:) webbed_feet legs
    'eagle':   dict(feathers=1, fur=0, flies=1, webbed=0, legs=1),
    'duck':    dict(feathers=1, fur=0, flies=1, webbed=1, legs=1),
    'penguin': dict(feathers=1, fur=0, flies=0, webbed=1, legs=1),
    'ostrich': dict(feathers=1, fur=0, flies=0, webbed=0, legs=1),
    'dog':     dict(feathers=0, fur=1, flies=0, webbed=None, legs=1),  # webbed not used on this branch
    'bat':     dict(feathers=0, fur=1, flies=1, webbed=None, legs=1),
    'frog':    dict(feathers=0, fur=0, flies=0, webbed=None, legs=1),
    'shark':   dict(feathers=0, fur=0, flies=0, webbed=None, legs=0),
}
assert 2 ** 3 == 8 == len(ANIMALS) and fewest(8) == 3
# TREE: question -> (yes subtree, no subtree); leaves are animal names. Yes = left branch on screen.
TREE = ('feathers', ('flies', ('webbed', 'duck', 'eagle'), ('webbed', 'penguin', 'ostrich')),
                    ('fur', ('flies', 'bat', 'dog'), ('legs', 'frog', 'shark')))


def walk(tree, answers):
    for a in answers:
        q, yes, no = tree
        tree = yes if a == 'yes' else no
    return tree


def path(tree, name, sofar=()):
    if isinstance(tree, str):
        return sofar if tree == name else None
    q, yes, no = tree
    return path(yes, name, sofar + ('yes',)) or path(no, name, sofar + ('no',))


paths = {a: path(TREE, a) for a in ANIMALS}
print('tree paths:', paths)
assert all(len(p) == 3 for p in paths.values()) and len(set(paths.values())) == 8  # every animal: its own 3 answers
# the tree's answers agree with the table
for a, p in paths.items():
    t = TREE
    for ans in p:
        q, yes, no = t
        assert ANIMALS[a][q] == (1 if ans == 'yes' else 0), (a, q)
        t = yes if ans == 'yes' else no
# Try it 2: no, no, yes -> frog
assert walk(TREE, ['no', 'no', 'yes']) == 'frog'


def split(group, q):
    y = [a for a in group if (ANIMALS[a][q] if q != 'is_penguin' else a == 'penguin')]
    return len(y), len(group) - len(y)


ALL = list(ANIMALS)
FIRST = {q: split(ALL, q) for q in ('is_penguin', 'fur', 'flies', 'feathers')}
print('first-question splits:', FIRST)
assert FIRST == {'is_penguin': (1, 7), 'fur': (2, 6), 'flies': (3, 5), 'feathers': (4, 4)}
# "Is it a penguin?" first: a no leaves 7, which needs 3 more -> 4 questions in the worst case
assert 1 + fewest(7) == 4
# on the no-feathers branch: fur splits 2 and 2, flies only 1 and 3 -> fur goes next
OTHERS = ['dog', 'bat', 'frog', 'shark']
assert split(OTHERS, 'fur') == (2, 2) and split(OTHERS, 'flies') == (1, 3)
BIRDS = ['eagle', 'duck', 'penguin', 'ostrich']
assert split(BIRDS, 'flies') == (2, 2)

# 7. Where it breaks: learn "bird or not?" from eagle, duck, dog, frog, knowing only "flies?" and "fur?".
TRAIN = {'eagle': 1, 'duck': 1, 'dog': 0, 'frog': 0}  # 1 = bird
assert all(ANIMALS[a]['flies'] == bird for a, bird in TRAIN.items())       # "can it fly?" sorts all four perfectly
assert not all(ANIMALS[a]['fur'] == 1 - bird for a, bird in TRAIN.items())  # "fur?" does not (frog: no fur, not a bird)
rule = lambda a: ANIMALS[a]['flies'] == 1                                   # the learned rule: flies -> bird
assert rule('bat') is True and ANIMALS['bat']['feathers'] == 0             # bat: "bird!" (wrong)
assert rule('penguin') is False and ANIMALS['penguin']['feathers'] == 1    # penguin: "not a bird!" (wrong)

# 8. Bits: ep 1's gray 0..255 = 256 values = 2**8 = 8 bits. The kitten's bright fur, 196 (ep 1), by halving questions.
assert len(range(0, 256)) == 256 == 2 ** 8
lo, hi, secret, qs = 0, 255, 196, []
while lo < hi:
    m = (lo + hi + 1) // 2  # "is it m or more?"
    yes = secret >= m
    qs.append((m, 'yes' if yes else 'no'))
    lo, hi = (m, hi) if yes else (lo, m - 1)
print('196 by halving questions:', qs)
assert lo == 196 and len(qs) == 8
assert qs == [(128, 'yes'), (192, 'yes'), (224, 'no'), (208, 'no'), (200, 'no'), (196, 'yes'), (198, 'no'), (197, 'no')]
bits = ''.join('1' if a == 'yes' else '0' for _, a in qs)
assert bits == '11000100' == format(196, '08b') and int(bits, 2) == 196 == 128 + 64 + 4

# 9. Challenge: 1..500 -> 9 questions. Slips: 8 (2**8 = 256 too few), 10 (one too many), 250 (halved once), 500 (one per number).
assert 2 ** 8 == 256 < 500 <= 512 == 2 ** 9
assert fewest(500) == 9
choices = [8, 9, 10, 250, 500]
assert [c for c in choices if c == fewest(500)] == [9]
assert 500 // 2 == 250 and fewest(500) not in (8, 10, 250, 500)
# challenge numbers differ from the try-its (1,000 questions; the 8 animals / no, no, yes)
assert 500 != 1000

print('all checks pass')
