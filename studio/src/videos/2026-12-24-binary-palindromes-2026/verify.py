"""Checks every number in narration.json / brief.md. Bank: amc_practice_amc10_number_theory_template:c1-838."""
import json
from pathlib import Path

pal = lambda n: bin(n)[2:] == bin(n)[:1:-1]
P = lambda lim: [n for n in range(1, lim + 1) if pal(n)]
odd = lambda f: int(bin(f)[2:] + bin(f)[2:-1][::-1], 2)      # front f, middle shared
even = lambda f: int(bin(f)[2:] + bin(f)[2:][::-1], 2)       # front f, middle doubled

# question
assert len(P(2026)) == 93 and bin(2026)[2:] == "11111101010"
assert 2026 == 1024 + 512 + 256 + 128 + 64 + 32 + 8 + 2
assert bin(27)[2:] == "11011" and 16 + 8 + 2 + 1 == 27
assert bin(26)[2:] == "11010" and not pal(26)

# solution 1: by length
by = [sum(n.bit_length() == L for n in P(4095)) for L in range(1, 13)]
assert by == [1, 1, 2, 2, 4, 4, 8, 8, 16, 16, 32, 32] and sum(by[:10]) == 62 and sum(by[:11]) == 94
assert [n for n in P(63) if n.bit_length() == 5] == [17, 21, 27, 31]
assert [n for n in P(63) if n.bit_length() == 6] == [33, 45, 51, 63]
assert [n for n in P(15)] == [1, 3, 5, 7, 9, 15]
assert P(2047)[-2:] == [2015, 2047] and 2047 - 32 == 2015 and bin(2015)[2:] == "11111011111"
assert [2 ** (10 - i) + 2 ** i for i in range(4, -1, -1)] == [80, 136, 260, 514, 1025]

# solution 2: fronts
assert (odd(5), even(5)) == (21, 45)
two = sorted([odd(f) for f in range(1, 32)] + [even(f) for f in range(1, 32)])
assert two == P(1023) and len(two) == 62
assert odd(62) == 2015 and odd(63) == 2047 and 2026 >> 5 == 63 and min(even(f) for f in range(32, 64)) > 2048
assert sorted(two + [odd(f) for f in range(32, 63)]) == P(2026) and 3 * 31 == 93

# wrong choices: A 62, B 92 (drop the number 1), D 94, E 124 (two from every front 1..62)
assert 93 - 1 == 92 and 62 + 32 == 94 and 2 * 62 == 124
assert len({g(f) for f in range(1, 63) for g in (odd, even)}) == 124

# variant: up to 100
assert len(P(100)) == 19 and bin(100)[2:] == "1100100" and 100 >> 3 == 12
assert sum(n < 64 for n in P(100)) == 14 == 2 * 7
assert [odd(f) for f in range(8, 16)] == [65, 73, 85, 93, 99, 107, 119, 127]
assert bin(99)[2:] == "1100011" and bin(107)[2:] == "1101011"

# bank + script
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
def find(x):
    if isinstance(x, dict):
        if x.get("id") == "c1-838": return x
        x = list(x.values())
    if isinstance(x, list):
        return next((r for r in map(find, x) if r), None)
if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert "93" in q["choices"][q["correct_index"]] and q["correct_index"] == 2
scenes = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, [l for l in lines if len(l) > 105]
print("all checks passed;", len(lines), "lines")
