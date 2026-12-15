# P(2) = 2024 Using Only 0, 1, 2? | AMC 10 Polynomials

## The question

Doubling coins, at most two of each: how many ways to make two thousand twenty-four cents?

That's this AMC 10-style question in disguise.

How many polynomials P of x, with every coefficient zero, one or two,

have P of two equal to two thousand twenty-four?

Is it thirty-three, forty-five, forty-six, forty-seven, or one thousand thirteen?

Hi, I'm Vantee.

Plug in x equals two, and x to the k becomes two to the k.

So each coefficient is how many coins of that size you use: zero, one or two.

We're counting every way to build two thousand twenty-four like that.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: peel and halve

Let's warm up with a tiny target: P of two equals four.

x squared works. So do two x, and x plus two. That's three ways.

Now the key move. Look at the constant term, the one with no x.

Pull an x out of the rest: P of x is the constant, plus x times Q of x.

At x equals two, every term but the constant is even. So the constant is even too: zero or two.

Constant zero: two times Q of two is two thousand twenty-four, so Q of two is one thousand twelve.

Constant two: two times Q of two is two thousand twenty-two, so Q of two is one thousand eleven.

Q has the same rules, so it's the same puzzle, about half the size!

An odd target is simpler. The constant must be one, so there's just one branch.

Write ways of n for the number of polynomials with P of two equal to n.

Even n: ways of n is ways of n over two, plus ways of one less than that.

When n is odd, ways of n equals ways of n minus one, then halved.

Reaching zero means we're done. Every coefficient left is zero, so that's exactly one way.

Let's walk down from two thousand twenty-four, keeping a tally of ways to reach each number.

Two thousand twenty-four splits into one thousand twelve and one thousand eleven. Each gets tally one.

One thousand twelve splits into five hundred six and five hundred five.

One thousand eleven is odd, so it only goes to five hundred five. That tally becomes two.

Notice each row is just two neighbors. Neighbors split into neighbors, so it stays that way.

So here's the pattern. If the bigger number is even, add the left tally into the right one.

If the bigger number is odd, add the right tally into the left one.

Five hundred six is even: two hundred fifty-three gets one, two hundred fifty-two gets three.

Odd bigger goes only left, and the even smaller one splits into both.

Two hundred fifty-three is odd: one hundred twenty-six gets four, one hundred twenty-five gets three.

Then sixty-three and sixty-two get four and seven. Thirty-one and thirty get eleven and seven.

Fifteen and fourteen get eighteen and seven. Seven and six get twenty-five and seven.

Three and two get thirty-two and seven. One and zero get thirty-nine and seven.

Last, one is odd, so the thirty-nine joins zero. Thirty-nine plus seven is forty-six!

## Solution 2: the binary walk

Here's a faster way. The tally rule only asks: is the bigger number even or odd?

Each bigger number is the last one halved, rounded down. Halving drops the last binary digit.

So the even-odd pattern is just two thousand twenty-four in binary, read from the right.

Two thousand twenty-four in binary is one one one one one one zero one zero zero zero.

Start with tallies one and zero: one for two thousand twenty-four, none for two thousand twenty-three.

A zero digit adds left into right. A one digit adds right into left.

Eleven digits, eleven additions, the same tallies as before. The left one ends at forty-six!

When would you pick this one? When the target is huge, like a million. No big numbers needed.

## Common traps

Choice A, thirty-three, counts polynomials with P of two equal to two thousand twenty-five.

It's odd, so the constant is one, leaving one thousand twelve. That binary walk ends at thirty-three.

Forty-five is what you'd get if you dropped the plain binary one, all ones and zeros.

Forty-seven is what you'd get if you also counted the constant polynomial two thousand twenty-four. Its coefficient is too big.

One thousand thirteen is the count if coefficients could also be three. Ours stop at two.

## Your turn: P(2) = 40

Your turn! Same rules: every coefficient is zero, one or two.

How many polynomials have P of two equal to forty?

Pause the video and use the binary walk. It's quick!

*(Pause and try it: 5 s countdown)*

Forty in binary is one zero one zero zero zero.

Start with tallies one and zero. Read the digits from the right: zero, zero, zero, one, zero, one.

The tallies go one and one, one and two, one and three, four and three, four and seven, then eleven and seven.

So there are eleven polynomials. Did you get eleven?

## Recap

Here's the big idea: peel off the constant by even or odd, then halve what's left.

Each row is a pair of neighbors, and binary tells you how the tallies flow.

See you at the next one!
