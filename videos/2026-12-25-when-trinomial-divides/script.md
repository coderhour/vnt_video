# When Is x² + x + 1 a Factor? | AMC 10 Polynomials

## The question

One hundred tries at this division. Will more of them work, or fail?

Guess now!

For how many integers n, from one to one hundred,

is x squared plus x plus one a factor of x to the two n, plus x to the n, plus one?

Is it thirty-three, thirty-four, fifty, sixty-six, or sixty-seven?

Hi, I'm Vantee.

Three is a factor of twelve, because twelve divided by three leaves no remainder.

Polynomials work the same way. So we count every n where the remainder is zero.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Test small cases

Let's start small. When n is one, the big polynomial IS the divisor. So one works!

When n is two, we get x to the fourth, plus x squared, plus one.

Square x squared plus one, and we get that, with one extra x squared. So take one x squared away.

Now it's a difference of squares, so it factors. And one factor is our divisor! So two works.

When n is three, we get x to the sixth, plus x cubed, plus one.

Here's a handy fact. Multiply our divisor by x minus one, and we get x cubed minus one.

So x cubed is a multiple of the divisor, plus one. It leaves a remainder of one.

And x to the sixth is x cubed times x cubed. One times one, so it also leaves one.

Add them up: one plus one plus one is three. That's NOT zero, so three fails.

Works, works, fails. Does that pattern repeat? Let's raise n by three and see.

The middle power gets an extra x cubed. That only multiplies its remainder by one.

The first power gets an extra x to the sixth. That leaves one too, so the pattern repeats forever!

One to ninety-nine makes thirty-three groups of three. Two in each group work, so that's sixty-six.

One number is left: one hundred. It starts a new group, so it works!

Sixty-six plus one is sixty-seven. The answer is E!

## Solution 2: Shrink the exponents

Here's a faster way. Since x cubed leaves one, we can swap every x cubed for one.

So throw away threes from any exponent, and keep only what's left over.

Take n equals fifty. We get x to the one hundredth, plus x to the fiftieth, plus one.

One hundred is thirty-three threes, plus one. So the first power shrinks to x.

Fifty is sixteen threes, plus two. So the next one shrinks to x squared.

Together, that's x squared plus x plus one: the divisor itself! So fifty works.

Now every n at once. Say n leaves one when we divide it by three. Then two n leaves two.

And if n leaves two, then two n leaves four. Take away a three, and that's one.

Either way, we get one x squared, one x, and a plain one. That's the divisor, so it works!

But if n is a multiple of three, both powers shrink to one. The remainder is three, so it fails.

So only multiples of three fail. From three up to ninety-nine, there are thirty-three of them.

One hundred minus thirty-three is sixty-seven. Same answer!

Did you guess right? Working beats failing, about two to one!

Let's test it with x equals ten. The divisor becomes one hundred eleven.

For n equals two, we get ten thousand one hundred one. That's exactly ninety-one times the divisor.

For n equals three, we get one million, one thousand one. That leaves three, just as we found!

Pick this way when the exponents are huge, or when they have a letter in them.

## Common traps

Choice A: thirty-three counts the values that FAIL. We want the ones that work.

Choice B: thirty-four keeps only one, four, seven, up to one hundred. But two, five, and eight work too!

Choice C: fifty is what you'd get if only odd values worked. But two works, and three fails.

Choice D: sixty-six is two from each full group of three. It forgets one hundred!

## Your turn

Your turn, with a twist! The divisor is now x cubed, plus x squared, plus x, plus one.

The big one is x to the three n, plus x to the two n, plus x to the n, plus one.

For how many integers n, from one to thirty, is it a factor?

Pause here, and first find a small power of x that leaves just one!

*(Pause and try it: 5 s countdown)*

Multiply the divisor by x minus one, and we get x to the fourth minus one.

So x to the fourth leaves one. This time, throw away FOURS from the exponents.

One works, since that's the divisor. For three, the exponents nine, six, three shrink to one, two, three. Works!

For two, the exponents six, four, two shrink to two, zero, two. That leaves two x squared plus two. Fails!

For four, every power shrinks to one, and that leaves four. Fails too!

The pattern repeats every four, so only odd n work. From one to thirty, that's fifteen!

## Recap

Want a remainder? If the divisor is a factor of x cubed minus one, swap every x cubed for one.

Then giant exponents shrink to tiny ones, and only a few cases are left to check.

Keep exploring!
