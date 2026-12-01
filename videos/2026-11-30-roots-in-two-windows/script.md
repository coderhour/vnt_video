# Roots in Two Windows | AMC 10-Style Level 5

## The question

Guess first: is this chance bigger or smaller than one in six?

Lock in your guess!

Hi, I'm Vantee.

Today's AMC 10-style question: a and b are picked independently, at random, from zero to six.

What's the probability that x squared minus a x plus b equals zero has two real roots,

one root between zero and one, and the other between two and four?

Choice A: five over thirty-six. Choice B: one over six. Choice C: seven over thirty-six.

Choice D: one over four. Choice E: five over eighteen.

The pair a, b is a random point in a six by six square. Its area is thirty-six.

So we find the area of the good points, then divide by thirty-six.

A point is good when its curve crosses the x-axis once in each window.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Check the signs

Call it f of x: x squared minus a x plus b. Its graph is a U shape that opens up.

It dips below the x-axis only between its two roots. Outside them, it's above.

Put a root in each window. At x equals zero, the curve is on or above. At x equals one, on or below.

At x equals two, it's on or below. At x equals four, it's back on or above.

It works backwards too. With those four signs, the curve must cross down between zero and one,

and cross back up between two and four. So one root lands in each window.

Now plug in. At x equals zero, the left side is just b. So b is at least zero.

At x equals one, it's one minus a plus b. At most zero means b is at most a minus one.

At x equals two, it's four minus two a plus b. So b is at most two a minus four.

At x equals four, it's sixteen minus four a plus b. So b is at least four a minus sixteen.

Each rule is a straight line. We stay above b equals zero, and above b equals four a minus sixteen.

And we stay below b equals a minus one, and below b equals two a minus four.

The good points make a four-sided shape with corners two zero, four zero, five four, and three two.

The whole shape fits inside the six by six square, so nothing gets cut off.

Now the area. Box it in: a from two to five, b from zero to four. Three by four is twelve.

Cut away the outside pieces. Bottom right: a triangle with legs one and four. Area two.

Bottom left: a triangle with legs one and two. Area one.

Top left: a one by two rectangle, area two, and a triangle with legs two and two, area two.

Twelve minus two, minus one, minus two, minus two leaves five.

So the probability is five over thirty-six. The answer is A!

Six over thirty-six would be one in six. So the chance is a little SMALLER. Did you guess right?

## Solution 2: Start from the roots

Here is a second way: start from the roots. Call them r and s.

Then the equation is x minus r, times x minus s, equals zero.

Multiply out: x squared, minus r plus s times x, plus r times s.

So a is r plus s, and b is r times s. The sum and the product of the roots.

The letter r goes from zero to one, and s goes from two to four. That's a little box of root pairs.

Move its corners over. Roots zero and two give a equals two, b equals zero.

Roots zero and four give four, zero. Roots one and four give five, four.

The pair one, two gives three, two. The same four corners as before!

Along each edge, one root stays fixed. Then b changes evenly with a, so the edge stays straight.

So the box of roots becomes our shape. Area five, probability five over thirty-six.

Use this way when the windows for the roots are given: the corners come almost for free.

## Common traps

Choice B, one over six, is area six: what you'd get if you skipped the check at x equals two.

That adds a triangle with corners one zero, two zero, and three two. Its area is one.

Choice C, seven over thirty-six, is area seven: what you'd get keeping the cut-off pieces instead.

Choice D, one over four, is area nine: split the shape into four and one, then count the four twice.

Choice E, five over eighteen, is area ten. That's the shoelace formula without its one over two.

## Your turn: a variant

Your turn! Same a and b, picked at random from zero to six.

Now one root is between zero and one, the other between three and four. What's the chance?

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

Use the corner trick. Roots zero and three give three, zero. Roots zero and four give four, zero.

Roots one and four give five, four. Roots one and three give four, three.

Cut along a equals four. Both pieces are triangles with a side of three on that line.

Each piece reaches one across, so each has area three over two. Together, three.

So the probability is three over thirty-six, which is one over twelve.

## Recap

To trap a root in a window, check the sign of the U-shaped curve at the window's ends.

Each check is a straight line, so the good points make a shape you can measure.

Now go try the variant again without me!
