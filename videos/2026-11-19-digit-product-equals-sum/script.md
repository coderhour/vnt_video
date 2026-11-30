# Multiply the Digits or Add Them: Same Answer? | AMC 8 Number Theory

## The question

Multiply the digits, or add them: same answer. Twenty-four numbers? Write them out!

How many four-digit numbers have a digit product equal to their digit sum?

Here are the choices: four, six, twelve, eighteen, or twenty-four.

Hi, I'm Vantee.

Take the number one, two, three, one. Multiply its digits: six. Add them: seven. So close, but no!

Our job: find every four-digit number where the two answers match, and count them.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the biggest digit

Welcome back! First, no digit can be zero. A zero makes the product zero, but the first digit makes the sum at least one.

Now line up the digits from smallest to biggest, and call the biggest one d.

Each digit is at most d, so the sum is at most four times d.

The product is d times the other three digits. It equals the sum, so those three multiply to four or less!

Three digits that multiply to four or less: one, one, one, or one, one, two, or one, one, three.

Or one, one, four, or one, two, two. Let's test each with d.

One, one, one: the product is d, but the sum is d plus three. Never equal!

One, one, two: two d equals d plus four. So d is four!

One, one, three: three d equals d plus five. Then d is two and a half. Not a digit!

One, one, four: four d equals d plus six, so d is two. But d is the biggest, so it must be at least four. That fails!

Last, one, two, two: four d equals d plus five. That's not a whole number either.

So only one set works: one, one, two, four. Its product is eight, and its sum is eight too!

Now let's make a list, sorted by the first digit.

Starting with one: the other three are one, two and four, in any order. Three times two times one is six numbers.

Starting with two: the four can sit in any of the last three spots. That's three numbers.

Starting with four: the two can sit in any of the last three spots. Three more.

Six plus three plus three is...

Twelve! Choice C.

## Solution 2: place the big digits

Here's a faster count. Place the four first. It has four spots to choose from.

Then the two picks one of the three spots left. The matching ones fill the rest, in just one way.

Four times three is twelve. Same answer!

When would you pick this one? When a list would get too long to write out.

## Common traps

Choice E, twenty-four, is four times three times two times one, as if all four digits were different.

But swapping the two ones gives the very same number. So each number got counted twice. Twenty-four over two is twelve.

Choice B, six, is what you'd get if you divided by two twice, as if two digits repeated. Only the one repeats.

Choice A, four, is what you'd get if you slid the four around, but kept one, one, two stuck in that order.

Choice D, eighteen, is what you'd get if you also counted the digits one, one, three, three.

Its product is nine, but its sum is only eight. Two ones and two threes make six orders, listed here.

Adding them would push twelve up to eighteen.

## Your turn: five digits

Your turn! How many FIVE-digit numbers have a digit product equal to their digit sum?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Five digits: the answer

Same plan. With five digits, the sum is at most five times the biggest digit d.

So the other four digits multiply to five or less. Testing each case, three sets work.

One, one, one, two, five makes ten both ways. One, one, one, three, three makes nine both ways.

And one, one, two, two, two makes eight both ways.

First set: the five has five spots, then the two has four. Five times four is twenty numbers.

Second set: five spots for the first three, then four for the other. But swapping the threes changes nothing. Twenty over two is ten.

Last set: choose two spots for the digit one, the same way. Ten more.

Twenty plus ten plus ten is...

Forty!

## Recap

The big idea: when product equals sum, the digits besides the biggest multiply to at most the number of digits.

Find the digit sets, count their orders, and divide out swaps of repeated digits.

Try six digits on your own, and see you at the next one!
