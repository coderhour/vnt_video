"""Checks every number in narration.json / brief.md for amc_practice_amc10_counting_template:c5-066."""
import json
from collections import Counter
from itertools import product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
even = lambda s, c: s.count(c) % 2 == 0
strings = lambda n: ["".join(p) for p in product("ABC", repeat=n)]
good = lambda s: even(s, "A") and even(s, "B")

S = strings(8)
G = [s for s in S if good(s)]
assert len(S) == 3**8 == 6561 and len(G) == 1641

# bank key (skipped only if the vnt repo is not on this machine)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-066" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 2 and "1641" in q["choices"][2]

# Solution 1: cases by clear beads
places = {0: 1, 2: 8 * 7 // 2, 4: 8 * 7 * 6 * 5 // 24, 6: 28, 8: 1}
cases = {0: 128, 2: 896, 4: 560, 6: 56, 8: 1}
assert Counter(s.count("C") for s in G) == cases
assert all(places[c] == comb(8, c) for c in places)
assert all(cases[c] == places[c] * 2 ** (7 - c) for c in (0, 2, 4, 6))
assert sum(cases.values()) == 1641

# Solution 2: the swap and the four boxes
swap = str.maketrans("AC", "CA")
def partner(s):
    i = next((i for i, x in enumerate(s) if x != "B"), None)
    return None if i is None else s[:i] + s[i].translate(swap) + s[i + 1:]
for s in S:
    p = partner(s)
    if p is None:
        assert s == "B" * 8
    else:
        assert partner(p) == s and even(p, "A") != even(s, "A") and even(p, "C") != even(s, "C")
assert partner("BBACABCA") == "BBCCABCA"
for c in "ABC":
    assert sum(even(s, c) for s in S) == 3280 + 1 == 3281
box = Counter((even(s, "A"), even(s, "B")) for s in S)
assert box == {(True, True): 1641, (True, False): 1640, (False, True): 1640, (False, False): 1640}
assert all(even(s, "C") == (even(s, "A") == even(s, "B")) for s in S)
assert 3 * 3281 == 9843 and 9843 - 6561 == 3282 == 2 * 1641

# Traps
assert 128 + 896 + 560 + 56 == 1640                                 # B: all-clear string forgotten
assert sum(even(s, "A") for s in strings(4)) == 41 == (81 + 1) // 2
D = [s for s in S if even(s[:4], "A") and even(s[4:], "B")]
assert len(D) == 41 * 41 == 1681 and "AACBBCBA" in D and not good("AACBBCBA")   # D
assert "AACBBCBA".count("A") == "AACBBCBA".count("B") == 3
assert sum(places.values()) == 128 and 128 * 8 == 1024              # A

# Example strings drawn in the video
assert good("BACABBCB")                                             # intro
assert good("ABCAACBA") and good("ABCBACBB") and good("ABCAACBA")   # fill examples, thumb

# Variant: 7 beads
V = Counter(s.count("C") for s in strings(7) if good(s))
assert V == {1: 224, 3: 280, 5: 42, 7: 1} and sum(V.values()) == 547
assert 7 * 32 == 224 and 7 * 6 * 5 // 6 * 8 == 280 and 7 * 6 // 2 * 2 == 42

# Script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert sum("Vantee" in x for x in lines) == 1 and "Hi, I'm Vantee." in lines
assert all(s["hold"] == 5 for s in n["scenes"] if s.get("kind") == "pause")
print("ok", len(lines), "lines")
