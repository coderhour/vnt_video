# First Digit Equals the Sum of the Others | AMC 8-Style Level 5

## The question

Three of these start with a one. Fifty-five start with a nine!

So how many are there in all?

Hi, I'm Vantee.

How many four-digit numbers have a first digit equal to the sum of the other three digits?

One example is seven thousand three hundred forty. Seven equals three plus four plus zero.

Here are the five choices.

So the first digit is the boss. The other three digits must add up to it.

The first digit can't be zero, or it isn't a four-digit number.

The other three can be any digit, zero included.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Fix the first digit

Let's fix the first digit, and make a list. Start with a one.

The other three must add to one: a single one and two zeros. That's three numbers.

Now try a two. Two plus zero plus zero fits in three ways.

One plus one plus zero fits in three more ways. That's six.

Lists get long fast. So let's sort by the second digit.

Say the first digit is seven. If the second digit is zero, the last two add to seven.

That's eight pairs: zero and seven, one and six, all the way to seven and zero.

If the second digit is one, the last two add to six. That's seven pairs.

Each step up loses one pair: eight, seven, six, down to one.

Eight plus seven plus six, all the way down to one, makes thirty-six.

The same idea works for every first digit.

A first digit of one gives two plus one, or three. A two gives three plus two plus one, or six.

First digits one to five give three, six, ten, fifteen, and twenty-one.

Six to nine give twenty-eight, thirty-six, forty-five, and fifty-five.

There's the fifty-five from the start, for a first digit of nine.

Now add them up, one row at a time.

Three, nine, nineteen, thirty-four, fifty-five.

Then eighty-three, one hundred nineteen, one hundred sixty-four.

Last, add fifty-five. The total is two hundred nineteen!

## Solution 2: Stars and bars

Now a clever way. Let's flip the question around.

Pick the last three digits first. Then the first digit has no choice. It's their sum.

So we need three digits that add to one through nine. We'll count a sum of zero too, then remove it.

Here's the trick. Add a helper number for the leftover, so all four add to exactly nine.

For seven three four zero, three plus four plus zero is seven. So the leftover is two.

Now line up nine stars, and use three bars to split them into four groups.

The groups are the second digit, the third digit, the fourth digit, and the leftover.

Three stars, a bar, four stars, two bars, two stars. That's three, four, zero, and two.

Every way to place the bars gives one number, and every number gives one way.

So we choose three spots for the bars, out of twelve spots in a row.

Twelve times eleven times ten counts the bars in order: one thousand three hundred twenty.

But the three bars look the same, so divide by six. That gives two hundred twenty.

One way puts every star in the leftover: zero, zero, zero. Its first digit is zero.

Remove it. Two hundred twenty minus one is two hundred nineteen. Same answer!

When would you pick this one? When the list would be too long to add by hand.

## Common traps

Two hundred twenty forgets to remove zero zero zero zero, which isn't a four-digit number.

One hundred sixty-five is what you'd get if you missed one pair each time, like zero and seven.

Then the rows shrink to one, three, six, up to forty-five. Those add to one hundred sixty-five.

Two hundred ten is what you'd get if each row missed one number, like seven thousand seven hundred.

Two hundred eighty-five is too many. Solution two found at most two hundred twenty.

## Your turn: a variant

Your turn! How many three-digit numbers have a first digit equal to the sum of the other two?

Like seven hundred thirty-four. Seven equals three plus four.

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Fix the first digit again. A first digit of one leaves two ways: one zero, or zero one.

Each bigger first digit adds one more way. So the rows are two, three, four, up to ten.

Two plus three plus four, all the way up to ten, makes fifty-four.

Or use bars: two bars in eleven spots gives fifty-five. Remove zero zero, and it's fifty-four!

## Recap

Fix the first digit, count the ways the rest add up to it, then add the rows.

Or flip it: pick the last digits freely, and let the first digit follow.

Next time you see a four-digit number, check its first digit!
