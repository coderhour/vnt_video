# Build It From 1s, 2s and 3s: How Many? | AMC 8 Counting

## The question

One, two, three. Those are all the digits you're allowed today.

Hi, I'm Vantee.

Here's today's AMC 8-style question.

How many six-digit numbers use only the digits one, two and three, and have an even digit sum?

Choice A is two hundred forty-three, B is three hundred sixty-four, C is three hundred sixty-five, D is four hundred eighty-six, and E is seven hundred twenty-nine.

Take one, one, two, three, three, two. Its digits add to twelve. That's even, so it counts.

Digits can repeat, and you don't have to use all three of them.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: one digit at a time

Welcome back! Let's build it digit by digit, and sort by the sum so far: evens and odds.

One and three are odd, so adding either flips the sum between even and odd. A two keeps it the same.

So from an even sum, only the two gets us to an even sum. That's one way.

From an odd sum, the one or the three gets us to an even sum. That's two ways.

So the new evens are the old evens, plus two times the old odds.

In the same way, the new odds are the old odds, plus two times the old evens.

## Solution 1: fill in the table

With one digit, the two is even, and the one and the three are odd. So one even, two odds.

Two digits: one plus two times two is five evens. Two plus two times one is four odds.

Three digits: five plus two times four is thirteen evens. Four plus two times five is fourteen odds.

Four digits: thirteen plus twenty-eight is forty-one evens. Fourteen plus twenty-six is forty odds.

Five digits: forty-one plus eighty is one hundred twenty-one evens. Forty plus eighty-two is one hundred twenty-two odds.

For the last digit we need only the evens: one hundred twenty-one, plus two times one hundred twenty-two. That's…

Three hundred sixty-five numbers! Choice C.

## Solution 2: swap partners

Here's a slicker way. Three choices in each of six places gives seven hundred twenty-nine numbers in all.

Give each one a partner: find the first digit that isn't a three, and switch it between one and two.

So three, one, two, two, three, one pairs up with three, two, two, two, three, one.

The sum changes by one, so one partner has an even sum, and the other has an odd sum.

Only one number has nothing to swap: all threes. Its digits add to eighteen, which is even.

The other seven hundred twenty-eight make three hundred sixty-four pairs, with one even sum in each.

Then add the all threes number, and that's three hundred sixty-five. Same answer!

Pick this way when a small swap flips even to odd. Then see who's left over.

## Common traps

Choice A, two hundred forty-three, counts only the first five digits, and forgets the last one.

Choice E, seven hundred twenty-nine, counts every number, and never checks the sum.

Choice D, four hundred eighty-six, gives the last digit two choices every time: two times two hundred forty-three.

But when the first five digits have an even sum, only the two works.

Choice B, three hundred sixty-four, mixes up the rule: two endings after an even sum, and one after an odd sum.

That counts the numbers with an odd digit sum instead.

## Your turn: four digits to use

Your turn! This time you may use the digits one, two, three and five.

How many three-digit numbers use only those digits, and have an even digit sum?

Pause the video, and give it a try!

*(Pause and try it: 5 s countdown)*

## Your turn: the answer

One, three and five flip the sum. Only the two keeps it. So with one digit: one even, three odds.

Two digits: one plus three times three is ten evens. Three plus three times one is six odds.

For the last digit, each even has one good ending, and each odd has three.

So that's ten, plus three times six, which is…

Twenty-eight numbers!

## Recap

The big idea: leave the last digit for the end. Its choices depend on the sum before it.

Even so far, or odd so far? Count each group on its own.

Now try it with a longer number, and grow the table yourself. Keep exploring!
