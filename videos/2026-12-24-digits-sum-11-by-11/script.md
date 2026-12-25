# Digit Sum 11, Multiple of 11 | AMC 8-Style Level 5

## The question

Eleven divides it, and its digits add to eleven. How many numbers?

Hi, I'm Vantee.

Today's AMC 8-style question: how many four-digit multiples of eleven have digits that add up to eleven?

Is it seven, eight, nine, ten, or sixteen?

Four digits means the first digit can't be zero.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the eleven rule

Welcome back! First, the test for eleven. Number the places one to four, from the left.

Add the digits in the odd places, one and three. Then add the digits in the even places, two and four.

The number divides by eleven exactly when those two sums differ by zero, eleven, twenty-two, and so on.

It works because ten is eleven minus one, a hundred is ninety-nine plus one, and so on.

Try four thousand seven hundred nineteen. Four plus one is five, seven plus nine is sixteen. They differ by eleven, so it works.

Now, in our puzzle, the odd sum and the even sum together make eleven.

Eleven is odd, so the two sums can't be equal. Their difference can't be zero.

And the difference can't reach twenty-two, since it's at most eleven. So it must be eleven.

Two numbers that add to eleven and differ by eleven: eleven and zero.

So one pair of places adds to eleven, and the other pair adds to zero. Two cases!

Case one: the even places add to zero. So the second and fourth digits are both zero.

Then the first and third digits add to eleven. No digit is more than nine, so neither one can be below two.

Two and nine, three and eight, four and seven, five and six. Then the same pairs, swapped.

Case two: the odd places add to zero. Then the first digit is zero, and that's not allowed!

So only case one counts: four pairs, two orders each. That makes…

Eight numbers!

## Solution 2: cut it in half

Here's another way. Cut the number into two halves. Five thousand sixty becomes fifty and sixty.

A hundred is ninety-nine plus one. So the number is ninety-nine times the front half, plus front plus back.

Ninety-nine is a multiple of eleven. So front plus back must be a multiple of eleven too.

If each digit counted only as itself, front plus back would be just the digit sum: eleven.

But the first and third digits count tens, and each ten is nine more than a one.

So front plus back is eleven, plus nine more for every ten.

Test it on thirty-two and fifteen, digits adding to eleven. Four tens: eleven plus thirty-six is forty-seven. Yes!

The eleven is already a multiple of eleven. So the nines must add up to a multiple of eleven too.

There's at least one ten, and at most eleven. So the nines make nine, eighteen, twenty-seven, up to ninety-nine.

Only ninety-nine is a multiple of eleven, and that takes eleven tens.

So the first and third digits add to eleven, and the other two are zero. The same eight numbers!

When would you pick this one? When you forget the eleven rule. Ninety-nine helps you rebuild it.

## Common traps

Choice A, seven, leaves out a first digit of nine. But nine thousand twenty works: nine plus two is eleven.

Choice C, nine, lets the first digit be one. But then the third digit would have to be ten.

Choice D, ten, is what you'd get if you used ten at both ends: one plus ten, and ten plus one.

Choice E, sixteen, is what you'd get if you doubled eight, to count case two as well.

But case two starts with zero. Zero, two, zero, nine is really two hundred nine: only three digits.

## Your turn: digits that add to 15

Your turn! How many four-digit multiples of eleven have digits that add up to fifteen?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Digit sum 15: the answer

Fifteen is odd, so the two sums differ by eleven again: thirteen and two.

Odd places thirteen: four and nine, up to nine and four. That's six ways.

Even places two: zero and two, one and one, or two and zero. Three ways. Six times three is eighteen.

Now flip it. Odd places two, and the first digit can't be zero: one and one, or two and zero. Two ways.

The even places add to thirteen in six ways. Two times six is twelve.

Eighteen plus twelve makes…

Thirty numbers!

## Recap

The big idea: the eleven rule decides how the digit total splits between odd and even places.

Then count each split, and keep the first digit away from zero.

Now go try the digit sum fifteen puzzle again without me!
