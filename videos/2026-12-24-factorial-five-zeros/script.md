# A Factorial With Five Zeros | AMC 8-Style Level 4

## The question

Five zeros at the end. How many factorials look like that?

Hi, I'm Vantee.

Here, n factorial means one times two times three, all the way up to n.

This AMC 8-style question asks: how many positive integers n make n factorial end in exactly five zeros?

Is it zero, one, four, five, or six?

Take five factorial. One times two times three times four times five is one hundred twenty.

It ends in one zero. We only count the zeros at the very end.

We want how many n give exactly five of them, no more and no less.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: watch the fives arrive

Welcome back! Where does a zero at the end come from? From a ten, and ten is two times five.

Even numbers show up far more often than multiples of five, so there are plenty of twos.

That means each five makes one zero. Count the fives, and you've counted the zeros.

Let's grow the factorial, one number at a time. Up to four, there's no five yet.

Five brings the first five. Ten brings the second, fifteen the third, and twenty the fourth.

So twenty factorial ends in four zeros. Twenty-one to twenty-four bring no fives, so the count stays at four.

Then comes twenty-five. It's five times five, so it brings TWO fives at once!

Four plus two is six. So twenty-five factorial ends in six zeros.

Can the count come back down later? No. Growing the factorial keeps every five it already has.

So up to twenty-four, we have at most four zeros. From twenty-five on, we have at least six.

So how many values of n give exactly five zeros?

Zero of them! Choice A.

It looks strange, but zero is a fine answer. The count jumps right over five.

## Solution 2: divide and round down

Here's a faster way to count the fives. Divide n by five, and round down. That counts the multiples of five.

Then divide n by twenty-five, and round down. That adds the extra five from each multiple of twenty-five.

If n is under twenty-five, the first part is at most four, and the second part is zero. Not enough.

If n is twenty-five or more, the first part is at least five, and the second is at least one.

That's at least six. Too many! So exactly five never happens.

When would you pick this one? When n is big. From one hundred twenty-five on, divide by that too.

## Common traps

Choice C, four, is how many zeros twenty-four factorial has. That's a zero count, not a number of n.

Choice E, six, is the same slip with twenty-five factorial.

Choice D, five, is what you'd get if you thought twenty-five brings only one five.

Then twenty-five to twenty-nine would all end in five zeros. That's five values, but twenty-five brings two!

Choice B, one, is what you'd get if you thought each zero count belongs to a single n.

But twenty to twenty-four all share four zeros, and five zeros never shows up.

## Your turn: a bigger factorial

Your turn! How many positive integers n make n factorial end in sixteen, seventeen, or eighteen zeros?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## A bigger factorial: the answer

Look at seventy. Seventy over five is fourteen, and twenty-five and fifty each bring an extra five.

Fourteen plus two is sixteen zeros. Sixty-nine has one fewer five, so sixteen starts at seventy.

It stays at sixteen up to seventy-four. That's five values of n.

Seventy-five is three times twenty-five, so it brings two fives. The count jumps to eighteen, right over seventeen.

It stays at eighteen up to seventy-nine. That's five more, and eighty makes nineteen zeros.

Five plus five, so the number of values is…

Ten values!

## Recap

The big idea: the zero count of a factorial goes up only at multiples of five.

At a multiple of twenty-five, it jumps by two or more. So check that your target is really hit.

Watch out for jumps, and see you next time!
