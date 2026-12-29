# Digits That Jump by 2 or More: How Many? | AMC 8 Counting

## The question

One, four, seven. Every digit takes a big jump up!

Hi, I'm Vantee.

How many three-digit numbers have each digit at least two larger than the digit to its left?

Like one, four, seven. In this AMC 8-style puzzle, is it twenty, thirty-five, fifty-six, eighty-four, or one hundred twenty?

At least two larger means a jump of two or more. So two, four, nine works.

But two, three, nine fails. From two to three is a jump of just one.

The first digit can't be zero, and the others are larger. So all three digits come from one to nine.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: fix the middle digit

Welcome back! Let's sort the numbers by their middle digit, because both jumps touch it.

The left digit is at least two smaller. The right digit is at least two larger.

A middle of one or two leaves nothing for the left. And eight or nine leaves nothing for the right.

So the middle digit goes from three to seven.

Middle three. Left: only one. Right: five to nine, that's five choices. One times five is five.

Middle four. Left: one or two. Right: six to nine. Two times four is eight.

Middle five. Left: one to three. Right: seven to nine. Three times three is nine.

Middle six. Left: one to four. Right: eight or nine. Four times two is eight.

Middle seven. Left: one to five. Right: only nine. Five times one is five.

Now add them up: five, eight, nine, eight and five. That makes…

Thirty-five numbers!

## Solution 2: squeeze the jumps

Here's a clever trick: squeeze the extra space out of the jumps.

Keep the first digit. Take one away from the second digit, and two away from the third.

One, four, seven turns into one, three, five. And two, four, nine turns into two, three, seven.

Each jump shrinks by one. So now a jump of one is enough: the digits just have to climb.

The last digit was at most nine, so now it's at most seven.

And we can undo it: add the one and the two back. So we just pick three different digits from one to seven.

Seven choices, then six, then five: two hundred ten ways to pick them in order.

But each set of three has six orders, and only one climbs. Two hundred ten over six is thirty-five again!

When would you pick this one? When the numbers get longer, and one middle digit isn't enough.

## Common traps

Choice A, twenty, is what you'd get if you never used a nine. But one, four, nine is a good number!

Choice C, fifty-six, is what you'd get if you let the second jump be as small as one.

Then one, four, five sneaks in. But from four to five is a jump of just one.

Choice D, eighty-four, forgets the jumps. It counts all climbing numbers, even one, two, three.

Choice E, one hundred twenty, also lets in the zero. But zero, one, two is not a three-digit number.

## Your turn: bigger jumps

Your turn! Now each digit is at least three larger than the digit to its left, like one, four, eight.

How many three-digit numbers work?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Bigger jumps: the answer

Sort by the middle digit again. It needs room for a jump of three on both sides: four, five or six.

Middle four. Left: only one. Right: seven, eight or nine. Three numbers.

Middle five. Left: one or two. Right: eight or nine. Two times two is four numbers.

Middle six. Left: one, two or three. Right: only nine. Three numbers.

Three plus four plus three makes…

Ten numbers!

## Recap

The big idea: squeeze out the jumps, and a jumping rule turns into a plain climbing rule.

Or fix the middle digit, and multiply the choices on its two sides.

Keep on jumping, and I'll see you at the next puzzle!
