# f(2n) = 3f(n): How Many f(n) ≤ 1000? | AMC 10 Functions

## The question

The tempting answer is one hundred twenty-seven. It's wrong, and here's the trap.

A function f has f of one equal to one.

For every n, f of two n is three times f of n.

And f of two n plus one is three times f of n, plus one.

For how many positive whole numbers n is f of n at most one thousand?

Choice A: sixty-three. B: one hundred four. C: one hundred five. D: one hundred twenty-seven. E: one hundred twenty-eight.

Hi, I'm Vantee.

So doubling n triples f. Doubling and adding one triples f, then adds one.

We want every n whose f value stays at one thousand or below.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: spot the pattern, then count

Let's make a table. We know f of one is one.

Then f of two is three times one, three. And f of three is three plus one, four.

Keep going: nine, ten, twelve, thirteen. And f of eight is twenty-seven.

These look random. So let's write n in base two, and f of n in base three.

Six is one, one, zero in base two. Its f value, twelve, is one, one, zero in base three!

Every row matches. The function copies the base-two digits of n and reads them in base three.

Why? Doubling a number in base two puts a zero on its end.

Tripling a number in base three puts a zero on its end, too.

The plus one turns that new zero into a one, in both bases.

Check with thirteen. In base two it's one, one, zero, one.

Read in base three: twenty-seven plus nine plus one, thirty-seven.

And the rule gives f of thirteen as three times f of six, plus one. Three times twelve, plus one, is thirty-seven!

So the values of f are the base-three numbers written with only zeros and ones.

Each n gives its own digit string, so let's count those numbers up to one thousand.

Up to six digits: six slots, each zero or one, but not all zeros. Two to the sixth minus one, sixty-three.

The biggest has six digits, all ones: three hundred sixty-four. All of them are under one thousand.

Seven digits start at three to the sixth, seven hundred twenty-nine. Now we need care.

One thousand in base three is one, one, zero, one, zero, zero, one.

Starting one, zero: five more digits to fill. Even the biggest, eight hundred fifty, fits. That's thirty-two.

Starting one, one, one is already one thousand fifty-three. Too big.

Starting one, one, zero, zero: three more digits to fill, eight numbers, up to nine hundred eighty-five.

Four digits are set: one, one, zero, one. Only nine hundred ninety-nine and one thousand fit. That's two.

Sixty-three plus thirty-two plus eight plus two is one hundred five. The answer is C!

## Solution 2: read 1000 in base two

Here's a faster way. A bigger n always gives a bigger f of n.

Why? More digits means bigger, in both bases.

With the same number of digits, the first place where they differ decides.

A single one beats all the ones below it. In base three, twenty-seven beats nine plus three plus one, thirteen.

So f keeps the numbers in the same order.

Now look again at one thousand in base three. Only zeros and ones!

So one thousand IS a value of f. Read those same digits in base two.

Sixty-four plus thirty-two plus eight plus one is one hundred five. So f of one hundred five is one thousand.

The next one, f of one hundred six, is one thousand two. Too big.

So n runs from one to one hundred five. That's one hundred five numbers, C again.

When would you pick this one? When a rule multiplies by a base, then adds a digit.

## Common traps

Choice D, one hundred twenty-seven, counts every zero-one string up to seven digits long.

But seven ones in base three is one thousand ninety-three. Some strings are too big.

Choice E, one hundred twenty-eight, also counts the all-zero string. But f is never zero.

Choice A, sixty-three, stops at six digits. It misses seven hundred twenty-nine up to one thousand.

Choice B, one hundred four, is what you'd get with LESS than one thousand. It drops f of one hundred five.

## Your turn: a variant

Your turn! Same function f. For how many n is f of n at most one hundred?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

One hundred in base three is one, zero, two, zero, one. There's a two!

So one hundred is not a value of f. Find the biggest zero-one number below it.

Turn that two into a one, and make every digit after it a one: one, zero, one, one, one.

That's eighty-one plus nine plus three plus one, ninety-four. It fits.

Read it in base two: sixteen plus four plus two plus one. The answer is twenty-three numbers!

## Recap

The big idea: when doubling n triples f, f reads the base-two digits of n in base three.

That keeps the order. So write the limit in base three, and read it back in base two.

Now go try the variant again without me!
