# Merge into .claude/skills/math-formula/challenges_verify.py (uses its imports).
def v_answer_choices():
    # challenge: 9 people, each shakes exactly k hands -> a k-regular graph on 9 vertices.
    # Odd k: the degree sum 9k is odd, impossible. Even k: the circulant (i ~ i±1..i±k/2) works.
    def possible(n, k):
        if n * k % 2:
            return False
        edges = {frozenset((i, (i + d) % n)) for i in range(n) for d in range(1, k // 2 + 1)}
        return all(sum(i in e for e in edges) == k for i in range(n))
    ok = [k for k in (1, 3, 4, 5, 7) if possible(9, k)]
    assert len(ok) == 1
    # short (= Example 3): two-digit G, grandson = digits swapped, G - g = 54, G + 1 = 4 (g + 1)
    swap = lambda n: (n % 10) * 10 + n // 10
    gs = [G for G in range(10, 100) if G - swap(G) == 54 and G + 1 == 4 * (swap(G) + 1)]
    assert len(gs) == 1
    return ok[0], gs[0]


if __name__ == "__main__":
    print(v_answer_choices())  # (4, 71): C and B
