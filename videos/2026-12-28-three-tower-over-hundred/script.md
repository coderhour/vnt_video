# 3 Trillion Digits, One Remainder: 3^(3^27) | AMC 10 Powers

## The question

This number has more than three trillion digits. Can we still find how it ends?

Hi, I'm Vantee.

What is the remainder when three, raised to the power three to the twenty-seventh, is divided by one hundred?

Is it three, twenty-seven, forty-three, eighty-three, or eighty-seven?

The bottom three is raised to a giant power. Let's call that power N.

Here, N is three to the twenty-seventh. That's more than seven trillion!

But when you divide by one hundred, the remainder is just the last two digits.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: two cycles

Welcome back! Let's list the powers of three, but keep only the last two digits.

Three, nine, twenty-seven, eighty-one. Next, eighty-one times three is two hundred forty-three.

Keep just the forty-three. Can we really drop the two hundred?

Yes! Two hundred times three is six hundred. Whole hundreds times any whole number stay whole hundreds.

So forty-three times three is one hundred twenty-nine. Keep twenty-nine.

Keep going: eighty-seven, sixty-one, eighty-three, forty-nine. That's three to the tenth.

Next, forty-seven, forty-one, twenty-three, sixty-nine, zero seven, twenty-one.

Then sixty-three, eighty-nine, sixty-seven, and zero one! That's three to the twentieth.

Zero one times three is zero three. That's how we started, with three!

So the endings repeat every twenty powers, like a clock with twenty spots.

So we need N's remainder when we divide it by twenty. Let's use the same trick, one floor up.

Three leaves three. Nine leaves nine. Twenty-seven is twenty plus seven, so it leaves seven.

Now we can just triple the seven: full twenties stay full twenties. That's twenty-one, which leaves one.

One times three is three, and we're back at the start. Three, nine, seven, one: a cycle of four!

Our top power is twenty-seven. That's six groups of four, with three steps left over.

Three steps: three, nine, seven. So N leaves seven when divided by twenty.

Back to the clock. Seven steps: three, nine, twenty-seven, eighty-one, forty-three, twenty-nine, and

Eighty-seven! Choice E.

Let's test a smaller tower. Three, to the power three cubed, is three to the twenty-seventh.

Twenty-seven leaves seven when divided by twenty, just like N. So we'd predict eighty-seven.

Written out, it's over seven trillion, and its last two digits are eighty-seven. It works!

## Solution 2: square to jump ahead

Here's a faster way, with no long list. Let's jump ahead by squaring.

Three to the fifth is five threes multiplied together: two hundred forty-three.

Five threes times five threes is ten threes, three to the tenth. For the ending, just square the forty-three.

Forty-three times forty-three is one thousand eight hundred forty-nine. So three to the tenth ends in forty-nine.

Square again for three to the twentieth. Forty-nine times forty-nine is two thousand four hundred one.

It ends in zero one. Multiply numbers that end in zero one, and the answer still ends in zero one.

So twenty more threes never change the ending. We can take full twenties away from N.

Three to the fourth is eighty-one, four twenties plus one. So times eighty-one keeps the leftover the same.

The big power N is twenty-seven threes: six groups of four threes, and three more threes.

So only those last three count. They make twenty-seven, which leaves seven. So N leaves seven again!

Now three to the seventh: two hundred forty-three times nine is two thousand one hundred eighty-seven. Eighty-seven again!

When would you pick this one? When the list would be long, squaring jumps ahead fast.

## Common traps

Choice A, three, is what you'd get by climbing from the bottom: three cubed, then all that to the twenty-seventh.

That makes three to the eighty-first: four full laps, then one step, to three. But the top power comes first.

Choice B, twenty-seven, is what you'd get if you divided N by four. That leaves three, and three cubed is twenty-seven.

A cycle of four is right for the last digit alone. For the last two digits, the cycle is twenty.

Choice D, eighty-three, is step nine on the clock. You'd land there by stopping the small cycle at nine.

Choice C, forty-three, is step five. But N can't leave five: it's made only of threes, so five can't divide it.

## Your turn: a variant

Your turn! What is the remainder when seven, raised to the power three to the twenty-seventh, is divided by one hundred?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

Same plan: keep the last two digits. Seven, then seven times seven is forty-nine.

Forty-nine times seven is three hundred forty-three. Keep forty-three.

Forty-three times seven is three hundred one. That ends in zero one already! So this loop is only four long.

So now divide N by four. Powers of three leave three, one, three, one. Odd powers leave three.

Twenty-seven is odd, so N leaves three. Three steps on the new loop: seven, forty-nine, and

Forty-three!

## Recap

The big idea: remainders of powers repeat in a cycle. Find the cycle length first.

Then only the exponent's remainder matters. If the exponent is a power too, find its cycle too.

Keep exploring!
