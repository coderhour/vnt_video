"""Every number in narration.json / on screen for ep 2 "Words on a Map" (math-ai): toy word maps, try-its, scale facts,
challenge. Distances are plain straight-line (Euclidean) distances: the kid only counts squares in one column,
but the "nearest" claims are checked over every word. Run: python3 studio/src/videos/2026-12-07-ai-word-map/verify.py"""
import math

# 0. Spelling doesn't follow meaning: letter edits (Levenshtein) between the hook words.
def edits(a, b):
    d = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        prev, d[0] = d[0], i
        for j, cb in enumerate(b, 1):
            prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (ca != cb))
    return d[-1]
assert edits('cat', 'car') == 1        # "differ by just one letter"
assert edits('cat', 'kitten') == 5     # "look really different" (5 letter changes, twice as long)
assert sum(x != y for x, y in zip('cat', 'car')) == 1 and 'cat'[:2] == 'car'[:2]

def dist(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1])

def nearest(words, p, skip=()):
    return min((w for w in words if w not in skip), key=lambda w: dist(words[w], p))

# 1. Map 1. Across: 0 = machine ... 10 = animal. Up: 0 = tiny ... 10 = huge. Ordered pair = (across, up).
MAP1 = {'kitten': (9, 1), 'cat': (9, 2), 'dog': (9, 4), 'elephant': (9, 9),
        'bike': (1, 3), 'car': (1, 6), 'truck': (1, 9)}
ANIMALS, MACHINES = ['kitten', 'cat', 'dog', 'elephant'], ['bike', 'car', 'truck']
assert all(0 <= v <= 10 for p in MAP1.values() for v in p)
assert all(MAP1[w][0] == 9 for w in ANIMALS) and all(MAP1[w][0] == 1 for w in MACHINES)
ups = lambda ws: [MAP1[w][1] for w in ws]
assert ups(ANIMALS) == sorted(ups(ANIMALS)) and ups(MACHINES) == sorted(ups(MACHINES))  # size order: kitten < cat < dog < elephant, bike < car < truck
# "cat and car sit on opposite sides" / "cat and kitten right next door"
assert dist(MAP1['cat'], MAP1['kitten']) == 1 and nearest(MAP1, MAP1['cat'], skip={'cat'}) == 'kitten'
assert MAP1['cat'][0] - MAP1['car'][0] == 8 and dist(MAP1['cat'], MAP1['car']) > 8
# "truck is far away": the farthest word from cat
assert max(MAP1, key=lambda w: dist(MAP1[w], MAP1['cat'])) == 'truck'
# pet corner = animal side (across >= 5) and not too big (up <= 5): kitten, cat, dog; elephant is an animal but too big
PET = {w for w, (x, y) in MAP1.items() if x >= 5 and y <= 5}
assert PET == {'kitten', 'cat', 'dog'}
print('map 1 distances from cat:', {w: round(dist(MAP1[w], MAP1['cat']), 2) for w in MAP1})

# 2. Try-it 1: a new word at (1, 8). Nearest word? Animal or machine? -> truck (1 square), car (2 squares); machine; it's "bus".
NEW = (1, 8)
d1 = {w: dist(MAP1[w], NEW) for w in MAP1}
print('try-it 1 distances from (1, 8):', {w: round(v, 2) for w, v in d1.items()})
assert nearest(MAP1, NEW) == 'truck' and d1['truck'] == 1 and d1['car'] == 2
assert sorted(d1.values())[1] == 2  # the runner-up is car, 2 squares (counted in the same column)
assert NEW[0] < 5  # machine side
# the swap slip: (8, 1) is a different spot, right next to kitten
SWAP = (NEW[1], NEW[0])
assert SWAP == (8, 1) and nearest(MAP1, SWAP) == 'kitten' and dist(MAP1['kitten'], SWAP) == 1
assert SWAP[0] > 5  # animal side

# 3. Map 2 (word math). Across: 0 = cat-like ... 10 = dog-like. Up: age, 0 = baby ... 10 = grown-up.
MAP2 = {'cat': (1, 7), 'dog': (9, 7), 'puppy': (9, 3), 'kitten': (1, 3)}
sub = lambda p, q: (p[0] - q[0], p[1] - q[1])
add = lambda p, q: (p[0] + q[0], p[1] + q[1])
move = sub(MAP2['puppy'], MAP2['dog'])           # puppy - dog
assert (9 - 9, 3 - 7) == move == (0, -4)          # "zero across, four down"
land = add(MAP2['cat'], move)                    # + cat
assert (1 + 0, 7 - 4) == land == (1, 3)
assert nearest(MAP2, land) == 'kitten' and MAP2['kitten'] == land  # lands exactly on kitten
assert nearest(MAP2, land, skip={'puppy', 'dog', 'cat'}) == 'kitten'  # also with the input words left out (as the paper does)
assert sub(MAP2['kitten'], MAP2['cat']) == move   # "grown-up to baby is the same move for both animals"
assert sub(MAP2['dog'], MAP2['cat']) == sub(MAP2['puppy'], MAP2['kitten']) == (8, 0)  # the across move matches too
assert nearest(MAP2, MAP2['kitten'], skip={'kitten'}) == 'cat'  # kitten is still nearest to cat (4 vs 8)
assert all(0 <= v <= 10 for p in MAP2.values() for v in p)
print('word math: puppy - dog =', move, '; + cat =', land, '-> kitten')

# 4. Scale-up facts (Mikolov et al. 2013, "Efficient Estimation of Word Representations in Vector Space", arXiv:1301.3781):
#    sec. 1.1: vector("King") - vector("Man") + vector("Woman") "results in a vector that is closest to ... Queen";
#    word vectors of 300, 640 and 1000 dimensions in its experiments (Tables 2-6) -> said as "hundreds of directions";
#    trained on a Google News corpus of about 6B tokens (sec. 4.2) -> said only as "huge amounts of text";
#    vocabulary restricted to the 1 million most frequent words (sec. 4.2) -> the honest limit "only words it has read".
DIMS = [300, 640, 1000]
assert all(d >= 100 for d in DIMS) and sum(100 <= d < 1000 for d in DIMS) >= 2  # "hundreds"
assert all(d > 2 for d in DIMS)  # "not just two"

# 5. Challenge: big (3, 9) -> small (3, 1); same move from tall (6, 8) -> (6, 0). Wrong choices = real slips.
big, small, tall = (3, 9), (3, 1), (6, 8)
mv = sub(small, big)
assert mv == (0, -8)
ans = add(tall, mv)
assert ans == (6, 0)
slips = {'(0, −8)': mv,                                   # wrote the move, forgot to add it to tall
         '(−2, 8)': (tall[0] + mv[1], tall[1]),           # moved the wrong coordinate (across instead of up)
         '(6, 16)': (tall[0] - mv[0], tall[1] - mv[1]),   # added 8 instead of subtracting (wrong sign)
         '(3, 1)': small}                                 # copied small's spot
assert all(v != ans for v in slips.values()) and len(set(slips.values())) == 4
CHOICES = ['(0, −8)', '(6, 0)', '(−2, 8)', '(6, 16)', '(3, 1)']
assert CHOICES[1] == f'({ans[0]}, {ans[1]})' and set(CHOICES) - {'(6, 0)'} == set(slips)
print('challenge answer B', ans)
print('all checks pass')
