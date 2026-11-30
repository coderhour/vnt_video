# Paste into .claude/skills/math-formula/challenges_verify.py (before CHECKS).
def v_organized_lists():
    rects = sum(1 for a in range(1, 10) if (a * (18 - a)) % 5 == 0)  # a <= b, a + b = 18
    def run(n):
        for _ in range(6):
            n = n // 2 if n % 2 == 0 else 3 * n + 1
        return n
    return rects, sum(1 for n in range(1, 10000) if run(n) == 1)


if __name__ == "__main__":
    import json
    c = json.load(open(__file__.replace("challenge_verify.py", "challenge.json")))["2026-11-24-organized-lists"]
    got = v_organized_lists()
    assert got == (3, 4), got
    assert c["choices"].index(str(got[0])) == "ABCDE".index(c["answer"])
    assert c["short"]["choices"].index(str(got[1])) == "ABCDE".index(c["short"]["answer"])
    print("ok", got)
