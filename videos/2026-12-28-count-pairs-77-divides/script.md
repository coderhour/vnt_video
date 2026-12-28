# Count the Pairs: 77 Divides x² − y²

## The question

Nine squared minus two squared is exactly seventy-seven. Remember that pair!

Here's today's AMC 10-style question.

Pick whole numbers x and y, each from zero to seventy-six.

For how many ordered pairs is x squared minus y squared divisible by seventy-seven?

Choice A: one hundred fifty-four. B: two hundred thirty-one. C: two hundred seventy-three.

Choice D: two hundred ninety-nine. E: four hundred sixty-two.

Hi, I'm Vantee.

Ordered means x is nine, y is two is a different pair from x is two, y is nine.

Zero and negative multiples count too, so x and y may be equal, and y may be bigger.

Seventy-seven times seventy-seven makes five thousand nine hundred twenty-nine pairs to sort.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split 77

Check every pair by hand? No thanks. Seventy-seven is seven times eleven, and they share no factor.

So a number is divisible by seventy-seven exactly when it's divisible by seven AND by eleven.

Next, only remainders matter. Add seven to x, and x squared grows by a multiple of seven.

Start with seven. Notice that x squared minus y squared is x minus y, times x plus y.

Seven is prime. If it divides a product, it must divide at least one of the two factors.

If seven divides x minus y, the remainders are the same: seven cells on our remainder grid.

If seven divides x plus y, the remainders are opposites: they add up to seven, or both are zero.

One goes with six, two with five, and so on: six new cells. We already have zero with zero.

Seven plus six: thirteen good cells out of forty-nine.

Now eleven. It's prime too, so the same idea works.

Same remainder: eleven cells. Opposite remainders, like one and ten: ten new cells.

Eleven plus ten: twenty-one good cells out of one hundred twenty-one.

Now glue them together. Each number has a remainder by seven and a remainder by eleven.

From zero to seventy-six, every combination of those two remainders appears exactly once.

Why? Numbers sharing both would differ by a multiple of seventy-seven. They're too close for that!

So any good seven-cell can team up with any good eleven-cell. Each team makes exactly one pair.

Thirteen times twenty-one is two hundred seventy-three. The answer is C!

## Solution 2: find the partners

Here's a second way: fix x, and hunt for its partners y.

Take x equals two. By seven, y has the same remainder, two, or the opposite, five.

By eleven, y has the same remainder, two, or the opposite, nine.

Two choices times two choices makes four mixes. Each mix is exactly one y.

Same and same gives y equals two. Opposite and opposite gives seventy-five.

But the mixed ones work as well: nine and sixty-eight!

Nine and two! That's our pair from the start: same by seven, opposite by eleven.

Now sort all seventy-seven values of x. First, x equals zero pairs only with zero: one pair.

Ten values are multiples of seven only. By seven, zero is its own opposite.

So those ten have just two partners each: twenty pairs.

Six values are multiples of eleven only. Same reason, two partners each: twelve pairs.

That leaves sixty values with four partners each: two hundred forty pairs.

Two hundred forty, plus twenty, plus twelve, plus one: two hundred seventy-three again!

When would you pick this way? When you want to see the actual pairs, or double-check.

## Common traps

Choice A, one hundred fifty-four, is what you'd get with two partners for every x: itself and its opposite.

That misses the mixed partners, like nine and two.

Choice B, two hundred thirty-one, is what you'd get with three partners for every x. No x has exactly three.

Choice D, two hundred ninety-nine, is thirteen times twenty-three. Where would twenty-three come from? One, plus eleven times two.

But by eleven, only ten remainders aren't zero. One, plus ten times two, is twenty-one.

Choice E, four hundred sixty-two, is what you'd get with six partners for every x. Four is the most.

## Your turn: a variant

Your turn! Now x and y each go from zero to fourteen.

How many ordered pairs make x squared minus y squared divisible by fifteen?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Fifteen is three times five, and both are prime.

By three: three same, plus two opposite. That's five good cells.

By five: five same, plus four opposite. That's nine good cells.

Five times nine: forty-five pairs!

## Recap

Big divisor? Split it into parts with no common factor. Count good remainders, then multiply.

And remember nine and two: a pair can match by seven and be opposite by eleven.

Keep exploring, and I'll see you next time!
