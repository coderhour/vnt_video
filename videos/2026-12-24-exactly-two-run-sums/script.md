# Consecutive Sums, Exactly Two Ways | AMC 8-Style Level 5

## The question

How many ways can numbers in a row add up to fifteen?

Hi, I'm Vantee.

Here's the question. How many numbers from one to fifty can be written

as the sum of two or more consecutive positive integers in exactly two ways?

Is it three, four, five, six, or seven?

Consecutive means in a row, like seven plus eight for fifteen. Let's call that a run.

Fifteen all alone doesn't count: a run needs at least two numbers. We want exactly two runs.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: staircases

Welcome back! Let's make a list of every run for fifteen.

Seven plus eight. Four plus five plus six. And one plus two plus three plus four plus five.

That's three runs, so fifteen is out. But why three? Let's find a rule.

Draw four plus five plus six as a staircase of blocks.

Copy it, turn the copy upside down, and fit them together.

Together they make a rectangle: three rows of ten blocks.

That's three terms, and ten is the first plus the last. So two times fifteen equals three times ten.

For every run, the row length is two times the first number, plus the rows minus one.

So rows plus row length is an even number minus one. That's odd!

One side is odd and the other is even, every time.

The row length is the rows plus two times first minus one, so the rows are the short side.

Now go backwards. Thirty is one by thirty, two by fifteen, three by ten, five by six.

Each pair is odd times even, so each one builds a staircase. One by thirty is fifteen alone, so skip it!

The odd side of each pair is an odd divisor of our number, and each odd divisor makes one pair.

So count a number's odd divisors, then take away one. That's how many runs it has.

We want exactly two runs, so exactly three odd divisors.

Divide out every two. Eighteen becomes nine. Call what's left the odd part. It holds all the odd divisors.

Only a prime squared has exactly three divisors, like nine: one, three and nine.

So the odd part is nine, twenty-five, or forty-nine.

Start at nine and keep doubling: nine, eighteen, thirty-six. Seventy-two is too big.

From twenty-five: twenty-five and fifty. From forty-nine: just forty-nine. All together, that's…

Six numbers!

That's choice D.

## Solution 2: middle number

Second way: a middle number. Four plus five plus six is three times its middle, five.

So pick an odd divisor of fifteen, like three. Put down three fives, then spread them out.

Now try the divisor fifteen. Fifteen ones, spread around one, run from negative six to eight.

Negative six up through six cancel to zero. What's left is seven plus eight!

Every run fits. If there's no middle number, like in seven plus eight, stretch it down through zero.

So runs match the odd divisors bigger than one. For two runs, those are a prime and its square.

That's our same list: six numbers again!

## Common traps

Choice A, three, counts only nine, eighteen and thirty-six, and forgets the other odd parts.

Choice B, four, is what you'd get if you kept only perfect squares: nine, twenty-five, thirty-six, forty-nine.

But doubling keeps the odd part, so eighteen and fifty belong too.

Choice C, five, leaves out forty-nine, the square of seven.

Choice E, seven, lets in twenty-seven. It has four odd divisors, so it has three runs.

## Your turn: a variant

Your turn! How many numbers from one to forty-five have exactly three runs?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Three runs, so four odd divisors: the odd part is two different primes multiplied, or a prime cubed.

Fifteen, twenty-one, thirty-three, thirty-five and thirty-nine, plus three cubed, twenty-seven.

Now the doubles: thirty and forty-two. Forty-five has six odd divisors, so it's out. That makes…

Eight numbers! Did you get it?

## Recap

Here's the big idea: count the odd divisors, take away one, and you know the number of runs.

Pick your house number and hunt for its runs. Happy adding!
