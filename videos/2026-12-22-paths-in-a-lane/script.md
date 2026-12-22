# 924 Grid Paths, One Narrow Lane

## The question

Squeeze these grid paths into a narrow lane, and over half of them still fit.

Sounds wrong? Let's count them.

Hi, I'm Vantee.

Here's today's AMC 10-style puzzle. A path goes from zero, zero to six, six on a grid.

Each step goes one unit right or one unit up.

At every point on the path, x and y must differ by at most two.

How many such paths are there?

The five choices are on screen, from sixty-four up to nine hundred twenty-four.

So every dot we visit must stay close to the diagonal line.

That's the green lane: x minus y stays between minus two and two.

Every path takes twelve steps: six rights and six ups.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Dot by dot

Welcome back! Let's write on each dot how many paths reach it.

You can only arrive at a dot from the left or from below.

So each dot's number is the number on its left plus the number below it.

Dots outside the lane count as zero, because no path may touch them.

The start gets a one. So do the two dots to its right, and the two dots above it.

The dot at one, one gets one plus one: two.

The dot at two, one gets two from the left, plus one from below, which makes three.

For the dot at three, one, the dot below is outside the lane. So only the three from the left is used.

The dot at two, two gets three plus three. That's six.

Let's keep going, one diagonal row at a time.

The middle dots read one, two, six, eighteen, fifty-four, one hundred sixty-two.

The last dot gets two hundred forty-three from the left, plus two hundred forty-three from below.

The answer is B: four hundred eighty-six.

## Solution 2: Steps in pairs

Did you spot it? From two on, each middle number is three times the one before.

Here's why. Let's track one number: x minus y.

Each right step adds one to it. Each up step takes one away.

The lane keeps it at minus two, minus one, zero, one, or two.

Step one is right or up. That's two choices, and we land at one or minus one.

Now let's take the steps in pairs. Say we're at plus one.

Right, then right again, goes to three. That's not allowed!

Right, then up, goes to two, then back to one. That's fine.

Up, then right, goes to zero, then back to one. That's fine as well.

Up, then up again, goes to zero, then minus one. Also fine.

So from plus one, exactly three of the four pairs work. Minus one is the mirror image.

Every pair lands on plus one or minus one again, so the same three choices repeat.

Steps two to eleven make five pairs, with three choices each.

After step eleven we're at six, five or five, six. The last step is forced.

Total: two, times three five times over, times one.

That's two times two hundred forty-three: four hundred eighty-six again!

Just right of the middle: one, three, nine, twenty-seven, eighty-one, two hundred forty-three!

Powers of three, just as the pairs predicted.

Dot by dot always works. Pick pairs when the lane is narrow and the choices repeat.

## Common traps

Choice E, nine hundred twenty-four, counts every path, with no lane at all: twelve choose six.

Choice A, sixty-four, is what you'd get if x and y could differ by at most one.

Then every pair of steps has just two choices: right-up or up-right. Two to the sixth is sixty-four.

Choice D, seven hundred ninety-two, is what you'd get if they could differ by three.

Choice C, five hundred forty, is close. But our count is two times a power of three.

Half of five hundred forty is two hundred seventy, and that's not a power of three.

## Your turn: a variant

Your turn! Same rules, but now the path goes from zero, zero to five, five.

The x and y still differ by at most two. How many paths are there?

Pause the video and count the pairs. Comment your answer!

*(Pause and try it: 5 s countdown)*

Ten steps in all. The first step has two choices.

Steps two to nine make four pairs, with three choices each.

The last step has no choice. Two times three to the fourth: one hundred sixty-two!

Check the grid: the middle dot at five, five shows one hundred sixty-two as well.

## Recap

Here's the big idea. In a narrow lane, track how far you are from the middle.

Group the steps in pairs. When every pair has the same number of choices, multiply.

See you at the next one!
