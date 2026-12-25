"""amc_practice_amc8_geometry_template:c1-087: sets of whole-degree angles of an isosceles triangle. Everything is derived by listing all angle sets."""
ALL = [(a, b, 180 - a - b) for a in range(1, 179) for b in range(a, 180) if 180 - a - b >= b]
iso = [t for t in ALL if len(set(t)) < 3]
choices = [44, 88, 89, 90, 179]
assert len(iso) == 89 == choices[2]

def rep(t):  # the repeated angle
    return max(t, key=t.count)
def third(t):
    return 180 - 2 * rep(t)

# solution 1: x is 1..89, one set per x
xs = sorted(rep(t) for t in iso)
assert xs == list(range(1, 90)) and len(xs) == len(set(xs))
assert 180 - 2 * 50 == 80 and tuple(sorted((50, 50, 80))) in iso
assert 180 - 2 * 1 == 178 and (1, 1, 178) in iso
assert 180 - 2 * 90 == 0
assert min(third(t) for t in iso) == 2
assert [t for t in iso if len(set(t)) == 1] == [(60, 60, 60)]

# solution 2: third angles are exactly the even numbers 2..178
ts = sorted(third(t) for t in iso)
assert ts == list(range(2, 179, 2)) and len(ts) == 178 // 2 == 89

# traps
assert len([x for x in xs if x != max(xs)]) == 88 and max(xs) == 89 and third((2, 89, 89)) == 2   # B, bank note
assert len([t for t in iso if len(set(t)) == 2]) == 88                                          # B, no equilateral
assert len([x for x in range(0, 91) if 180 - 2 * x > 0]) == 90                                  # D: x = 0 let in
acute = [t for t in iso if max(t) < 90]
assert len(acute) == 44 and (min(map(rep, acute)), max(map(rep, acute))) == (46, 89)            # A
assert any(max(t) == 90 for t in iso) and any(max(t) > 90 for t in iso)
assert len([t for t in range(1, 181) if 180 - t > 0]) == 179                                    # E: any whole third angle
assert 180 - 31 == 149 and 149 % 2 == 1

# variant: all angles multiples of 5
v = [t for t in iso if all(a % 5 == 0 for a in t)]
vx = sorted(map(rep, v))
assert vx == list(range(5, 90, 5)) and len(v) == 17 == 85 // 5 and max(vx) == 85 and 180 - 2 * 85 == 10
assert all((180 - 2 * x) % 5 == 0 for x in range(5, 90, 5))
assert len({tuple(sorted((t, (180 - t) // 2, (180 - t) // 2))) for t in ts}) == len(ts)  # each third angle gives its own set
assert 180 == 36 * 5
print("OK: answer 89 (C), variant 17")
