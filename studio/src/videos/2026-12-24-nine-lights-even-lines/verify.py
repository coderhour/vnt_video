"""Verify c1-095: 3x3 lights, even number on in every row and column (all off counts); variant 3 rows x 5 columns."""
from itertools import combinations, product


def ok(g):
    return all(sum(r) % 2 == 0 for r in g) and all(sum(c) % 2 == 0 for c in zip(*g))


def panels(R, C):
    for b in product((0, 1), repeat=R * C):
        g = tuple(b[r * C:(r + 1) * C] for r in range(R))
        if ok(g):
            yield g


def complete(block):
    """Free block -> forced last light of each row, then a bottom row that evens columns 1..C-1, then the corner (bottom row)."""
    top = [tuple(r) + (sum(r) % 2,) for r in block]
    bot = tuple(sum(c) % 2 for c in list(zip(*top))[:-1])
    return tuple(top) + (bot + (sum(bot) % 2,),)


def block_bijection(R, C, good):
    made = [complete([b[r * (C - 1):(r + 1) * (C - 1)] for r in range(R - 1)]) for b in product((0, 1), repeat=(R - 1) * (C - 1))]
    assert all(map(ok, made))                       # right column comes out even without being set on purpose
    assert len(set(made)) == len(made) and set(made) == set(good)
    return len(made)


choices, correct_index = [8, 16, 32, 64, 512], 1
G = list(panels(3, 3))
assert len(G) == 16 == choices[correct_index] == 2 * 2 * 2 * 2
assert block_bijection(3, 3, G) == 16
assert ((0, 0, 0),) * 3 in G                        # all off counts

# worked example, step by step as spoken
g = complete([(1, 1), (1, 0)])
assert g == ((1, 1, 0), (1, 0, 1), (0, 1, 1))
assert sum(g[0][:2]) == 2 and g[0][2] == 0          # top row two on -> third off
assert sum(g[1][:2]) == 1 and g[1][2] == 1          # second row one on -> third on
assert g[0][0] + g[1][0] == 2 and g[2][0] == 0      # column 1 two on -> bottom off
assert g[0][1] + g[1][1] == 1 and g[2][1] == 1      # column 2 one on -> bottom on
assert sum(g[2][:2]) == 1 and g[2][2] == 1          # bottom row one so far -> corner on

# solution 2: by number of lit rows
even_rows = [r for r in product((0, 1), repeat=3) if sum(r) % 2 == 0]
assert {sum(r) for r in even_rows} == {0, 2} and sum(any(r) for r in even_rows) == 3
by = {k: [p for p in G if sum(map(any, p)) == k] for k in range(4)}
assert [len(by[k]) for k in range(4)] == [1, 0, 9, 6]
assert all(len({r for r in p if any(r)}) == 1 for p in by[2])      # both lit rows use the same two columns
assert len(list(combinations(range(3), 2))) == 3 and 3 * 3 == 9
assert all(sum(map(sum, p)) == 6 and all(sum(c) == 2 for c in zip(*p)) for p in by[3])
assert all(sorted(r.index(0) for r in p) == [0, 1, 2] for p in by[3]) and 3 * 2 * 1 == 6
assert 1 + 9 + 6 == 16

# traps
assert 2 ** 3 == choices[0]                         # three of the four free lights (bank note)
line = {(0, c) for c in range(3)} | {(r, 0) for r in range(3)}
assert len(line) == 5 and 2 ** 5 == choices[2]      # top row and left column free
assert 2 * 3 == 6 and 2 ** 6 == choices[3]          # top two rows free
assert 2 ** 9 == choices[4]                         # everything free (bank note)
assert sum(sum(r) % 2 for r in product((0, 1), repeat=3)) > 0      # a full row set freely can be odd

# variant
V = list(panels(3, 5))
assert block_bijection(3, 5, V) == len(V) == 2 ** (2 * 4) == 256
assert 256 not in choices + [15, 63, 1024]          # not a parent's or sibling's result
print("OK: 16 (choice B) = 1 + 9 + 6; variant 3x5 -> 256")
