# Ruby's Square Maker: When Is m = k? | AMC 8-Style Level 5

## The question

Ruby turns each number into a perfect square. Sometimes the multiplier is the number itself!

Hi, I'm Vantee.

Here's today's AMC 8-style puzzle. Pick any positive whole number, and call it k.

Let the multiplier m be the smallest positive whole number that makes k times m a perfect square.

For how many values of k from one to one hundred is the multiplier m equal to k?

Thirty-nine, fifty-eight, sixty-one, sixty-three, or sixty-six?

Let's test one. Take twelve. Twelve times three is thirty-six, a perfect square, so the multiplier is three.

Now take six. Six times six is thirty-six, and nothing smaller works. The multiplier is six itself, so six counts!

Even one counts: one times one is one, a perfect square. We're hunting for every number like six.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: cross out the square factors

Welcome back! Why did twelve need only three? Twelve is four times three, and four is already a square.

The square part is done for us. We only fix the leftover three: give it a partner three. Three times three is nine.

Four times nine is thirty-six. Now look at six: it's two times three, and no square hides inside.

A square needs every prime in pairs. So the multiplier needs its own two AND its own three. That's six.

So the multiplier equals the number exactly when no square bigger than one divides it.

Which squares do we check? Four, nine, twenty-five and forty-nine. Eleven squared is one hundred twenty-one, too big.

Squares like sixteen or eighty-one need no check of their own. Sixteen hides a four, and eighty-one hides a nine.

Let's lay out one to one hundred on a grid, and cross out every multiple of four.

One hundred divided by four is twenty-five, so that's twenty-five numbers gone.

Next, multiples of nine. There are eleven, but thirty-six and seventy-two are already crossed out.

So the nines cross out just nine new numbers.

Multiples of twenty-five: twenty-five, fifty, seventy-five and one hundred. One hundred is already gone, so three new ones.

Multiples of forty-nine: forty-nine and ninety-eight. Both are new, so two more.

Crossed out: twenty-five plus nine plus three plus two makes thirty-nine.

One hundred minus thirty-nine. The numbers left standing come to…

Sixty-one!

## Solution 2: subtract, then add back

Here's a way without the grid. Start with all one hundred, and subtract each square's multiples.

Twenty-five for four, eleven for nine, four for twenty-five, and two for forty-nine.

But some numbers got subtracted twice. Thirty-six and seventy-two are multiples of both four and nine.

And one hundred is a multiple of both four and twenty-five. Add those three back.

Every other pair, like nine times twenty-five, lands past one hundred. So those are all the overlaps.

One hundred, minus twenty-five, eleven, four and two, plus two plus one, gives…

Sixty-one again!

When would you pick this one? When the list is too long to cross out by hand.

## Common traps

Choice A, thirty-nine, counts the numbers we crossed out: the ones WITH a square factor. Flip it!

Choice B, fifty-eight, comes from subtracting all the multiples but never adding the overlaps back.

Then thirty-six, seventy-two and one hundred get taken away twice.

Choice D, sixty-three, is what you'd get if you forgot forty-nine. Forty-nine and ninety-eight would slip through.

Choice E, sixty-six, is what you'd get if you only checked four and nine: one hundred minus twenty-five, minus eleven, plus two.

Then twenty-five, fifty and seventy-five, plus forty-nine and ninety-eight, would all sneak through.

## Your turn: one to fifty

Your turn! Same rule for the multiplier. Now count the values of k from one to fifty.

For how many of them is the multiplier m equal to k?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## One to fifty: the answer

Same squares to check: four, nine, twenty-five and forty-nine. That's twelve multiples of four, and five of nine.

Two of twenty-five, and one of forty-nine. Thirty-six got subtracted twice, so add one back.

Fifty, minus twelve, five, two and one, plus one, gives…

Thirty-one!

## Recap

The big idea: the multiplier equals the number exactly when no square bigger than one divides it.

To count those, subtract each square's multiples, then add back the overlaps.

Try it on your house number: peel off the square part, and see what's left. Enjoy!
