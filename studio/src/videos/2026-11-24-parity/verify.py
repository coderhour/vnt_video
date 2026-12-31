"""AMC 8 Core Strategies #6: Parity. Brute-force checks for every number said in the video.
Sources: demo = amc_practice_amc8_number_theory_template:c1-842 (frog, 25 jumps);
ex1 = amc_practice_amc8_number_theory_template:c1-841 (tickets, reworded: "could it be 50? 51?", no choices);
ex2 = amc_practice_amc8_number_theory_template:c1-864 (signs on 1..10);
ex3 (hook) = amc_practice_amc8_number_theory_template:c1-876 (1..11 around a circle);
trap 3 = own example (two primes summing to 85);
challenge = amc_practice_amc8_number_theory_template:c1-973 (five different primes add to 50)."""
from itertools import combinations, product
from math import factorial


def is_prime(n):
    return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))


# hook: placements of 1..11 in 11 labelled spots, "almost forty million"
assert factorial(11) == 39_916_800 and 39_000_000 < factorial(11) < 40_000_000

# demo: frog, 25 jumps of +-1, choices 0, 12, 20, 23, 26
ends = {25 - 2 * k for k in range(26)}  # k = left jumps
assert all(e % 2 == 1 for e in ends)
choices = [0, 12, 20, 23, 26]
assert [c for c in choices if c in ends] == [23]
assert 24 - 1 == 23 and 24 + 1 == 25  # 24 right, 1 left
# parity flips each jump: 0 even, 1 jump odd, 2 jumps even
assert all((n % 2) == (e % 2) for n in (1, 2) for e in {n - 2 * k for k in range(n + 1)})
# small brute force of the flip rule
for n in range(1, 13):
    assert {sum(s) % 2 for s in product((1, -1), repeat=n)} == {n % 2}

# ex1: 11 tickets, each 3 or 5 dollars
totals = {3 * (11 - a) + 5 * a for a in range(12)}
assert all(t % 2 == 1 for t in totals)
assert 50 not in totals and 51 in totals
assert 11 == 5 * 2 + 1  # five pairs + one left over
assert 9 * 5 == 45 and 2 * 3 == 6 and 45 + 6 == 51 and 9 + 2 == 11
# trap 1: 57 is odd but above the max
assert max(totals) == 11 * 5 == 55 and 57 % 2 == 1 and 57 not in totals

# ex2: +- in front of 1..10
assert sum(range(1, 11)) == 55
results = {sum(s * n for s, n in zip(signs, range(1, 11))) for signs in product((1, -1), repeat=10)}
assert all(r % 2 for r in results) and max(results) == 55 and min(results) == -55
assert results == set(range(-55, 56, 2)) and len(results) == 56
assert 55 - 2 * 3 == 49  # flipping 3 drops the total by six
subset_sums = {sum(c) for k in range(11) for c in combinations(range(1, 11), k)}
assert subset_sums == set(range(56))  # minus numbers can add up to anything 0..55
assert {55 - 2 * s for s in subset_sums} == results
# wrong choices: A 28 = positive results only, B 55, D 110 = all of -55..55 but 0, E 111 = all of -55..55
assert len([r for r in results if r > 0]) == 28 == len([r for r in results if r < 0])  # on screen: 28 negative, 28 positive
assert len([n for n in range(-55, 56) if n != 0]) == 110 and len(range(-55, 56)) == 111
ex2 = [28, 55, 56, 110, 111]
assert [c for c in ex2 if c == len(results)] == [56]  # C

# ex3: 1..11 around a circle, max number of odd neighbour sums (parity pattern decides it)
def odd_sums(seq):
    return sum((seq[i] + seq[(i + 1) % len(seq)]) % 2 for i in range(len(seq)))

best = 0
counts = set()
for evens in combinations(range(11), 5):  # 6 odds (1,3,..,11), 5 evens
    pat = [0 if i in evens else 1 for i in range(11)]
    k = odd_sums(pat)
    counts.add(k)
    best = max(best, k)
assert best == 10 and all(k % 2 == 0 for k in counts) and 11 not in counts and 9 not in counts
order = list(range(1, 12))
assert odd_sums(order) == 10
assert [(a + b) % 2 for a, b in zip(order, order[1:])] == [1] * 10 and (11 + 1) == 12
assert 1 + 2 == 3 and 2 + 3 == 5 and 10 + 11 == 21
assert sum(1 for n in order if n % 2) == 6 and sum(1 for n in order if n % 2 == 0) == 5
# each even number touches two sums: 5 evens x 2 = 10 odd sums at most
assert 5 * 2 == 10
ex3 = [5, 6, 9, 10, 11]
assert [c for c in ex3 if c == best] == [10]  # D

# trap 2: odd + odd
assert 3 + 5 == 8
# trap 3: two primes sum to 85 -> one is 2
pairs = [(p, 85 - p) for p in range(2, 43) if is_prime(p) and is_prime(85 - p)]
assert pairs == [(2, 83)]

# tips: product odd iff all odd; sum odd iff odd count of odd parts; a+b and a-b same parity
for xs in product(range(1, 7), repeat=3):
    assert (xs[0] * xs[1] * xs[2]) % 2 == all(x % 2 for x in xs)
    assert sum(xs) % 2 == sum(x % 2 for x in xs) % 2
for a in range(-20, 21):
    for b in range(-20, 21):
        assert (a + b) % 2 == (a - b) % 2

# challenge: five different primes add to 50, largest possible
primes = [p for p in range(2, 50) if is_prime(p)]
fives = [c for c in combinations(primes, 5) if sum(c) == 50]
assert all(2 in c for c in fives)
assert max(max(c) for c in fives) == 29
assert 2 + 3 + 5 + 11 + 29 == 50 and 48 - (3 + 5 + 7) == 33 and not is_prime(33)
assert 3 + 5 + 7 + 31 == 46  # with 31 the other three odd primes would need 17: impossible
assert not any(sum(c) == 17 for c in combinations([p for p in primes if p > 2], 3))
ch = [19, 23, 29, 31, 37]
ok = [c for c in ch if any(max(f) == c for f in fives)]
assert 29 in ok and max(ok) == 29  # 19 and 23 can be the largest too, but 29 is bigger

print("parity: all checks pass")
