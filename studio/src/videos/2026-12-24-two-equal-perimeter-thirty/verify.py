"""amc_practice_amc8_mock_test_template:c3-169: isosceles triangles with whole sides and perimeter 30. Derived from a full listing."""
def iso(p):
    """{(leg, base)} from ALL whole triangles of perimeter p with at least two equal sides"""
    out = set()
    for a in range(1, p):
        for b in range(a, p):
            c = p - a - b
            if c >= b and a + b > c and len({a, b, c}) < 3:
                leg = b                      # sorted a<=b<=c with a repeat: the middle one is repeated
                out.add((leg, p - 2 * leg))
    return sorted(out)
L = iso(30); choices = [5, 6, 7, 8, 14]
assert len(L) == 7 == choices[2]
assert L == [(8, 14), (9, 12), (10, 10), (11, 8), (12, 6), (13, 4), (14, 2)]
assert (11, 30 - 22) in L
closes = lambda leg, p=30: p - 2 * leg > 0 and 2 * leg > p - 2 * leg
assert closes(8) and 2 * 8 == 16 and 30 - 16 == 14
assert not any(closes(x) for x in range(1, 8)) and 30 - 2 * 7 == 16 and 2 * 7 == 14
assert closes(14) and 30 - 28 == 2 and 30 - 2 * 15 == 0
assert all(b1 - b2 == 2 for (_, b1), (_, b2) in zip(L, L[1:]))
# solution 2
assert sorted(b for _, b in L) == [b for b in range(1, 15) if b % 2 == 0] and 30 / 2 == 15
# traps
assert len([t for t in L if t[0] != t[1]]) == 6                                  # B
assert [t[0] for t in L if t[0] >= t[1]] == [10, 11, 12, 13, 14]                 # A = 5
assert (9, 12) in L
assert len(range(7, 15)) == 8                                                    # D
anybase = [x for x in range(1, 30) if 30 - 2 * x > 0]
assert anybase == list(range(1, 15)) and len(anybase) == 14 and 30 - 2 == 28     # E
# variant 40
V = iso(40)
assert [t[0] for t in V] == list(range(11, 20)) and len(V) == 9 == 19 - 11 + 1
assert 40 - 20 == 20 and not closes(10, 40) and (11, 18) in V and (19, 2) in V and 40 - 2 * 20 == 0
# solution 2: every even base under 15 leaves two equal whole legs that close
assert all((30 - b) % 2 == 0 and closes((30 - b) // 2) for b in range(2, 15, 2))
print("OK: answer 7 (C), variant 9")
