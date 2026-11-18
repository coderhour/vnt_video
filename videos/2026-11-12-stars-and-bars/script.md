# AMC 10 Core Formula: Stars and Bars

## The formula

Ten identical candies, three kids. How many ways can they share? Listing them takes forever.

I'm Vantee. One picture makes this a ten-second problem!

## What it says

Sharing like this shows up again and again on the AMC 10.

Say n identical things go into k different boxes. A box may stay empty.

The number of ways is n plus k minus one, choose k minus one.

Check: three candies, two kids. Zero and three, one and two, two and one, three and zero. Four ways.

The formula: three plus two minus one is four. Four choose one is four. It matches!

## Why it's true

Why is it true? Let's share six cookies among three kids: Ava, Ben and Cy.

Line up the cookies as six stars. Drop in two bars to cut the row into three parts.

Stars before the first bar go to Ava. Between the bars, Ben. After the second bar, Cy.

Two stars, a bar, three stars, a bar, one star. Ava gets two, Ben three, Cy one.

Two bars side by side? Then Ben gets zero. Empty boxes are fine!

Every row is one way to share.

And any sharing makes a row: Ava's stars, a bar, Ben's stars, a bar, then Cy's stars.

So let's count the rows. Six stars plus two bars: eight spots.

Pick the two bar spots, and stars fill the rest. The bars look alike, so it's eight choose two.

Eight times seven, over two: twenty-eight ways!

In general, k boxes need k minus one bars. So n plus k minus one spots, and we choose the bar spots.

Back to our ten candies. Ten stars and two bars: twelve spots.

Twelve choose two is twelve times eleven, over two: sixty-six ways!

So the formula isn't magic. It's just choosing where the bars go.

## Example 1: ice cream scoops

Example one. An ice cream shop has six flavors. Noah orders a cup with four scoops.

Flavors may repeat, and the order of the scoops doesn't matter.

How many different cups can he order?

Which formula? Only how many scoops of each flavor matters. So the scoops are the stars!

The six flavors are the boxes. So n is four, and k is six: that's five bars.

Four stars, five bars: nine spots. Choosing the four star spots fixes the bars too: nine choose four.

Nine times eight times seven times six, over four times three times two times one.

Three thousand twenty-four over twenty-four: one hundred twenty-six cups!

## Example 2: minimums first

Example two is AMC 10-style. How many ordered triples of integers x, y, z add up to twenty?

The catch: x is at least three, y is at least one, and z is at least zero.

Choices: one hundred twenty, one hundred fifty-three, one hundred seventy-one, two hundred ten, or two hundred thirty-one.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Think of twenty stars shared by three boxes: x, y and z. But two boxes have a minimum.

So hand out the minimums first: three stars to x, and one star to y.

Twenty minus three minus one: sixteen stars left. Now any box may get zero.

Sixteen stars and two bars: eighteen spots. Eighteen choose two.

Eighteen times seventeen, over two: one hundred fifty-three!

Forget both minimums, and you'd get twenty-two choose two: two hundred thirty-one.

Forget only the three for x: two hundred ten. Forget only the one for y: one hundred seventy-one.

Pick the bar spots from just the sixteen stars, and you'd get one hundred twenty. The bars need spots too!

Every box needs at least one? Same trick: hand out one star to each box first.

## Example 3: digit sums

Example three is a challenge. How many four-digit numbers have digits that add up to ten?

The choices: eighty-four, two hundred nineteen, two hundred twenty, two hundred eighty-two, or two hundred eighty-six.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

The formula is hiding! Each digit is a box, and the ten is the stars.

But the first digit can't be zero. So hand it one star first. Nine stars are left for four boxes.

Nine stars and three bars: twelve spots. Twelve choose three.

Twelve times eleven times ten is one thousand three hundred twenty. Over three times two times one, six: two hundred twenty.

But wait! A digit can't be ten. Only nine stars are left, so the last three digits stay at most nine.

So only the first digit can reach ten: one star, plus all nine. That's ten, zero, zero, zero.

That's not a four-digit number. Two hundred twenty minus one: two hundred nineteen!

Two hundred twenty forgets that bad row. Let the first digit be zero, and you'd get thirteen choose three: two hundred eighty-six.

Take away the four rows with a ten from that: two hundred eighty-two. That still lets the first digit be zero.

Make every digit at least one, and you'd get nine choose three: eighty-four. But zeros are fine after the first digit!

## Common traps

Now the traps. Trap one: a bar for every box. Two kids need just one bar, not two.

With two bars, three candies and two kids would give five choose two: ten. But we listed only four!

Trap two: things that are NOT identical. Share three different toys between two kids.

Each toy picks a kid: two times two times two, eight ways. Stars and bars says four. Too few!

Stars and bars only counts how MANY each box gets. So use it only when the things are alike.

## Last video's challenge

Before we wrap up: last video's challenge!

Add the three fruits: fifty-four. Take away the three pairs, twenty-one: thirty-three.

Add back the four kids in all three: thirty-seven like at least one fruit.

Forty minus thirty-seven: three like none. Stop at thirty-seven, and you answered the wrong question! The answer is A!

## Your challenge

Now here's your challenge!

Twelve identical apples are shared among four kids. Each kid gets at least two. In how many ways can they be shared? A, twenty. B, thirty-five. C, fifty-six. D, one hundred sixty-five. Or E, four hundred fifty-five.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up: n identical things into k boxes is n plus k minus one, choose k minus one.

We built ice cream cups, handed out minimums, and counted digit sums.

Line up the stars, then drop in the bars! See you next time!
