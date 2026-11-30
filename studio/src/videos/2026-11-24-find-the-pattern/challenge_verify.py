# Merge into .claude/skills/math-formula/challenges_verify.py (returns (challenge answer, short answer)).
def v_find_the_pattern():
    c = [5, 3]
    while len(c) < 100:
        c.append(c[-1] - c[-2])
    a = [1, 3]
    while len(a) < 60:
        a.append(a[-1] + a[-2])
    return sum(c), sum(x % 3 == 0 for x in a)


if __name__ == "__main__":
    import json
    from pathlib import Path
    e = json.loads((Path(__file__).parent / "challenge.json").read_text())
    got = v_find_the_pattern()
    for item, want in zip([e, e["short"]], got):
        vals = [float(x.replace("−", "-")) for x in item["choices"]]
        hits = [i for i, x in enumerate(vals) if abs(x - want) < 1e-9]
        assert hits == ["ABCDE".index(item["answer"])], (item["choices"], want)
    print("challenge ok", got)
