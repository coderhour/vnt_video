# Draw 4 Marbles: How Many Colors? | AMC 10 Expected Value

## The question

Four marbles, three colors: over forty percent of the time, a color goes missing!

So how many colors should you expect to see?

A bag has four red, four white and four blue marbles.

Four marbles are drawn at random without replacement.

What is the expected number of different colors among them?

Hi, I'm Vantee.

Choice A, sixty-five over twenty-seven. Choice B, five over two.

Choice C, eighty-five over thirty-three. Choice D, eight over three. Choice E, eleven over four.

Without replacement means a marble that comes out stays out.

Expected number means the average count of colors, over all the ways to draw.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Sort the Hands

Think of the twelve marbles as all different, so every hand of four is equally likely.

Twelve choose four is four hundred ninety-five hands. Let's sort them by number of colors.

One color: all four reds, all four whites, or all four blues. That's three hands.

Two colors: first pick which two colors. There are three pairs.

Those two colors have eight marbles. Eight choose four is seventy hands.

But two of those use only one color. Seventy minus two is sixty-eight.

Three pairs times sixty-eight is two hundred four hands.

Three colors: all the rest. Four hundred ninety-five, minus three, minus two hundred four, is two hundred eighty-eight.

Let's double-check. Three colors in four marbles means one color shows up twice.

Three ways to pick that color, six ways to pick its pair, then four and four for the others.

Three times six times four times four is two hundred eighty-eight. It matches!

Now the average. Count the colors in every hand and add them up.

One times three, plus two times two hundred four, plus three times two hundred eighty-eight.

That's three, plus four hundred eight, plus eight hundred sixty-four. One thousand two hundred seventy-five in all.

Divide by four hundred ninety-five. Both numbers are fifteen times something.

One thousand two hundred seventy-five over four hundred ninety-five is eighty-five over thirty-three. The answer is C!

## Solution 2: One Color at a Time

Here's a faster way. Ask three yes-or-no questions: is there a red? A white? A blue?

Each yes scores one point, and the points add up to the number of colors.

So the expected number of colors is the sum of three chances.

Let's find the chance of NO red. Then all four marbles come from the eight non-reds.

Eight choose four is seventy. So no red has chance seventy over four hundred ninety-five.

That's fourteen over ninety-nine.

Or draw one at a time: eight over twelve, times seven over eleven, times six over ten, times five over nine.

So red shows up with chance one minus fourteen over ninety-nine. That's eighty-five over ninety-nine.

White and blue are no different. Each has the same chance.

Three times eighty-five over ninety-nine is eighty-five over thirty-three. Same answer!

But wait, the colors are linked. If red is missing, the other colors are more likely to show.

That's okay! Adding chances works even when the events are linked.

Pick this way whenever a question asks for an expected count. Look at one color at a time!

## Common traps

Choice A, sixty-five over twenty-seven, is what you'd get if each marble were put back.

Then each draw misses red with chance two over three. No red would be two over three, to the fourth power.

But here a drawn marble stays out, so the hand spreads out. A color goes missing less often.

Choice B, five over two, is halfway between two and three colors.

That would fit if two and three colors were equally likely.

But three colors wins, two hundred eighty-eight hands to two hundred four.

Choice D, eight over three, would need each color to go missing just one time in nine.

Choice E, eleven over four, would need one time in twelve.

The true chance is fourteen over ninety-nine, bigger than both. So D and E are too big.

## Your turn: a variant

Your turn! A bag has three red, three white and three blue marbles.

Draw three without replacement. What is the expected number of different colors?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

No red means all three marbles come from the six non-reds.

Six choose three is twenty, out of nine choose three, eighty-four. That's five over twenty-one.

So red shows up with chance sixteen over twenty-one.

Three colors, so three times sixteen over twenty-one. The answer is sixteen over seven!

## Recap

To find an expected count, split it into yes-or-no questions and add up their chances.

When yes is hard to count, count the no instead, and subtract from one.

See you at the next one!
