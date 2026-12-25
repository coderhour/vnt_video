# A Park in the Way: Count the Routes | AMC 8-Style Level 4

## The question

A park blocks the middle of town. How many ways around it?

Hi, I'm Vantee.

This grid of streets is four blocks wide and four blocks tall.

A square park fills the middle, and there are no streets inside it.

Moving only right or up along the streets, how many different routes go from A to B?

Is it thirty-four, thirty-six, fifty-two, sixty-four, or seventy?

The streets around the edge of the park are open. The streets inside it are gone.

Every route is eight blocks long: four rights and four ups, in some order.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: number the corners

Welcome back! Let's write a number on every corner: the number of ways to reach it.

The bottom street can only be walked right, and the left street only up. So those are all ones.

At any other corner, your last step comes from the left, or from below.

So add the number on the left and the number below. One plus one is two.

The second row goes one, two, three, four, five.

In the middle of the park, no street leads to the corner. So it gets a zero.

Third row: one, three, zero. Next, only the four from below. Then four plus five is nine.

Fourth row: one, four, four, eight, seventeen.

The top row starts one, five, nine, seventeen. Now, at B, seventeen plus seventeen is…

Thirty-four routes! That's Choice A.

## Solution 2: stop halfway

Here's a faster way. Stop every route halfway, after four blocks.

Four steps from A, you must be on this slanted line of five corners.

The middle corner is inside the park, so four corners are left.

Take the top left corner: one way in, all ups, and one way out to B, all rights.

Next corner: one right and three ups. The right can come first, second, third or fourth: four ways.

From there to B is three rights and one up. That's four ways again.

Any start can join any finish, so multiply: four times four is sixteen routes.

The other two corners mirror these. One plus sixteen plus sixteen plus one is thirty-four again.

Use this way when a square grid has something blocking its middle.

## Common traps

With streets in the park, its middle corner would get three plus three: six ways in.

There would be six ways on to B as well. Six times six is thirty-six more routes.

Choice B, thirty-six, counts only those routes through the park. They're the ones you can't walk!

Choice E, seventy, is thirty-four plus thirty-six. It counts the full grid and forgets the park.

Sixty-four is what you'd get if you took away the six ways in, but forgot to multiply by the six ways out.

Fifty-two is what you'd get if you took away only the routes going straight across the park.

There are eighteen of those, but a route could also turn in the middle.

## Your turn: move the park

Your turn! This grid is four blocks wide and three blocks tall.

The park now fills the two by two square at the bottom right. The streets along its edge are open.

With the same moves, how many routes go from A to B?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Move the park: the answer

The bottom row is all ones, and the corner in the middle of the park gets a zero.

So the second row goes one, two, three, zero, one.

The third row goes one, three, six, six, seven.

The top row starts one, four, ten, sixteen. At B, sixteen plus seven is…

Twenty-three routes!

## Recap

The big idea: add the left number and the number below, with a zero where no street leads.

Next time you walk around a park, count your ways home. See you soon!
