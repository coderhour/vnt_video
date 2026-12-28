# 6 × 24 Is a Square. How Often? | AMC 10 Probability

## The question

Six and twenty-four aren't perfect squares. Multiply them: one hundred forty-four, twelve times twelve!

Hi, I'm Vantee.

Today's AMC 10-style question uses two integers, a and b.

Each one is chosen at random from one to thirty, independently.

What is the probability that a times b is a perfect square?

Choice A: one over thirty. Choice B: two over forty-five. Choice C: seven over one hundred fifty.

Choice D: seventeen over two hundred twenty-five. Choice E: one over twelve.

A perfect square is a whole number times itself, like thirty-six, which is six times six.

Independently means the second pick ignores the first. So a and b can be the same number.

And order counts: six then twenty-four is a different result from twenty-four then six.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by leftovers

Welcome back! First, all the results. There are thirty choices for a, and thirty for b.

Thirty times thirty is nine hundred results, all equally likely.

Now a tool. Pull the biggest square out of each number, and keep what's left.

Eighteen is nine times two. Nine is a square, so the leftover is two.

Twelve is four times three: leftover three. A perfect square like sixteen has leftover one.

Multiply two numbers, and their square parts make a square. Only the leftovers matter.

A leftover has no repeated prime, so two leftovers make a square only when they're equal.

That's the secret of six and twenty-four. Twenty-four is four times six, so both have leftover six.

Let's sort one to thirty by leftover. Leftover one: one, four, nine, sixteen and twenty-five.

Leftover two: two, eight and eighteen.

Leftover three: three, twelve and twenty-seven.

Next, groups of two: five and twenty, six and twenty-four, seven and twenty-eight.

That's seventeen numbers so far. The other thirteen, like ten, each sit alone in a group.

Now a and b must come from the same group. With leftover one, that's five times five: twenty-five results.

A group of three gives three times three, nine results. Two of those groups make eighteen.

A group of two gives two times two, four results. Three of those groups make twelve.

And a loner can match itself! Ten times ten is a square. So thirteen loners give thirteen results.

Twenty-five plus eighteen plus twelve plus thirteen: sixty-eight good results.

So it's sixty-eight over nine hundred. Divide the top and bottom by four, and you get

Seventeen over two hundred twenty-five!

That's choice D.

## Solution 2: scale up square pairs

Here's a second way. Start with the same number twice, like ten and ten. That's thirty good results.

Now two different numbers. Divide out everything they share: six and twenty-four become one and four.

The product is still a square, and no prime is in both. So each one must be a square by itself.

So every good pair is two squares with no shared factor, scaled up.

From one and four, scale up to two and eight, and on to seven and twenty-eight. Seven pairs in all.

One and nine gives three pairs, up to three and twenty-seven. Four and nine: three more, up to twelve and twenty-seven.

Sixteen goes with one or nine: two pairs. Four and sixteen is just one and four, scaled up.

Twenty-five goes with one, four, nine or sixteen: four pairs.

Seven plus three plus three plus two plus four is nineteen pairs. Two orders each: thirty-eight.

Thirty plus thirty-eight is sixty-eight again!

When would you pick this one? When you want to double-check your groups.

## Common traps

Choice A, one over thirty, is thirty over nine hundred. It counts only the same number twice.

Choice B is forty over nine hundred. You'd get thirty plus ten by pairing different squares in one order only.

Choice C is forty-two over nine hundred. You'd get thirty plus twelve if only the groups of three could mix.

Choice E is seventy-five over nine hundred. That's seven results too many.

## Your turn: a variant

Your turn! Roll two fair twelve-sided dice, each numbered one to twelve.

What's the probability that the product of the two rolls is a perfect square?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Twelve times twelve is one hundred forty-four results.

Leftover one: one, four and nine. Three times three gives nine good results.

Two and eight give four results. Three and twelve give four more.

Five, six, seven, ten and eleven are alone. That's five more.

Nine plus four plus four plus five is twenty-two. Over one hundred forty-four, that simplifies to

Eleven over seventy-two!

## Recap

Pull out the biggest square. Two numbers multiply to a square exactly when their leftovers match.

And if a number can be picked twice, remember that it always matches itself. Happy solving!
