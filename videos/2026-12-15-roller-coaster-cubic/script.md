# Think It's 81? f(f(f(f(x)))) = 4 | AMC 10 Functions

## The question

This track climbs to four, dips to zero, and climbs back.

That one shape cracks a four-layer puzzle.

Here's the question. f of x equals x times x minus three, squared.

How many real numbers x satisfy f of f of f of f of x equals four?

Hi, I'm Vantee.

We apply f four times in a row, and the result must be four.

We want to count EVERY starting number x that does this.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: graph, then work backward

Welcome back! First, let's sketch the track from x equals zero to four.

f of zero is zero. f of one is one times minus two squared, which is four.

f of three is zero. f of four is four times one squared, which is four again.

So the track peaks at four when x is one, and dips to zero when x is three.

Left of zero it drops below zero. Right of four it rises above four.

Now slide a flat line across the track, at some height.

Any height strictly between zero and four crosses the track three times.

And all three crossings land strictly between zero and four.

But at height four, the line only touches the top of the hump.

So f of x equals four has just TWO solutions: x equals one, and x equals four.

Height zero is the same: just x equals zero, and x equals three.

Now let's work backwards, one layer at a time.

The last step must land on four. So the value before it was one or four.

That's two values. Step back again.

Height one is in the middle, so it has three solutions.

Height four has two, one and four. Three plus two makes five values.

Next layer: four of those five are middle heights. Four times three is twelve.

The value four adds two more. Twelve plus two is fourteen.

Last layer: thirteen of those fourteen are middle values. Thirteen times three is thirty-nine.

Plus two from the value four. Thirty-nine plus two is forty-one.

Each layer is three times the last, minus one: two, five, fourteen, forty-one.

So forty-one real numbers work. The answer is D, forty-one.

## Solution 2: when do you first hit four?

Now a slicker way. Follow one starting number as f is applied again and again.

Once the value is four, it stays four, because f of four is four.

So ask: on which step does the value FIRST become four?

To jump to four from any other value, you must be at one.

First hit on step one: x itself is one. That's one solution.

First hit on step two: f of x equals one. That's three solutions.

Step three: each of those three splits into three again. Nine.

Step four: nine times three, twenty-seven.

Every split gives three, because stepping back from a middle height stays in the middle.

Last, include x equals four itself, which never leaves four.

One, plus one plus three plus nine plus twenty-seven, is forty-one. It matches!

Use this way when a number is stuck on itself. Sort the numbers by when they first arrive.

## Common traps

Choice A, fourteen, is what you get after only three layers. We need four.

Choice B, twenty-seven, is what you'd get if you missed x equals four in f of x equals four.

Then only x equals one leads to four, and the layers go one, three, nine, twenty-seven.

Choice C, forty, is one plus three plus nine plus twenty-seven.

That forgets x equals four itself. f of four is four, every single time.

Choice E, eighty-one, gives every value three solutions at every step.

That's three to the fourth. But the hump's top only touches, so four gets two.

## Your turn: a variant

Your turn! Same f. How many real x satisfy f of f of f of x equals zero?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Welcome back! Zero is the valley's bottom, so f of x equals zero has two solutions.

Zero and three. Working backward: two values, then three times two minus one, five.

Then three times five minus one, fourteen. The answer is fourteen.

Or count first hits: x equals zero, plus one plus three plus nine. Fourteen again!

## Recap

To undo a function many times, work backward one layer at a time.

Watch the turning points.

A line through a hump's top meets the graph fewer times than one just below it.

Happy solving!
