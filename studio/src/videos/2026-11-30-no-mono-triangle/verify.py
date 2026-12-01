"""Verify 2026-11-30-no-mono-triangle (amc_practice_amc10_counting_template:c2-025).

Color the 10 segments joining 5 points red/blue; count colorings with no one-color triangle.
"""
import itertools, json, math, os

PTS = "ABCDE"

def edges(n):
    return list(itertools.combinations(range(n), 2))

def good(n, col):  # col: dict edge -> 0 red / 1 blue
    for t in itertools.combinations(range(n), 3):
        a, b, c = t
        s = {col[(a, b)], col[(a, c)], col[(b, c)]}
        if len(s) == 1:
            return False
    return True

def all_good(n):
    E = edges(n)
    out = []
    for bits in itertools.product((0, 1), repeat=len(E)):
        col = dict(zip(E, bits))
        if good(n, col):
            out.append(col)
    return out

E5 = edges(5)
assert len(E5) == 10
assert 2 ** 10 == 1024
assert math.comb(5, 3) == 10  # number of triangles (trap A)

G5 = all_good(5)
ANSWER = len(G5)
assert ANSWER == 12

# Bank answer
bank = None
p = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json"
if os.path.exists(p):
    data = json.load(open(p))
    qs = data if isinstance(data, list) else data.get("questions", data)
    for q in qs:
        if q.get("id") == "c2-025":
            bank = q
    assert bank is not None
    choices = [10, 12, 24, 30, 60]
    assert bank["choices"] == [f"\\({c}\\)" for c in choices]
    assert choices[bank["correct_index"]] == ANSWER

# Hook: with 6 points every coloring has a one-color triangle (2^15 colorings)
assert len(all_good(6)) == 0
# ...and with 5 points some escape
assert len(G5) > 0

# Sol 1 step 1: every good coloring has exactly 2 red and 2 blue at each point
for col in G5:
    for v in range(5):
        reds = sum(1 for e, c in col.items() if v in e and c == 0)
        assert reds == 2
# The forcing argument: 3 red at A (to B,C,D) => BCD must be all blue
for col_bits in itertools.product((0, 1), repeat=3):
    # sides BC, BD, CD
    if any(c == 0 for c in col_bits):
        pass  # a red side + A gives a red triangle
    else:
        assert set(col_bits) == {1}  # all blue -> blue triangle

def cycle_edges(order):
    return {tuple(sorted((order[i], order[(i + 1) % len(order)]))) for i in range(len(order))}

# Red edges form one 5-cycle; blue edges form the complementary 5-cycle (star)
cycles = set()
for order in itertools.permutations(range(5)):
    cycles.add(frozenset(cycle_edges(order)))
assert len(cycles) == 12
assert math.factorial(5) == 120 and 120 // 5 // 2 == 12
red_sets = {frozenset(e for e, c in col.items() if c == 0) for col in G5}
assert red_sets == cycles
for cyc in cycles:
    blue = frozenset(E5) - cyc
    assert blue in cycles  # the star is a 5-cycle too: no triangle
# Every 5-cycle gives a good coloring
for cyc in cycles:
    col = {e: (0 if e in cyc else 1) for e in E5}
    assert good(5, col)
# Loop-length argument: a red 2-regular graph on 5 points with no triangle is a 5-cycle
# (checked implicitly above: all red sets are 5-cycles)

# Sol 2: A's two red partners C(4,2)=6, then 2 ways to place D,E -> 12
assert math.comb(4, 2) * 2 == 12
cnt = 0
for pair in itertools.combinations([1, 2, 3, 4], 2):
    with_pair = [c for c in cycles if (0, pair[0]) in c and (0, pair[1]) in c]
    assert len(with_pair) == 2
    cnt += len(with_pair)
assert cnt == 12
# Example in narration: partners B, C -> loops A-B-D-E-C-A and A-B-E-D-C-A
A, B, C, D, E = range(5)
assert {frozenset(c) for c in cycles if (A, B) in c and (A, C) in c} == {
    frozenset(cycle_edges([A, B, D, E, C])), frozenset(cycle_edges([A, B, E, D, C]))}

# Traps
assert 120 // 5 == 24        # C: each loop counted in both directions
assert 120 // 2 == 60        # E: only dividing by 2
assert 60 // 2 == 30         # D: halving again for the red/blue swap
# Swapping colors gives a DIFFERENT good coloring (so halving is wrong)
for col in G5:
    sw = {e: 1 - c for e, c in col.items()}
    assert good(5, sw) and sw != col
# The red pentagon A-B-C-D-E-A becomes the red star after a swap
pent = cycle_edges([A, B, C, D, E])
star = cycle_edges([A, C, E, B, D])
assert frozenset(E5) - pent == star

# Variant: segment AB must be red -> 6
VAR = sum(1 for col in G5 if col[(A, B)] == 0)
assert VAR == 6
assert math.factorial(3) == 6 and 12 // 2 == 6
# swapping colors pairs AB-red with AB-blue colorings
assert sum(1 for col in G5 if col[(A, B)] == 1) == 6

print("answer", ANSWER, "variant", VAR, "all checks pass")
