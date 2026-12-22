# φ(n) = 12: How Many n Work?

## The question

Hop five hours, and you land on every hour.

Hop four hours, and you see just three.

Here's today's AMC 10-style question.

Phi of n counts the numbers from one to n that share no factor with n, other than one.

For how many positive whole numbers n is phi of n equal to twelve?

Choice A: four. B: five. C: six. D: seven. E: eight.

Hi, I'm Vantee.

Take phi of twelve. From one to twelve, only one, five, seven and eleven share no factor with twelve.

So phi of twelve is four. Those are the clock's four good hops!

We need EVERY n whose phi is exactly twelve, not just one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: prime bricks

Let's start with a prime, like thirteen. Nothing below it shares a factor with it.

So phi of thirteen is twelve. That's our first answer!

For any prime p, phi of p is p minus one.

Next, a prime power, like nine. Its bad numbers are the multiples of three: three, six, nine.

Nine minus three leaves six. So phi of nine is six.

Same for eight: cross out the four even numbers, and four are left.

Now glue two parts with no common factor. Three times seven makes twenty-one.

Place one to twenty-one in a grid: rows by remainder after dividing by three, columns by seven.

Every cell gets exactly one number. Why? Same row, they differ by a multiple of three. Same column, a multiple of seven.

Three and seven share no factor, so that's a multiple of twenty-one. But one to twenty-one are never that far apart.

A number is safe when neither remainder is zero: two safe rows times six safe columns.

So phi of twenty-one is twelve. Phi multiplies across parts with no common factor!

So n is built from prime-power bricks, one per prime, and their phi values multiply to phi of n.

Like twenty: four times five, so phi is two times four, eight.

Each brick's phi must divide twelve. Here are all the bricks that qualify.

Eleven has phi ten, and sixteen has phi eight. Neither divides twelve, so they're out.

A brick's phi is at least half the brick, so nothing past twenty-four can fit.

Now pick bricks whose phi values multiply to twelve.

Twelve by itself: the brick thirteen.

Brick two has phi one, so it joins for free: thirteen times two is twenty-six.

Six times two: seven or nine, with three or four.

Seven times three is twenty-one. Seven times four is twenty-eight. Nine times four is thirty-six.

Nine with three? Both are threes, so that's one prime twice. Not allowed.

Add the free brick two where no two is used yet: twenty-one times two is forty-two.

Any split with phi equal to three? No brick has phi equal to three, so that's everything: six numbers. The answer is C!

## Solution 2: count the twos

Here's another way: sort n by how many factors of two it has.

Start with odd n. For the odd bricks, phi is two, four, six, six or twelve.

Twelve is thirteen alone, or six times two: seven times three. So thirteen and twenty-one.

Exactly one two? Doubling an odd number keeps phi the same. So twenty-six and forty-two.

Exactly one four? Phi of four is two, so the odd part needs phi six: seven or nine.

That gives twenty-eight and thirty-six.

A factor of eight? The odd part would need phi three. But odd bricks all have even phis!

Sixteen has phi equal to eight, which doesn't divide twelve. So two plus two plus two: six again!

When would you pick this way? When doubling the odd answers saves half the work.

## Common traps

Choice A, four, is what you'd get using each prime only once. You'd miss twenty-eight and thirty-six.

Choice B, five, comes from treating four like a prime, with phi of four equal to three.

Then twenty sneaks in, while twenty-eight and thirty-six drop out. Really, phi of four is two.

Choice D, seven, needs a seventh number. A near miss like twenty-four has phi equal to eight, not twelve.

Choice E, eight, needs two more. Doubling an EVEN answer doubles phi: fifty-two has phi twenty-four.

## Your turn: a variant

Your turn! Same idea, new target.

For how many positive whole numbers n is phi of n equal to eight?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Bricks with phi dividing eight: two, three, four, five, eight and sixteen.

Sixteen alone. Five with three or four: fifteen and twenty. Eight with three: twenty-four.

And fifteen times two is thirty. That's five numbers!

## Recap

So, which clocks have exactly twelve good hops? Six of them!

Split n into prime-power bricks. List the bricks, then every way their phi values multiply to the target.

See you at the next one!
