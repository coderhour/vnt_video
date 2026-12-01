# Divides the Sum of the Other Two? | AMC 10 Number Theory

## The question

One, two, three works. So does one, one, two. Which family is bigger?

How many ordered triples x, y, z of positive whole numbers have a sum of thirty or less,

with each number dividing the sum of the other two?

Hi, I'm Vantee.

Check one, two, three: one divides five, two divides four, and three divides three.

Ordered means one, one, two and two, one, one count as different triples.

Our goal: count every such triple with a sum of at most thirty.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Squeeze the biggest

Let's sort the numbers first, and bring the orders back at the end.

Call them x, y, z, with x no bigger than y, and y no bigger than z.

The biggest one, z, must divide x plus y.

But x plus y is at most z plus z, which is two z.

So x plus y is a multiple of z, no bigger than two z. It's z or two z.

If x plus y is two z, then x and y must both equal z.

That's the all-equal family: k, k, k. Each k divides two k.

Otherwise x plus y equals z. Then y divides x plus z, which is two x plus y.

So y divides two x. And two x is at most two y.

So two x equals y, or two x equals two y.

If y equals x, we get k, k, two k.

If y equals two x, we get k, two k, three k.

In both, x divides y plus z, since they're multiples of x.

So every answer is a copy of one, one, one; one, one, two; or one, two, three.

## Count sizes and orders

Now let's count. The all-equal family has sum three k, at most thirty.

So k goes from one to ten. That's ten triples, each with only one order.

Next, one, one, two times k has sum four k. So k goes up to seven.

Seven sizes, and the big number can sit in three spots. Seven times three is twenty-one.

Last, one, two, three times k has a total of six k. So k goes up to five.

Three different numbers have six orders. Five times six is thirty.

Remember your guess? One, two, three wins, thirty to twenty-one, thanks to its extra orders.

Ten plus twenty-one plus thirty is sixty-one. The answer is C!

## Solution 2: Fractions of the total

Here's a slicker way to find the shapes. Call the total T.

If x divides y plus z, it also divides y plus z plus x. That's T!

So x, y and z each divide the total.

Then x is T over a whole number p. Same for y and z, with q and r.

Add them up: T over p, plus T over q, plus T over r, equals T.

Divide by T: one over p, plus one over q, plus one over r, equals one.

Make p the smallest. If p were four or more, the sum is at most three quarters. Too small!

If p is three, all three must be three: one third each.

If p is two, the other two fractions add to one over two.

Then q can't be two, and five or more is too small. So q is three or four.

Three gives r equals six. Four gives r equals four.

Thirds, thirds, thirds. A half and two quarters. A half, a third and a sixth.

Times twelve, that's four, four, four; six, three, three; and six, four, two.

Shrink them: one, one, one; two, one, one; three, two, one. Same three shapes!

Reach for this way when a number divides a sum: add it back and use the total.

## Common traps

Choice A, twenty-two, is ten plus seven plus five: each shape and size counted once.

That forgets the orders. The question asks for ordered triples.

Choice B, fifty-one, is what you'd get if you dropped the all-equal triples.

But two, two, two works: two divides four. Those ten triples count.

Choices D and E, sixty-two and sixty-six, are too many.

Our three shapes are the only ones, so nothing else can sneak in.

## Your turn: a variant

Your turn! Same rule, but now the sum is at most forty.

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

All-equal: three k at most forty means k up to thirteen. Thirteen triples.

One, one, two: four times k can be at most forty. That's ten sizes, times three orders. Thirty.

One, two, three: six k at most forty gives six sizes, times six orders. Thirty-six.

Thirteen plus thirty plus thirty-six is seventy-nine!

## Recap

Move each divisibility onto the total, and find the few shapes that work.

Then, for each shape, count the sizes times the orders.

Keep exploring, and I'll see you next time!
