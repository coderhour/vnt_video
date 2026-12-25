"""Checks for amc_practice_amc10_mock_test_template:c1-977 (answer 9, choice D) and the variant (8 teams -> 8)."""
import json
import re
from itertools import combinations, combinations_with_replacement, product
from math import cos, comb, pi
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")


def odd(wins):
    return sum(w % 2 for w in wins)


def play(n, beats):
    """Win counts; beats(i, j) for i < j says whether i wins that game."""
    wins = [0] * n
    for i, j in combinations(range(n), 2):
        wins[i if beats(i, j) else j] += 1
    return wins


# every reachable list of win counts, adding one team at a time (it beats any subset of the earlier teams)
reach = {1: {(0,)}}
for n in range(2, 11):
    reach[n] = {
        tuple(sorted([w + (not b) for w, b in zip(old, beat)] + [sum(beat)]))
        for old in reach[n - 1]
        for beat in product((0, 1), repeat=n - 1)
    }
# independent count by Landau's theorem: sorted wins whose first k add up to at least C(k, 2), 45 in all
landau = {w for w in combinations_with_replacement(range(10), 10)
          if sum(w) == 45 and all(sum(w[:k]) >= comb(k, 2) for k in range(1, 10))}
assert landau == reach[10]
for n in (4, 5, 6):  # the same sets from every single tournament
    games = list(combinations(range(n), 2))
    full = set()
    for res in product((0, 1), repeat=len(games)):
        w = [0] * n
        for (i, j), r in zip(games, res):
            w[i if r else j] += 1
        full.add(tuple(sorted(w)))
    assert full == reach[n]
assert {odd(w) for w in reach[10]} == {1, 3, 5, 7, 9}  # so exactly 6, 8 or 10 never happens
assert max(map(odd, reach[8])) == 8

# totals on screen
assert 10 * 9 == 90 and comb(10, 2) == 45 == 9 * 5 and all(sum(w) == 45 for w in reach[10])
assert 8 * 7 == 56 and comb(8, 2) == 28

# solution 1: circle teams 0..8 clockwise beat the next four, and all beat the middle team 9
circle = play(10, lambda i, j: j == 9 or (j - i) % 9 in (1, 2, 3, 4))
assert circle == [5] * 9 + [0]
for i, j in combinations(range(9), 2):
    assert ((j - i) % 9 in (1, 2, 3, 4)) != ((i - j) % 9 in (1, 2, 3, 4))
assert 290 * cos(4 * pi / 9) > 40 + 5  # longest chords pass clear of the middle disc (r = 40)


# solution 2 and the variant: ladder, then flips given as pairs of WIN COUNTS in the ladder
def ladder(n, flips=()):
    return play(n, lambda i, j: (n - 1 - i, n - 1 - j) not in flips)


assert ladder(10) == list(range(9, -1, -1)) and odd(ladder(10)) == 5
assert ladder(10, {(8, 6)}) == [9, 7, 7, 7, 5, 4, 3, 2, 1, 0]
assert ladder(10, {(8, 6), (4, 2)}) == [9, 7, 7, 7, 5, 3, 3, 3, 1, 0]
assert odd(ladder(10, {(8, 6)})) == 7 and odd(ladder(10, {(8, 6), (4, 2)})) == 9
assert ladder(8) == list(range(7, -1, -1)) and odd(ladder(8)) == 4
assert ladder(8, {(6, 4)}) == [7, 5, 5, 5, 3, 2, 1, 0]
assert ladder(8, {(6, 4), (2, 0)}) == [7, 5, 5, 5, 3, 1, 1, 1]
for a, b in product((0, 1), repeat=2):  # a flip switches both teams, so the odd count moves by -2, 0 or 2
    assert ((a + 1) % 2 + (b + 1) % 2) - (a + b) in (-2, 0, 2)

# trap sums: k odds and 10 - k evens
for k in (6, 8, 10):
    assert k % 2 == 0 != 45 % 2

# bank key
if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-977":
                return o
            o = o.values()
        elif not isinstance(o, list):
            return None
        return next((r for r in map(find, o) if r), None)

    q = find(json.loads(BANK.read_text()))
    assert "odd number of wins" in q["prompt"] and q["correct_index"] == 3
    assert [int(re.sub(r"\D", "", c)) for c in q["choices"]] == [5, 6, 8, 9, 10]

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert set(n["captions"]) <= set(lines)
assert len(lines) <= 60 and len(set(lines)) == len(lines) and max(map(len, lines)) <= 105
print("ok:", len(lines), "lines; answer 9 (D), variant 8")
