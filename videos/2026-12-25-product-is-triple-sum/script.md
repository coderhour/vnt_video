# Product = 3 × Sum: How Many Trios? | AMC 10 Number Theory

## The question

The tempting answer is seven. It's wrong, and the trap hides in these little signs.

Here's the AMC 10-style question. Take positive integers x, y and z, with x at most y, and y at most z.

How many ordered triples make x times y times z equal to three times the sum, x plus y plus z?

Choice A: four. Choice B: five. Choice C: six. Choice D: seven. Choice E: eight.

Hi, I'm Vantee.

So we need three counting numbers. Their product must be three times their sum.

Let's test one, five and nine. The product is forty-five. The sum is fifteen, and three times fifteen is forty-five!

The little signs say: write the smallest number first. Ties are allowed.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a short list

Welcome back! We can't test every number there is. So let's find a limit.

z is the largest. So x plus y plus z is at most z plus z plus z.

Three times the sum is at most nine times z. Divide by z, and x times y is at most nine!

Could x be four? Then y is at least four too, and that makes sixteen. Too big!

So x is one, two or three. That's a short list. Let's check it!

Start with x equals one. Now y times z equals three plus three y plus three z.

Take away three z from both sides. Now y minus three, times z, equals three plus three y.

The right side is positive, so y must be bigger than three.

Now divide. So z is three plus three y, over y minus three. Pick y, and we get z!

x times y is at most nine, so y goes from four to nine. When y is four, z is fifteen!

When y is five, z is eighteen over two: nine. When y is six, z is twenty-one over three: seven.

When y is seven, z is six. But z can't be smaller than y! That's just one, six, seven, swapped.

Eight gives no whole number, and nine gives five: out of order. So x equals one gives three triples.

Next, x equals two. Now y can be two, three or four.

The same steps give a new rule: z is six plus three y, over two y minus three.

When y is two, z is twelve over one: twelve. When y is three, z is fifteen over three: five.

When y is four, z is eighteen over five, which isn't whole. So x equals two gives two triples.

Last, x equals three, so y must be three. Nine z equals eighteen plus three z, so z is three.

Three, three, three! Its product is twenty-seven, and so is three times nine. One triple!

Three plus two plus one is six. The answer is choice C: six!

## Solution 2: factor it

We still know x is one, two or three. But now, let's turn each case into factor pairs.

With x equal to one, move three y and three z to the left. Only three stays on the right.

Now add nine to both sides. The left side becomes y minus three, times z minus three!

The right side is twelve: one times twelve, two times six, or three times four.

Could both factors be negative? They're never below minus two, so they'd make at most four. No!

Add three back to each: four and fifteen, five and nine, six and seven. The same three triples!

For x equals two, double both sides, then add nine. Two y minus three, times two z minus three, is twenty-one.

Here y is at least two, so both factors are positive: one and twenty-one, or three and seven.

Add three, divide by two. Those give two and twelve, or three and five. Two triples again!

For x equals three, divide by three, move y and z left, then add one. We get y minus one, times z minus one, equals four.

Two times two gives three and three. One times four gives y equals two, but that's smaller than x.

So that's six again! Pick factoring when the list of y values would get long.

## Common traps

Choice D, seven, keeps that last pair: three, two, five. But that's two, three, five in a new order!

Choice E, eight, is what you'd get if you kept three, five, two as well. The signs forbid both.

Choice A, four, is what you'd get if you threw out the ties. But ties are allowed!

Choice B, five, comes from stopping too soon and missing three, three, three.

## Your turn: a variant

Your turn! This time, x times y times z equals TWO times the sum.

Still smallest first, and ties are allowed. How many triples of positive integers now?

Pause here, and start by finding the limit!

*(Pause and try it: 5 s countdown)*

Two times the sum is at most six times z. So x times y is at most six, and x is one or two.

With x equal to one, z is two plus two y, over y minus two. y goes from three to six.

Three gives eight, and four gives five. Both work!

Five gives four: out of order. And six gives fourteen over four: not whole.

With x equal to two, y is two or three, and z is four plus two y, over two y minus two.

Two gives four, and that works. Three gives ten over four: not whole.

Two solutions plus one solution. The answer is three!

## Recap

Use the LARGEST number to put a limit on the small ones.

Then check each small case, in order, so nothing gets counted twice.

You have got this!
