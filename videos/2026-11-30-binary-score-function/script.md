# f(2n) = f(n) + 1: How Many n Give 1? | AMC 10-Style Level 5

## The question

Double wins a point. Double plus one loses one.

How many numbers below 256 score one?

Hi, I'm Vantee.

Today's AMC 10-style question. A function has f of one equal to one.

f of two n is f of n plus one, and f of two n plus one is f of n minus one.

For how many positive integers n below two hundred fifty-six is f of n equal to one?

Is it twenty, twenty-eight, twenty-nine, thirty-six, or sixty-four?

So every score comes from the score of a smaller number.

Doubling adds a point. Doubling plus one takes a point away.

For example, two is one doubled, so f of two is two.

Three is one doubled, plus one, so f of three is zero.

We want every n from one up to two hundred fifty-five with a score of exactly one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: walk the steps

Welcome back! Let's work backwards from one number, twenty-two.

Twenty-two is even: it's eleven doubled. That's a winning step.

Eleven is odd: two times five, plus one. That's a losing step.

Five is two times two, plus one: lose again. And two is one doubled: a win.

So from one, the path goes: win to two, lose to five, lose to eleven, win to twenty-two.

Score: one, plus one, minus one, minus one, plus one. So f of twenty-two is one!

Each number has just one path back: keep halving, dropping any remainder, until you reach one.

So the score is one, plus the win steps, minus the lose steps.

A score of exactly one means the wins and losses balance.

Balanced means just as many wins as losses, so the number of steps is even.

How many steps fit below two hundred fifty-six? Each step at least doubles the number.

Seven losing steps go one, three, seven, fifteen, and on up to two hundred fifty-five. Still allowed!

But eight steps reach at least two hundred fifty-six. Too big! So at most seven steps.

Balanced paths have zero, two, four or six steps. Let's count each group.

Zero steps: just n equals one. That's one number.

Two steps: one win and one loss. Win then lose gives five. Lose then win gives six.

Four steps: two wins and two losses. Pick which two of the four steps are wins: six ways.

They land on nineteen, twenty-one, twenty-two, twenty-five, twenty-six and twenty-eight.

Six steps: three wins, three losses. Pick three of the six spots for the wins.

That's six times five times four, over three times two times one, since order doesn't matter. Twenty ways.

Each path ends on its own number. So one, plus two, plus six, plus twenty. That's twenty-nine: choice C!

## Solution 2: think base two

Here's a faster way: write the numbers in base two.

Doubling in base two puts a zero on the end, just like times ten in base ten.

Doubling plus one puts a one on the end.

Twenty-two in base two is one, zero, one, one, zero. After the leading one: zero, one, one, zero.

That's win, lose, lose, win: the same path we walked! Each zero wins a point, each one loses a point.

So f of n is one exactly when the digits after the leading one have as many zeros as ones.

Two hundred fifty-six is a one followed by eight zeros. So smaller numbers have at most eight binary digits.

After the leading one, that leaves at most seven digits. Balanced needs an even count: zero, two, four or six.

Choosing where the zeros go gives one, two, six and twenty: the middle numbers of Pascal's triangle. Twenty-nine again!

When would you pick this one? When a rule uses two n and two n plus one, think base two.

## Common traps

Now the traps. Choice A, twenty, is what you'd get if you only counted the numbers with six steps.

Choice B, twenty-eight, is what you'd get if you forgot n equals one. Zero steps is balanced too!

Choice D, thirty-six, is too many. Our four groups cover every path with equal wins and losses, and they add to twenty-nine.

Choice E, sixty-four, is what you'd get if you counted all six-step paths, two to the power six, balanced or not.

## Your turn: score zero

Your turn! Same function, same numbers below two hundred fifty-six.

For how many of them is f of n equal to zero?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

A score of zero means one more loss than wins. So the number of steps is odd.

One step: just one loss, which lands on three. One number.

Three steps: two losses, one win. Pick the spot for the one win: three ways.

Five steps: three losses, two wins. Pick two of the five spots: ten ways.

Seven steps: four losses, three wins. Seven times six times five, over six: thirty-five ways.

One plus three plus ten plus thirty-five. The answer is forty-nine!

## Recap

Big idea: doubling, and doubling plus one, build a number's base-two digits one at a time.

So turn each number into its path, and count the paths instead.

See you at the next one!
