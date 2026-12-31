# Merge into .claude/skills/math-formula/challenges_verify.py. Self-contained imports.
def v_count_with_restrictions():
    from itertools import permutations, product
    # seats: L, M = the Lees, A, B, C = other adults, x, y, z = children
    seatings = 0
    for p in permutations("LMABCxyz"):
        if abs(p.index("L") - p.index("M")) != 1:
            continue
        kids = [i for i, c in enumerate(p) if c in "xyz"]
        if all(0 < i < 7 and p[i - 1] not in "xyz" and p[i + 1] not in "xyz" for i in kids):
            seatings += 1
    # short: 2 x 5 grid, 3 colours (0 = blue), sides never match, no blue in the middle column
    grids = 0
    for g in product(range(3), repeat=10):
        t, b = g[:5], g[5:]
        if t[2] and b[2] and all(x != y for x, y in zip(t, b)) and all(
                r[i] != r[i + 1] for r in (t, b) for i in range(4)):
            grids += 1
    return seatings, grids
