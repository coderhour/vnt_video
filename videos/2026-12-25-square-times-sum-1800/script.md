# Two Cubes and 1800: Find Every Pair | AMC 10 Number Theory

## The question

The tempting answer is sixteen. It's wrong!

Some of those pairs aren't even whole numbers.

x cubed plus y cubed equals x squared y, plus x y squared, plus one thousand eight hundred.

How many ordered pairs of integers, x and y, make that true?

Is it four, six, eight, ten, or sixteen?

Hi, I'm Vantee.

Integers can be negative, so we have to watch for those too.

Ordered means that swapping two different numbers makes a new pair.

And we don't have to try numbers forever. Let's look for structure instead.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: factor and list

Welcome back! Let's move every term with a letter to the left side.

Now group them in pairs. The first pair shares x squared, and the second pair shares y squared.

Both pairs leave the same piece behind: x minus y. So pull it out front!

And x squared minus y squared splits too. It's x minus y, times x plus y.

So x minus y shows up twice. Its square, times the sum, is one thousand eight hundred!

Let's call x minus y the gap, d. The gap can be negative, but its square can't.

So d squared is a perfect square that divides one thousand eight hundred.

Break that number into primes: two cubed, times three squared, times five squared.

So d can use the factor two at most once. Using it twice, d squared needs four twos. We only have three!

In the same way, d can use the factor three at most once, and the factor five at most once.

That gives eight sizes: one, two, three, five, six, ten, fifteen and thirty.

With plus or minus, that's sixteen gaps. But don't circle sixteen yet!

Look at a gap of one. The sum would be one thousand eight hundred.

Half the sum is nine hundred. x sits half a gap above it, and y sits half a gap below.

So x would be nine hundred and a half. That's not an integer!

Here's the reason. The sum is the gap plus two y, and two y is always even.

So the sum and the gap must match: both even, or both odd.

And if they match, sum plus gap is even. Half of that is x, so x is an integer, and so is y.

Test all eight sizes. One, three, five and fifteen are odd, but their sums are all even. Out!

Two, six, ten and thirty are even, and their sums are even too. They all stay!

Take a gap of thirty, with a sum of two. That's sixteen and negative fourteen. Sneaky!

Each size can be plus or minus. Flipping the sign just swaps x and y.

Four sizes times two signs makes eight pairs. The answer is choice C: eight!

## Solution 2: halve it first

Here's a faster way. The sum and the gap match. Could they both be odd?

No! Odd times odd times odd is odd, and one thousand eight hundred is even. So both are even.

Let's write the gap as twice k, and the sum as twice m.

The square of two k is four k squared. Times twice m, that's eight times m times k squared.

Divide both sides by eight. Now m times k squared is just two hundred twenty-five.

That's fifteen squared! So k must divide fifteen: one, three, five or fifteen, plus or minus.

Every k works, because x is m plus k, and y is m minus k. Eight pairs again!

Pick this way when the number is even. Halve first, and there's nothing to throw out.

## Common traps

Choice E, sixteen, skips the matching check. It lets in all the odd gaps.

Choice A, four, uses only positive gaps. It forgets the swapped pairs.

Choice B, six, counts only positive x and y. It misses sixteen with negative fourteen, and its swap.

Choice D, ten, is what you'd get if one odd gap slipped in, with plus and minus.

## Your turn: a variant

Your turn! It's the same equation, but the number at the end is now four hundred thirty-two.

How many ordered pairs of integers work this time?

Pause here, and check every gap against its sum!

*(Pause and try it: 5 s countdown)*

Again, the gap squared times the sum is four hundred thirty-two.

That's two to the fourth, times three cubed. So the sizes are one, two, three, four, six and twelve.

One and three are odd, but their sums are even. Out!

Now the twist! Four and twelve are even, but their sums are twenty-seven and three. Both odd. Out!

Two goes with one hundred eight, and six goes with twelve. Even and even, so they stay.

Two sizes times two signs makes four pairs!

Halving agrees. m times k squared is fifty-four, so k is one or three, plus or minus.

## Recap

Factor it into a square times a sum, and list the squares that divide the number.

Then check that the gap and the sum are both even or both odd, and count both signs.

You have got this!
