# f(f(f(x))) = x/2: How Many Solutions? | AMC 10 Functions

## The question

A candy maker stretches taffy to double length, then folds it in half.

This graph does exactly that. Now do it three times!

Let f of x be one minus the absolute value of two x minus one, for x from zero to one.

Its graph climbs from zero up to one, then comes back down to zero.

How many numbers x from zero to one make f of f of f of x equal x over two?

Four, six, seven, eight, or nine?

Hi, I'm Vantee.

So we feed x into f, three times in a row.

Then we count the x values where that output equals x over two. Those are crossing points of two graphs.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: grow the zigzag

Welcome back! Our strategy: build the graph of f of f of f, one f at a time.

First, f itself. On the left half, f of x is two x. On the right half, it's two minus two x.

Now f of f. As x runs from zero to one over two, f of x climbs all the way from zero to one.

So f of f traces the whole tent there: up, then down.

On the right half, f of x runs from one back to zero. Another whole tent!

Here, each f doubles the pieces, because every piece runs all the way from zero to one.

One f gives two pieces. Two f's give four. Three f's give eight.

Each of the eight pieces is one over eight wide, and goes between zero and one.

Now add the line y equals x over two. It starts at zero and only climbs to one over two.

Look at a middle piece. At one end, the zigzag is at zero, below the line.

At its other end, the zigzag is at one, above the line. So it must cross the line.

It crosses only once: two different straight lines meet at most once.

Careful with the first piece! At x equals zero, both graphs are at zero. That's a solution.

Then the zigzag shoots up, far above the gentle line. So piece one gives only x equals zero.

The other seven pieces cross once each, and never at a corner, where the zigzag is at zero or one.

One plus seven. So the answer is…

Eight solutions!

## Solution 2: solve each piece

Here's a way to find the actual numbers. Write each piece as a formula.

On the first piece, f of f of f of x is eight x. Eight x equals x over two only at x equals zero.

The second piece goes down: two minus eight x. Setting that equal to x over two gives x equals four over seventeen.

Is four over seventeen inside this piece, between one over eight and two over eight? Yes!

Do the same for every piece. The up pieces give fractions over fifteen, and the down pieces give fractions over seventeen.

Eight different numbers, each inside its own piece. Eight solutions again!

When would you pick this one? When you want the exact x values, or to double-check a count.

## Common traps

Choice A, four, is what you'd get if you stopped at f of f: four pieces, four crossings.

But we apply f three times, so the pieces double once more, to eight.

Choice B, six, is what you'd get if the function f added two pieces each time: two times three.

But the function f doubles the pieces each time. It doesn't just add two more.

Choice C, seven, comes from skipping x equals zero, because it sits right at the edge.

But the question allows x equal to zero, and there both sides are zero.

Choice E, nine, counts x equals zero twice: once for piece one, and once as the edge point.

But it's one number, so it counts once.

## Your turn: a falling line

Your turn! Same f. How many x from zero to one make f of f of x equal one minus x?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Falling line: the answer

Applying f twice makes four pieces, each one over four wide. The line one minus x falls from one to zero.

Pieces one, two and three each have one end above the line and one end below. One crossing each.

The last piece starts above the line: one versus one over four.

It only meets the line at x equals one, where both are zero.

They are one over five, one over three, three over five, and one.

Three plus one. So the answer is…

Four solutions!

## Recap

Big idea: split a zigzag into straight pieces, and check the two ends of each piece.

If one end is above the line and the other is below, that piece crosses it exactly once.

Then check the edges, so every solution counts once.

Happy solving!
