"""4x4 lamps, a move flips a whole row or column: how many patterns? Buttons 0..R-1 = rows, R..R+C-1 = columns."""
import json
from collections import defaultdict
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent


def button(b, R, C):
    return sum(1 << (r * C + c) for r in range(R) for c in range(C) if (r == b if b < R else c == b - R))


def reach(R, C):
    """Real move sequences (BFS over pictures), independent of the press-or-skip argument."""
    masks = [button(b, R, C) for b in range(R + C)]
    seen, layer = {0}, {0}
    while layer:
        layer = {s ^ m for s in layer for m in masks} - seen
        seen |= layer
    return seen


def pic(plan, R, C):
    s = 0
    for b, used in enumerate(plan):
        if used:
            s ^= button(b, R, C)
    return s


def rows(s, R, C):
    return [tuple(s >> (r * C + c) & 1 for c in range(C)) for r in range(R)]


def opp(t):
    return tuple(1 - x for x in t)


def check(R, C, ans):
    seen = reach(R, C)
    assert len(seen) == ans
    # solution 1: every picture comes from exactly one plan and its opposite
    by = defaultdict(list)
    for plan in product((0, 1), repeat=R + C):
        by[pic(plan, R, C)].append(plan)
    assert set(by) == seen and all(len(v) == 2 and v[0] == opp(v[1]) for v in by.values())
    assert 2 ** (R + C) // 2 == ans
    # solution 2: the pictures are exactly "any top row, each other row a copy or its opposite"
    built = {(top, *rest) for top in product((0, 1), repeat=C) for rest in product((top, opp(top)), repeat=R - 1)}
    assert built == {tuple(rows(s, R, C)) for s in seen} and 2 ** C * 2 ** (R - 1) == ans
    return seen


CHOICES = [32, 64, 128, 256, 65536]
seen = check(4, 4, 128)
assert CHOICES[2] == 128
check(3, 4, 64)  # variant

# pictures drawn on screen
def show(*b, R=4, C=4):
    plan = [0] * (R + C)
    for x in b:
        plan[x] ^= 1
    return ["".join("#" if x else "." for x in r) for r in rows(pic(plan, R, C), R, C)]


ALL = range(8)
assert show(0) == ["####"] + ["...."] * 3 == show(0, *ALL) == show(1, 2, 3, 4, 5, 6, 7)
assert show(0, 4) == [".###", "#...", "#...", "#..."]
assert show(0, 1, 2, 3) == ["####"] * 4 and show(*ALL) == ["...."] * 4
assert show(1, 6) == ["..#.", "##.#", "..#.", "..#."]  # intro + thumb: row 2 and column 3
assert show(4, 6) == ["#.#."] * 4 and show(4, 6, 1) == ["#.#.", ".#.#", "#.#.", "#.#."]  # solution 2
assert show(4, 6, 1, 3) == ["#.#.", ".#.#", "#.#.", ".#.#"]
assert show(3, 4, 0, R=3) == ["..##", "##..", "##.."]  # variant check

# traps
assert 2 ** 16 == 65536 and 1 not in seen          # E: a lone corner lamp is impossible
assert 2 ** 4 + 2 ** 4 == 32 and 16 * 16 == 256    # A: add instead of multiply
assert 256 // 2 // 2 == 64                         # B: halve twice

p = HERE / "narration.json"
lines = [l for s in json.loads(p.read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
print("ok: 4x4 -> 128 (C), 3x4 -> 64;", len(lines), "lines; longest", max(map(len, lines)))
