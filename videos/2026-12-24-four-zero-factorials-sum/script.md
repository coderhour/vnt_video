# Sum of the Four-Zero Factorial Numbers | AMC 8-Style Level 4

## The question

Miss just one number here, and the whole sum is wrong.

Hi, I'm Vantee.

Here, n factorial means one times two times three, all the way up to n.

This AMC 8-style question asks: what is the sum of all positive integers n

such that n factorial ends in exactly four zeros?

Is it ninety, one hundred, one hundred ten, one hundred fourteen, or one hundred twenty?

Take six factorial. It equals seven hundred twenty, so it ends in one zero.

We need every n that gives exactly four. Then we add those numbers n, not their factorials.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: grow the factorial

Welcome back! Where does a zero at the end come from? From a ten, and ten is two times five.

Even numbers show up far more often than multiples of five, so there are plenty of twos.

That means each five makes one zero. Count the fives, and you've counted the zeros.

Let's grow the factorial, one number at a time. Up to four, there's no five yet.

Five brings the first five. Ten brings the second, fifteen the third, and twenty the fourth.

So twenty factorial is the first one with four zeros.

Twenty-one, twenty-two, twenty-three, and twenty-four bring no five. The count stays at four.

Then comes twenty-five. It's five times five, so it brings TWO fives at once!

The count jumps to six. It never comes back down, because bigger factorials keep all those fives.

So n can be twenty, twenty-one, twenty-two, twenty-three, or twenty-four. That's all of them.

Now add. Twenty plus twenty-four is forty-four. Twenty-one plus twenty-three is forty-four, too.

Forty-four plus forty-four is eighty-eight. Add the twenty-two in the middle, and the sum is…

One hundred ten. Choice C!

## Solution 2: divide by five

Here's a faster way. Divide n by five, and round down. That counts the multiples of five.

Below twenty-five, each multiple brings one five. So for four zeros, n goes from twenty to twenty-four.

From twenty-five on, there are at least six fives. So nothing else works.

Those five numbers are evenly spaced, so their average is the middle one, twenty-two.

Five times twenty-two is one hundred ten. Same answer!

When would you pick this one? When n is big. But past twenty-four, count the extra fives, too.

## Common traps

Choice A, ninety, is what you'd get if you left out twenty, and added only twenty-one to twenty-four.

But twenty itself brings the fourth five, so it belongs in the sum.

Choice B, one hundred, is what you'd get if you multiplied the first number, twenty, by five.

Choice E, one hundred twenty, is what you'd get if you multiplied the last number, twenty-four, by five.

The average is the middle number, not the first or the last.

Choice D, one hundred fourteen, can't work. Our sum is five times the middle number, a multiple of five.

So remember: find the first n and the last n, and include them both.

## Your turn: eight zeros

Your turn! What is the sum of all positive integers n

such that n factorial ends in exactly eight zeros?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Eight zeros: the answer

Twenty-five factorial has six fives. Thirty brings the seventh, and thirty-five brings the eighth.

Thirty-six to thirty-nine bring no five. Then forty brings the ninth.

So n goes from thirty-five to thirty-nine. That's five numbers, with thirty-seven in the middle.

Five times thirty-seven, so the sum is…

One hundred eighty-five.

## Recap

The big idea: the zero count of a factorial goes up only at multiples of five.

So find where your count starts and where it ends, then add every n from first to last.

Keep counting those zeros, and see you next time!
