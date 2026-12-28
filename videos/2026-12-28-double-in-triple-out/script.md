# Double In, Triple Out: How Many n Fit? | AMC 10 Functions

## The question

Double the input, and this function triples its output. How many stay at one hundred or less?

A function f has f of one equal to one.

For every n, f of two n is three times f of n.

And f of two n plus one is three times f of n, plus one.

For how many positive whole numbers n is f of n at most one hundred?

Choice A: fifteen. B: twenty-two. C: twenty-three. D: thirty-one. E: sixty-four.

Hi, I'm Vantee.

So doubling n triples f. Doubling and adding one triples f, then adds one.

We want every n whose f value stays at one hundred or below.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: spot the pattern, then count

Let's make a table. We know f of one is one.

Then f of two is three times one, three. And f of three is three plus one, four.

Keep going: nine, ten, twelve, thirteen. And f of eight is twenty-seven.

These look random. So let's write n in base two, and f of n in base three.

Base two has places one, two, four, eight. Base three has places one, three, nine, twenty-seven.

Six is one, one, zero in base two. Its f value, twelve, is one, one, zero in base three!

Every row matches. The function copies the base-two digits of n and reads them in base three.

Why? Doubling a number in base two puts a zero on its end.

Tripling a number in base three puts a zero on its end, too.

The plus one turns that new zero into a one, in both bases.

Every n grows from one by these two steps, so the pattern never breaks.

So the values of f are the base-three numbers written with only zeros and ones.

Each n gives its own digit string, so let's count those numbers up to one hundred.

Fill four slots with zeros and ones, for up to four digits. That's two to the fourth, sixteen.

Take away the all-zero string, and fifteen are left. The biggest is forty, so they all fit.

Five digits start at eighty-one. Six digits start at two hundred forty-three, too big.

Starting one, one means at least eighty-one plus twenty-seven, one hundred eight. Too big.

Starting one, zero: three more digits to fill. Two times two times two is eight numbers.

The biggest is one, zero, one, one, one. That's ninety-four, so all eight fit.

Fifteen plus eight is twenty-three. The answer is C!

## Solution 2: find the biggest value that fits

Here's a faster way. A bigger n always gives a bigger f of n.

Why? More digits means bigger, in both bases.

With the same number of digits, the first place where they differ decides.

A single one beats all the ones below it. In base three, twenty-seven beats nine plus three plus one, thirteen.

So f keeps the numbers in the same order.

Now let's write one hundred in base three. It's eighty-one, plus two nines, plus one.

One hundred in base three is one, zero, two, zero, one. There's a two!

So one hundred is not a value of f. Find the biggest zero-one number below it.

Turn that two into a one, and make every digit after it a one: one, zero, one, one, one.

That's eighty-one plus nine plus three plus one, ninety-four. It fits.

The next zero-one number, one, one, zero, zero, zero, is one hundred eight. Too big.

Now read one, zero, one, one, one in base two. Sixteen plus four plus two plus one is twenty-three.

So n runs from one to twenty-three. That's twenty-three numbers, C again.

When would you pick this one? When a rule multiplies by a base, then adds a digit.

## Common traps

Choice D, thirty-one, counts every zero-one number up to five digits long.

But five ones in base three is one hundred twenty-one. Some of those are too big.

Choice A, fifteen, stops at four digits. It misses the eight numbers from eighty-one to ninety-four.

Choice B, twenty-two, is what you'd get if you left out eighty-one, the first five-digit one.

Choice E, sixty-four, is what you'd get from six slots. But six digits start at two hundred forty-three.

## Your turn: a variant

Your turn! Same function f. For how many n is f of n at most three hundred?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Three hundred in base three is one, zero, two, zero, one, zero. There's a two again!

Turn that two into a one, and every digit after it, too: one, zero, one, one, one, one.

That's two hundred eighty-three. The next zero-one number is three hundred twenty-four, too big.

Read our winner in base two: thirty-two plus eight plus four plus two plus one. That's forty-seven numbers!

## Recap

The big idea: this f reads the base-two digits of n in base three.

That keeps the order. So find the biggest zero-one number that fits, and read it in base two.

Happy solving!
