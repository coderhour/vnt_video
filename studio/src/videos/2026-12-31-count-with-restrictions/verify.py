"""AMC 10 Core Strategies #4: Count with restrictions. Brute-force checks for every number said in the video.
Sources: all own questions, written for this video: demo (3 cats, 2 dogs), ex1 (car seats), ex2 (parade),
ex3 and hook (2 x 5 grid, no blue in the middle column), trap 2 (even three-digit numbers), challenge (the Lees)."""
from itertools import combinations, permutations, product
from math import factorial


def adj(p, a, b):
    return abs(p.index(a) - p.index(b)) == 1


# demo: cats a b c, dogs R S, dogs not adjacent
lines = list(permutations("abcRS"))
apart = [p for p in lines if not adj(p, "R", "S")]
glued = [p for p in lines if adj(p, "R", "S")]
assert len(apart) == 6 * 4 * 3 == 72
assert len(glued) == 48 == factorial(4) * 2 and 48 + 72 == 120 == len(lines)  # tip 1
# safe: gap construction builds each allowed line exactly once, second dog always has 3 gaps
built = []
for cats in permutations("abc"):
    for g1 in range(4):
        rest = [g for g in range(4) if g != g1]
        assert len(rest) == 3
        for g2 in rest:
            row = []
            for g in range(4):
                row += ["R"] if g == g1 else ["S"] if g == g2 else []
                row += [cats[g]] if g < 3 else []
            built.append(tuple(row))
assert len(built) == len(set(built)) and set(built) == set(apart)

# trap 1: only the two inside gaps
assert sum(p[0] in "abc" and p[-1] in "abc" for p in apart) == 6 * 2 * 1 == 12
# trap: dogs look the same -> choose 2 of the 4 gaps
assert len({"".join("D" if c in "RS" else c for c in p) for p in apart}) == 6 * len(list(combinations(range(4), 2)))
# trap 3: figure dog dog cat dog cat cat: not all together, two still touch
fig = "DDCDCC"
assert "DDD" not in fig and "DD" in fig and fig.count("D") == 3

# ex1: seats 0 = driver, 1 = front passenger, 2-4 = back
car = [p for p in permutations(["Mom", "Dad", "Mia", "Leo", "Zoe"]) if p[0] in ("Mom", "Dad") and p.index("Leo") >= 2]
assert len(car) == 2 * 3 * 6 == 36
# Mia before Leo: seats left for Leo in the back
assert len({2, 3, 4} - {2}) == 2 and len({2, 3, 4} - {1}) == 3

# ex2: B band, D dragon, S ship, C clown, x y z other floats
fl = list(permutations("BDSCxyz"))
trio = [p for p in fl if adj(p, "B", "D") and adj(p, "B", "S")]
ends_ok = lambda p: p[0] != "C" and p[-1] != "C"
ex2 = [p for p in trio if ends_ok(p)]
assert len(ex2) == 2 * 3 * 24 == 144
assert {"".join(c for c in p if c in "BDS") for p in ex2} == {"DBS", "SBD"}
together = [p for p in fl if max(map(p.index, "BDS")) - min(map(p.index, "BDS")) == 2]
assert 1 * 3 * 24 == 72                                    # A: no flip
assert len(trio) == 2 * 120 == 240                         # C: no clown rule
assert 2 * 2 * 3 * 24 == 288                               # D: two separate flips
assert sum(map(ends_ok, together)) == 6 * 3 * 24 == 432    # E: any order inside the block
c2 = [72, 144, 240, 288, 432]
assert c2 == sorted(c2) and "ABCDE"[c2.index(len(ex2))] == "B"

# ex3: columns (top, bottom); 0 blue, 1 orange, 2 purple
cols = [c for c in product(range(3), repeat=2) if c[0] != c[1]]
nxt = lambda c: [d for d in cols if d[0] != c[0] and d[1] != c[1]]
assert len(cols) == 6 and all(len(nxt(c)) == 3 for c in cols)
assert nxt((1, 2)) == [(0, 1), (2, 0), (2, 1)]  # top blue: 1 way, top purple: 2 ways (one is the swap)


def grids(mid_ok):
    n = 0
    for g in product(range(3), repeat=10):
        t, b = g[:5], g[5:]
        n += (mid_ok(t[2], b[2]) and all(r[i] != r[i + 1] for r in (t, b) for i in range(4))
              and all(t[i] != b[i] for i in range(5)))
    return n


ans = grids(lambda x, y: x and y)
assert ans == 2 * 3 ** 4 == 162 and 3 ** 4 == 81
assert 2 * 2 ** 4 == 32            # A: only two ways per new column (misses the swap)
assert 1 * 81 == 81                # B: middle column counted once
assert 2 * 2 * 81 == 324           # D: middle squares may match
assert grids(lambda x, y: True) == 6 * 81 == 486  # E: no "no blue" rule
c3 = [32, 81, 162, 324, 486]
assert "ABCDE"[c3.index(ans)] == "C"

# trap 2: even three-digit numbers, different digits from 1 to 5
ev = [p for p in permutations(range(1, 6), 3) if p[2] % 2 == 0]
assert len(ev) == 2 * 4 * 3 == 24
left = {len({2, 4} - set(p)) for p in permutations(range(1, 6), 2)}
assert left == {0, 1, 2}

assert factorial(3) == 6  # tip 2: three free friends in a block

# challenge
from challenge_verify import v_count_with_restrictions
assert v_count_with_restrictions() == (288, 162)
assert factorial(4) * 2 * 6 == 288 and 24 * 6 == 144            # 144: Lees not swapped
assert 48 * 4 * 3 * 2 == 1152 and factorial(5) * 4 * 3 * 2 == 2880  # end gaps too; no Lee rule
assert factorial(5) * 6 * 5 * 4 == 14400                         # no Lee rule, end gaps too

print("restrictions: all checks pass")

# ---- what the video draws (figures.json is imported by the scenes) ----
import json
from pathlib import Path
F = json.loads((Path(__file__).parent / "figures.json").read_text())
ok_grid = lambda g: all(c[0] != c[1] for c in g) and all(a[r] != b[r] for a, b in zip(g, g[1:]) for r in (0, 1))
assert ok_grid(F["fill"]) and "B" not in F["fill"][2]                       # the filled grid obeys the rule
clash = [(i, r) for i in range(4) for r in (0, 1) if F["clash"][i][r] == F["clash"][i + 1][r]]
assert clash == [(1, 0)] and all(c[0] != c[1] for c in F["clash"])          # hook: one equal pair, top of columns 2-3
assert F["fill"][2] == F["start"] and F["fill"][3] in F["next"]
allc = [a + b for a in "BOP" for b in "BOP" if a != b]
nx = lambda c: {d for d in allc if d[0] != c[0] and d[1] != c[1]}
assert sorted(F["cols"]) == sorted(allc) and set(F["next"]) == nx(F["start"]) and len(F["next"]) == 3
for p in F["recolor"]:
    m = dict(zip("BOP", p))
    rc = lambda c: m[c[0]] + m[c[1]]
    assert {rc(c) for c in F["next"]} == nx(rc(F["start"]))
assert len(set(F["catOrders"])) == 6 and all(sorted(o) == list("ABC") for o in F["catOrders"])
assert abs(F["line"].index("1") - F["line"].index("2")) > 1 and F["line"].replace("1", "").replace("2", "") == "ABC"
assert len(set(F["parade"])) == 7 and len(set(map(tuple, F["trio"]))) == 6
assert [t[1] == "band" for t in F["trio"]] == [True, True, False, False, False, False]
assert F["five"][0] != "clown" != F["five"][-1] and len(F["five"]) == 5
seat = F["seats"]  # driver, front, back x 3 (final seating of example 1)
assert seat[0] in ("Mom", "Dad") and seat.index("Leo") >= 2 and len(set(seat)) == 5
for a, b, n in F["fronts"]:
    assert n == {2: "2 choices", 1: "1 choice", 0: "none"}[len({"2", "4"} - {a, b})]
assert F["apart"] == fig and F["bars"] == [len(glued), len(apart)]
print("figures: all checks pass")
