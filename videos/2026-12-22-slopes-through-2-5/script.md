# Lines Through (2, 5): Triangle Area ≤ 20? | AMC 10 Geometry

## The question

Two roads cross. A straight fence must pass one tree.

Fence and roads close off a triangle of land.

Here's the math version, an AMC 10-style question.

Consider every line through the point two, five whose slope is a nonzero integer.

For how many of these lines is the triangle it makes with the two axes at most twenty in area?

Hi, I'm Vantee.

So every line must pass through the point two, five.

The slope can be one, two, three, or minus one, minus two, and so on.

We count the slopes whose triangle has area twenty or less.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Make a table

Let's find where a line with slope m hits each axis.

Its equation is y minus five equals m times, x minus two.

Put x equals zero. The y-intercept is five minus two times m.

Put y equals zero. The x-intercept is two minus five over m.

The axes meet at a right angle, so the area is one over two times the two legs.

Multiply the two intercepts and halve. Drop any minus sign, since it's an area.

For an uphill line, the area is two times m minus five, squared, over two times m.

Let's make a table. Slope one gives nine over two, four and a half.

Slope two gives one quarter. That line passes very close to the corner.

Then the areas climb. Slope ten gives forty-five over four.

Slope fourteen gives five hundred twenty-nine over twenty-eight. That's just under nineteen.

Slope fifteen gives one hundred twenty-five over six. That's over twenty!

Could steeper lines dip back under twenty? Split the area: two times m minus ten, plus twenty-five over two times m.

From slope fifteen on, two times m minus ten alone is already twenty or more.

The extra piece is positive, so the area stays over twenty. No way back.

So the uphill slopes that work are one through fourteen.

Now the downhill lines. Write the slope as minus k, with k positive.

The same steps give two k plus ten, plus twenty-five over two k.

Compare the uphill line with slope k: two k minus ten, plus twenty-five over two k.

The downhill triangle is bigger by exactly TWENTY!

Every uphill triangle has some area, so every downhill area is over twenty.

Check: slope two gave one quarter, and slope minus two gives twenty and a quarter.

So fourteen uphill slopes work, and no downhill ones.

The answer is fourteen, choice B.

## Solution 2: One inequality

Here's a second way: one inequality instead of a table.

For an uphill line, the area at most twenty means two times m minus five, squared, is at most forty times m.

Expand and move it all left: four times m squared, minus sixty times m, plus twenty-five, at most zero.

This parabola is symmetric about m equals seven and a half.

At m equals one it's minus thirty-one. At its mirror spot, fourteen, also minus thirty-one.

At zero and at fifteen it's plus twenty-five. So m from one to fourteen works.

For slope minus k, the same steps give two k minus five, squared, at most zero.

A square is never below zero. It's zero only at k equals five over two, not a whole number.

Again, fourteen. Pick this way when a table would get long.

## Common traps

Choice A, thirteen, is what a fence-post slip gives: fourteen minus one, instead of counting one to fourteen.

Choice C, fifteen, includes slope fifteen. But its area is one hundred twenty-five over six, more than twenty.

Choice D, sixteen, is what you'd get by rounding slopes minus two and minus three down to twenty.

Their areas are twenty and a quarter, and twenty and a sixth. Close, but over!

Choice E, twenty-eight, also counts minus one to minus fourteen. Downhill is always twenty bigger.

## Your turn: a variant

Your turn! Take every line through one, three with a nonzero integer slope.

For how many is the triangle with the axes at most EIGHT in area?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

Uphill, the rule becomes m squared, minus twenty-two times m, plus nine, at most zero.

It's minus twelve at one and at twenty-one, but plus nine at zero and twenty-two.

So twenty-one uphill slopes work.

Downhill, it's k minus one, times k minus nine, at most zero. Now downhill counts!

So k from one to nine. Both ends give exactly eight.

Twenty-one plus nine makes thirty!

## Recap

Recap: write the area using the slope, then turn the limit into a quadratic inequality.

And check BOTH directions: downhill lines may sneak in, or just miss.

Happy solving!
