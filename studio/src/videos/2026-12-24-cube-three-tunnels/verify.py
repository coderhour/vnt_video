"""Verify amc_practice_amc8_mock_test_template:c2-623: 4x4x4 cube, a middle 2x2 hole straight through between every pair of opposite
faces. Surface area, inside too?  Choices 72,96,120,144,168, correct_index 2 (120). Variant: 5x5x5 with 1x1 holes -> 192."""
from collections import Counter
CH = [72, 96, 120, 144, 168]
D = [(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]


def solid(n, h):
    lo = (n - h) // 2; m = lambda t: lo <= t < lo + h
    return {(x, y, z) for x in range(n) for y in range(n) for z in range(n) if (m(x) + m(y) + m(z)) < 2}


def split(S, n):
    """exposed unit faces: on the big cube's outside / inside the holes; plus faces shown per small cube"""
    out = ins = 0; per = Counter()
    for c in S:
        for d in D:
            q = tuple(a + b for a, b in zip(c, d))
            if q not in S:
                per[c] += 1
                if all(0 <= t < n for t in q): ins += 1
                else: out += 1
    return out, ins, per


S = solid(4, 2); out, ins, per = split(S, 4)
assert (out, ins) == (72, 48) and out + ins == 120 == CH[2]
# solution 1
assert 4 * 4 == 16 and 6 * 16 == 96 and 6 * (2 * 2) == 24 and 96 - 24 == 72
assert 2 + 2 + 2 + 2 == 8 and (4 - 2) / 2 == 1 and 6 * 8 == 48 and 72 + 48 == 120 and 96 < 120
room = {(x, y, z) for x in (1, 2) for y in (1, 2) for z in (1, 2)}
assert not room & S
# the middle room has no wall: every neighbour of a room cube is empty too
assert all(tuple(a + b for a, b in zip(c, d)) not in S for c in room for d in D)
# solution 2: 8 corner cubes show 3 faces, 24 edge cubes show 4
kinds = Counter((sum(t in (0, 3) for t in c), per[c]) for c in S)
assert kinds == {(3, 3): 8, (2, 4): 24} and 12 * 2 == 24
assert 6 - 3 == 3 and 6 - 2 == 4 and 8 * 3 == 24 and 24 * 4 == 96 and 24 + 96 == 120
assert 64 - 6 * 4 - 8 == 32 == len(S)     # face middles (4 on each of 6 faces) and the 8 in the centre are gone
# traps as spoken
assert out == 72 == CH[0]                                             # A outside only
assert sum(split(solid(4, 0), 4)[:2]) == 96 == CH[1]                   # B plain cube
assert 96 + 48 == 144 == CH[3] and 144 - 24 == 120                     # D openings not removed
assert 4 * 8 == 32 and 3 * 32 == 96 and 72 + 96 == 168 == CH[4]        # E three full tunnels
assert 2 * 8 == 16 and 3 * 16 == 48 and 168 - 48 == 120                # each tunnel has no wall for 2 units in the room
# variant
V = solid(5, 1); o, i, _ = split(V, 5)
assert (o, i) == (144, 48) and o + i == 192 and 192 not in CH
assert 6 * 25 == 150 and 150 - 6 == 144 and (5 - 1) / 2 == 2 and 4 * 2 == 8 and 6 * 8 == 48 and 144 + 48 == 192
# pre-pause labels are only the sides 4 and 2: areas, not lengths, are asked, so the true-scale figure measures nothing
assert not {4, 2} & set(CH)
print('OK: 120 (choice C), variant 192')
