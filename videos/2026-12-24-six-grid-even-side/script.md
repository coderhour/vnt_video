# At Least One Even Side in a 6 by 6 Grid | AMC 8-Style Level 5

## The question

Six rows, six columns. Which rectangles have a side of even length?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: a six by six grid of unit squares.

How many rectangles have at least one side of even length? Squares count too.

Is it one hundred forty-four, two hundred twenty-five, two hundred eighty-eight, two hundred ninety-seven, or four hundred forty-one?

Here, a rectangle has its sides on the grid lines, from one little square up to the whole grid.

Each small square is one by one, so every side is a whole number, from one to six.

We want the width even, or the height even, or both.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split by the width

Welcome back! First, where can a rectangle's width go?

A rectangle's left and right sides sit on two of the seven upright grid lines.

A width of six fits one way. A width of five, two ways. A width of four, three ways.

A width of three, four ways. A width of two, five ways. A width of one, six ways.

One plus two plus three plus four plus five plus six: twenty-one widths. Heights work the same way: twenty-one.

Case one: even widths. Five spots for width two, three for width four, one for width six: nine in all.

Any of the twenty-one heights works with them. Nine times twenty-one: one hundred eighty-nine rectangles.

Case two: the width is odd. Then the height has to be even.

Odd widths: six spots for width one, four for width three, two for width five. That's twelve.

There are nine even heights, just like the even widths. Twelve times nine: one hundred eight.

Every rectangle we want lands in exactly one case. So we add one hundred eighty-nine and one hundred eight.

Two hundred ninety-seven rectangles! Choice D is our answer.

## Solution 2: take away the odd ones

Here's another way: count the rectangles we DON'T want, and take them away.

All of them first: twenty-one widths times twenty-one heights is four hundred forty-one.

No even side means both sides are odd. Here's a trick for spotting odd sides.

Number the upright lines zero to six. Color the even ones blue and the odd ones orange.

A width is the gap between two line numbers, like three minus zero.

That gap is odd exactly when one line is blue and the other is orange.

Four blue lines times three orange lines: twelve odd widths, just like before.

Twelve odd widths times twelve odd heights: one hundred forty-four rectangles with both sides odd.

Four hundred forty-one minus one hundred forty-four is two hundred ninety-seven, same as before!

When would you pick this one? When a question says at least one, try counting the ones with none.

## Common traps

One hundred forty-four counts the rectangles with both sides odd. Those are the ones we DON'T want.

Four hundred forty-one counts every rectangle. The ones with both sides odd still have to go.

Two hundred twenty-five is what you'd get if you counted every rectangle, but with six lines each way.

Six lines give fifteen widths, and fifteen times fifteen is two hundred twenty-five.

But six squares in a row have seven lines, because both ends count.

Two hundred eighty-eight would leave one hundred fifty-three rectangles with both sides odd.

But there are exactly one hundred forty-four: twelve times twelve. So it doesn't fit.

## Your turn: three rows, seven columns

Your turn! This grid has three rows and seven columns.

How many rectangles have at least one side of even length?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Three rows, seven columns: the answer

Eight upright lines, numbered zero to seven. Four blue times four orange: sixteen odd widths.

Four level lines, zero to three. Two blue times two orange: four odd heights.

Sixteen times four is sixty-four rectangles with both sides odd.

Now all of them. Widths: one through seven add up to twenty-eight. Heights: one plus two plus three is six.

Twenty-eight times six is one hundred sixty-eight. Take away sixty-four, and we get…

One hundred four rectangles!

## Recap

The big idea: for at least one, count the ones with none, and take them away from the total.

On numbered lines, an odd length joins an even line to an odd line.

Draw a grid on paper, color its lines, and test the trick yourself. Keep counting!
