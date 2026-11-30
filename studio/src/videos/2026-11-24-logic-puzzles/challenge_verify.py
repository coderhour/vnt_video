from itertools import product


def v_logic_puzzles():
    """challenge: five around a table, each says "both my neighbours are liars" (knights) -> 2;
    short (= Example 3): Ava / Bob / Cora / Dan knights and liars -> 3 knights."""
    table = {sum(t) for t in product([True, False], repeat=5)
             if all(t[n] == ((not t[n - 1]) and (not t[(n + 1) % 5])) for n in range(5))}
    four = {sum(t) for t in product([True, False], repeat=4)
            if (t[0], t[1], t[2], t[3]) == (t[1] == t[2], not t[3], t[0], sum(t) == 1)}
    assert len(table) == 1 and len(four) == 1
    return table.pop(), four.pop()


if __name__ == "__main__":
    assert v_logic_puzzles() == (2, 3)
    print("ok", v_logic_puzzles())
