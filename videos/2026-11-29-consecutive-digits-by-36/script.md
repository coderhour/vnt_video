# Four Consecutive Digits, Divisible by 36 | AMC 8-Style Level 5

## The question

Can any shuffle of five, six, seven, eight be a multiple of thirty-six?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: a four-digit number uses four consecutive digits, in some order.

For example, five, six, seven, eight. How many such numbers are divisible by thirty-six?

Is it two, three, four, six, or twenty-four?

Consecutive means back to back, with no gaps, like two, three, four, five.

Any run of four digits counts, in any order. We count the numbers that thirty-six divides.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: test 9, then test 4

Welcome back! Thirty-six is four times nine, and four and nine share no factor bigger than one.

So we need both tests. For nine, the digit sum must be a multiple of nine.

Let's make a list of every run. Zero to three adds to six. One to four adds to ten.

Then fourteen, eighteen, twenty-two, twenty-six, and six to nine adds to thirty.

Only one sum is a multiple of nine: eighteen, from three, four, five, six. Every other run is out!

Now the test for four: the last two digits must make a multiple of four.

Four choices for the tens digit, then three for the ones digit. That's twelve endings to check.

Thirty-four, thirty-five, thirty-six. Only thirty-six passes: it's four times nine.

Forty-three, forty-five, forty-six. Not one passes. Forty-six is four times eleven, plus two.

Fifty-three, fifty-four, fifty-six. Fifty-six passes: four times fourteen.

Sixty-three, sixty-four, sixty-five. Sixty-four passes: four times sixteen.

Three good endings: thirty-six, fifty-six and sixty-four.

Each ending uses two digits. The other two digits go in front, in either order.

Ending thirty-six leaves four and five: forty-five thirty-six, and fifty-four thirty-six.

Fifty-six and sixty-four leave two orders each as well. That's three endings times two orders.

So the count of numbers divisible by thirty-six is…

Six!

## Solution 2: the shortcut rules

Here's a faster way. Call the smallest digit n. The four digits add to four n plus six.

That sum runs from six to thirty, and it's always even. The only even multiple of nine in there is eighteen.

Four n plus six equals eighteen gives n equals three: the digits three, four, five, six.

For the endings, pick the last digit first. It must be even: four or six.

Ending in four needs an even tens digit. The only even one left is six: sixty-four.

Ending in six needs an odd tens digit: three or five. That's thirty-six and fifty-six.

When would you pick this one? When the list is long, or the clock is ticking.

## Common traps

Choice E, twenty-four, counts every order of three, four, five, six: four times three times two times one.

But that skips the test for four. A number ending in sixty-five is odd, so four can't divide it.

Choice B, three, counts the good endings, but forgets the two orders in front of each one.

Choice C, four, misses the ending sixty-four. That happens if you only try endings with the smaller digit first.

Those endings are thirty-four, thirty-five, thirty-six, forty-five, forty-six and fifty-six. Two of them work, and two times two is four.

Choice A, two, is what you'd get if you think a multiple of thirty-six must end in thirty-six.

Those two do work. But three thousand four hundred fifty-six is thirty-six times ninety-six, and it ends in fifty-six!

## Your turn: divisible by 18

Your turn! Same rules: four consecutive digits, in any order.

This time, how many such numbers are divisible by eighteen?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Divisible by 18: the answer

Eighteen is two times nine. The test for nine still leaves only three, four, five, six.

Now the test for two: the last digit must be even. So the number ends in four or six.

The other three digits fill the front in three times two times one, six orders.

Two endings times six orders. That makes…

Twelve numbers!

## Recap

The big idea: split thirty-six into four times nine, and run the digit-sum test first.

The digit sum picks the digits. The ending test picks the last two. Then count the orders in front.

Next time a big divisor shows up, break it into small tests. Happy shuffling, everyone!
