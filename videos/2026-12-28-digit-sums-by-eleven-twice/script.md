# Both Digit Sums Divisible by 11: Smallest n? | AMC 10-Style Level 4

## The question

Nadia's odometer ticks up one mile. Can both digit sums be multiples of eleven?

What is the smallest positive integer n,

so that the digit sums of n and of n plus one are both divisible by eleven?

The choices are one hundred ninety-nine thousand nine hundred ninety-nine, two hundred eighty-nine thousand nine hundred ninety-nine,

one million nine hundred ninety-nine thousand nine hundred ninety-nine, two million eight hundred ninety-nine thousand nine hundred ninety-nine,

and three million seven hundred ninety-nine thousand nine hundred ninety-nine.

Hi, I'm Vantee.

The digit sum adds up the digits. For fourteen, that's one plus four, five.

We need n AND the next number to both land on a multiple of eleven. And we want the smallest n.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: watch the nines roll

Welcome back! Let's run an odometer. Fourteen ticks to fifteen: digit sum five, then six.

The digit sum went up by just one. Two neighbors like that can't both be multiples of eleven.

So a wheel must reset from nine to zero! Fifty-nine ticks to sixty: digit sum fourteen, then six.

The nine wheel reset to zero, which cost nine. The next wheel ticked up one. Net: down by eight.

Now two wheels reset. One hundred ninety-nine ticks to two hundred.

Nineteen falls to two, a drop of seventeen. Each reset wheel costs nine, and one wheel ticks up.

Three wheels reset: the drop is twenty-six. Four wheels: thirty-five.

Five wheels reset: the drop is forty-four.

Both digit sums are multiples of eleven, so the drop between them must be a multiple of eleven too.

Eight, seventeen, twenty-six, thirty-five: no. Forty-four is four times eleven: yes!

The next count that works is sixteen nines, and that number would be far bigger. So, five nines.

Five nines add up to forty-five. That's not a multiple of eleven, so n needs more digits in front.

The next multiple of eleven is fifty-five. So the front digits must add ten more.

One digit stops at nine, so we need two. The smallest pair that adds to ten makes nineteen.

But wait! That nine sits right next to the others. Now SIX wheels reset, and the drop is fifty-three.

So the front can't end in nine. The next number with digit sum ten is twenty-eight.

Put it all together. The smallest n is

Two million eight hundred ninety-nine thousand nine hundred ninety-nine!

Check: two plus eight plus forty-five is fifty-five, a multiple of eleven.

Add one and you get two million nine hundred thousand, with digit sum eleven. Both work!

## Solution 2: remainders and working backward

Here's a faster way. Only the remainder, after dividing by eleven, matters.

Losing nine is like losing eleven, then getting two back. And losing eleven never changes the remainder.

Each wheel that resets pushes the remainder up by two. The wheel that ticks up adds one more.

One from the tick, then two for each nine: three, five, seven, nine, eleven!

That's one full lap, right back to the same remainder. So, n ends in five nines.

Now work backward. With five nines, n plus one ends in five zeros.

The smallest number with digit sum eleven is twenty-nine. That makes two million nine hundred thousand.

Take away one, and we land on the same answer.

When would you pick this one? When the drops get big, remainders keep the numbers tiny.

## Common traps

Choice A, one hundred ninety-nine thousand nine hundred ninety-nine, is what you'd get with five nines and just a one in front.

Its digit sum is forty-six, and two hundred thousand has digit sum two. Neither one works!

Choice B, two hundred eighty-nine thousand nine hundred ninety-nine, is what you'd get with one nine too few.

Add one, and the digit sum is eleven. But its own digit sum is forty-six. So it's n that fails!

Choice C, one million nine hundred ninety-nine thousand nine hundred ninety-nine, is the nineteen trap.

Its digit sum is fifty-five, but six wheels reset. Two million has digit sum two.

Choice E, three million seven hundred ninety-nine thousand nine hundred ninety-nine, is sneaky. Its digit sums are fifty-five and eleven.

Both work! But it starts with thirty-seven, and twenty-eight is smaller. We need the smallest n.

## Your turn: multiples of seventeen

Your turn! Find the smallest n with the digit sums of n and n plus one both multiples of seventeen.

Pause the video, count your nines, and post your answer in the comments!

*(Pause and try it: 5 s countdown)*

## Multiples of seventeen: the answer

Now the drop must be a multiple of seventeen. Eight: no. Seventeen: yes! So, two nines.

Two nines add to eighteen. The next multiple of seventeen is thirty-four, so the front must add sixteen.

The smallest is seventy-nine, but that adds a third nine to the row. Next comes eighty-eight.

So the smallest n is

Eight thousand eight hundred ninety-nine!

Its digit sum is thirty-four. Add one, and eight thousand nine hundred has digit sum seventeen. Both work!

## Recap

The big idea: when a wheel resets from nine to zero, the digit sum takes a hit of nine.

Count the resets that fit. Then find the smallest front that fits and doesn't end in nine.

Next time a row of nines rolls over, you'll know what to do. You have got this!
