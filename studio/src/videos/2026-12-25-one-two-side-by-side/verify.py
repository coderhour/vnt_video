"""Checks every number in narration.json / brief.md for amc_practice_amc10_counting_template:c1-494."""
import json
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
starts = lambda s, b="12": tuple(i + 1 for i in range(len(s) - 1) if s[i:i + 2] == b)
N = [str(n) for n in range(10000, 100000)]
G = [s for s in N if starts(s)]
assert len(G) == 3671

# bank key (skipped only if the vnt repo is not on this machine)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-494" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 1 and "3671" in q["choices"][1]

# Solution 1: slide the block, then remove the double counts
at = Counter(k for s in G for k in starts(s))
assert at == {1: 1000, 2: 900, 3: 900, 4: 900} and sum(at.values()) == 3700
two = Counter(starts(s) for s in G if len(starts(s)) > 1)
assert two == {(1, 3): 10, (1, 4): 10, (2, 4): 9}   # no neighbours, no triples
assert 10 + 10 + 9 == 29 and 3700 - 29 == 3671

# Solution 2: sort by the first block
first = Counter(starts(s)[0] for s in G)
assert first == {1: 1000, 2: 900, 3: 890, 4: 881} and sum(first.values()) == 3671
three = [str(n) for n in range(100, 1000)]
assert 89 * 10 == 890 and len(range(10, 100)) == 90 and len(three) == 900
assert sum(s.startswith("12") for s in three) == 10 and sum(s.endswith("12") for s in three) == 9
assert not any(s.startswith("12") and s.endswith("12") for s in three) and 900 - 19 == 881

# Traps
assert 3700 + 29 == 3729 and 4 * 1000 == 4000 and 4 * 900 == 3600
padded = Counter(k for n in range(100000) for k in starts(f"{n:05d}"))
assert set(padded.values()) == {1000}               # E: a leading zero allowed

# Example numbers drawn in the video
assert starts("34127") == (3,) and starts("12127") == (1, 3) and starts("50123") == (3,)
assert not starts("34217") and not starts("13245")
assert [starts(s) for s in ("12127", "12712", "71212")] == [(1, 3), (1, 4), (2, 4)]
assert starts("30145", "01") == (2,) and starts("70101", "01") == (2, 4)

# Variant: 0 then 1
V = [s for s in N if starts(s, "01")]
assert len(V) == 2691 == 2700 - 9
assert Counter(k for s in V for k in starts(s, "01")) == {2: 900, 3: 900, 4: 900}
assert Counter(starts(s, "01") for s in V if len(starts(s, "01")) > 1) == {(2, 4): 9}

# Script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert [x for x in lines if "Vantee" in x] == ["Hi, I'm Vantee."]
assert all(s["hold"] == 5 for s in n["scenes"] if s.get("kind") == "pause")
print("ok", len(lines), "lines")
