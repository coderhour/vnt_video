# Round Down First or Last: Same Sum? | AMC 10 Probability

## The question

The tempting answer is one over four. It's wrong, and this picture shows why.

Two numbers, x and y, are chosen independently, at random, from zero to one.

The floor of a number rounds it down to a whole number.

We want the floor of two x plus two y to equal the floor of two x, plus the floor of two y.

And y must be at least half of x, and at most double x. What's the chance of both?

Hi, I'm Vantee.

Think of two x and two y as money. The floor keeps only the whole dollars.

Add one dollar thirty and one dollar forty. The floor is two, and one plus one is two. It works!

Add eighty cents and sixty cents. The floor is one, but zero plus zero is zero. It fails!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: draw both rules

Welcome back! Look at the cents left over. Thirty and forty stay under a dollar, so that works.

But eighty and sixty make an extra dollar, and that breaks the rule.

So the floor rule really says: the two leftovers add up to LESS than one.

Let's draw it, with x across and y up. Each spot in this square is one random pair.

The square has area one, so our chance is the AREA of the winning spots.

When x is one half, two x reaches one. The same goes for y. So let's cut the square there.

In the bottom left square, both floors are zero, so the leftovers are two x and two y.

Their sum is less than one when x plus y is less than one half. That's this triangle.

The leftovers restart at each square's own corner. So we get the same triangle, four times!

Each triangle has two legs of one half, so its area is one over eight.

Next, the second rule. Since y is at most double x, we stay under this steep line.

And y is at least half of x, so we stay above this gentle line.

That leaves a wedge. We win where it covers a triangle.

Bottom left first. On the steep line, y is two x. On the long side, x plus y is one half.

Where they cross, three x is one half. So x is one over six.

The gentle line is the mirror image. There, y is one over six, so x is two over six.

So the cuts are at one sixth and two sixths, and the side ends at three sixths. Three EQUAL parts!

Equal bases and the same height mean equal areas. The wedge keeps the middle third.

At the bottom right, only the gentle line cuts the triangle. We keep the piece above it.

On the left edge, x is one half, so the line is one over four high.

On the long side, x plus y is one, and x is double y. So y is one third, and x is two thirds.

Turn your head sideways! The base is one over four, and the height is two thirds minus one half.

So the height is one sixth, and the area is one over forty-eight. That's a sixth of the whole triangle.

The top left triangle is its mirror twin, so it keeps one sixth too.

At the top right, two corners sit exactly ON our lines. So the WHOLE triangle fits in the wedge!

Add them up: one third, plus one sixth, plus one sixth, plus one. That's five thirds.

Five thirds of one over eight is five over twenty-four, choice B!

## Solution 2: a six by six grid

Here's another way, on graph paper. Stretch the square to six by six, so there are thirty-six boxes.

The bottom left piece is a square of four, minus corners of one, one, and one half. That's one and a half.

Each side piece has base one and a half, and height one. That's three quarters of a box, twice.

The top right triangle has two legs of three. That's four and a half boxes.

All together, seven and a half boxes out of thirty-six. That's five over twenty-four again!

Pick triangle parts when you spot equal pieces, and the grid when you'd rather measure.

## Common traps

Choice C, one over four, is a half times a half, the chance that each rule holds alone.

But these rules aren't independent. Inside the wedge, the floor rule works LESS than half the time.

Choice E, one over two, forgets the wedge. Choice A, one over eight, is only the top right triangle.

Choice D, seven over twenty-four, is what you'd get from the wedge spots that BREAK the floor rule.

## Your turn: a wider wedge

Your turn! Same x and y, same floor rule, but a wider wedge.

Now y is at least one third of x, and at most triple x. What's the chance of both rules?

Pause here, and visit one triangle at a time!

*(Pause and try it: 5 s countdown)*

At the bottom left, four x is one half. The cuts are at x equals one over eight, and three over eight.

So the wedge keeps the middle half of that triangle. That's one over sixteen.

The bottom right piece has base one third and height one over four. That's one over twenty-four.

Its mirror partner matches, and the top right still wins completely: one over eight.

Over forty-eight: three, plus two, plus two, plus six. That's thirteen over forty-eight!

## Recap

The big idea: turn each rule into a shape, then measure where the shapes overlap.

And floors add up perfectly when the leftovers make less than one whole.

Keep exploring!
