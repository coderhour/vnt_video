# Like 2579: How Many Climbing Numbers? | AMC 8 Counting

## The question

Look at two five seven nine. Every digit beats the one before.

Hi, I'm Vantee.

This AMC 8-style question is about numbers like that one.

How many four-digit numbers have each digit larger than the digit to its left?

Is it eighty-four, one hundred twenty, one hundred twenty-six, two hundred ten, or two hundred fifty-two?

Larger means every step goes up. So two five five nine is out, because it has a flat step.

And there's no zero. It's the smallest digit, so it would have to go first, and it can't.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the sets

Welcome back! Pick any four different digits from one to nine, like eight, three, nine, five.

Only one order climbs: three five eight nine. Any other order steps down somewhere.

So each set of four digits makes exactly one number. We don't count orders. We just count sets!

Pick the digits one at a time: nine choices, then eight, then seven, then six.

Multiply those, and you get three thousand twenty-four ways to pick.

But the same four digits can be picked in four times three times two times one, twenty-four orders.

So we counted each set twenty-four times. Let's divide three thousand twenty-four by twenty-four.

That makes one hundred twenty-six numbers! Choice C.

## Solution 2: fix the second digit

Here's a second way: fix the second digit. It can't be one, because nothing fits below one.

If it's two, the first digit must be one. The last two come from three to nine, seven digits.

Seven times six, over two, is twenty-one pairs. We halve it because each pair gets picked in two orders.

If it's three, there are two first digits. Four to nine is six digits, so fifteen pairs. That's thirty.

Second digit four: three first digits, times ten pairs. Thirty again.

Second digit five: four times six is twenty-four. Second digit six: five times three is fifteen.

Second digit seven: six first digits, and only eight and nine above. That's six.

An eight has just one digit above it, but we need two. So we stop at seven.

Twenty-one, thirty, thirty, twenty-four, fifteen and six add up to one hundred twenty-six again!

When would you pick this one? When you want to check the big division with small numbers.

## Common traps

Choice A, eighty-four, picks only three digits: nine times eight times seven, over six. We need four digits!

Choice D, two hundred ten, allows a zero, so it picks four digits out of ten.

But zero three five eight is really just three hundred fifty-eight. It's too short!

Choice B, one hundred twenty, is what you'd get if you made both slips: three digits, with zero allowed.

Choice E, two hundred fifty-two, is what you'd get if you counted each set twice, once climbing and once falling.

## Your turn: seven digits

Your turn! How many seven-digit numbers have each digit larger than the digit to its left?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

## Seven digits: the answer

Each set still makes one number, so we pick seven digits from one to nine.

Picking seven to keep is the same as picking two to leave out. That's much shorter!

Nine choices, then eight, makes seventy-two. Each pair got counted twice, so take half.

That gives thirty-six numbers!

## Recap

The big idea: when digits must climb, a set of digits has just one order that works.

So forget the orders, and count the sets.

Try leaving out just one digit next. Happy climbing!
