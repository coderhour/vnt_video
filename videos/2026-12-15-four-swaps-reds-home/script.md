# Swap Balls 4 Times: All Red Again? | AMC 10 Probability

## The question

Cosima's four random swaps: could you find the chance her three reds all return?

Hi, I'm Vantee.

In this AMC 10-style puzzle, Box A starts with three red balls, and Box B with three blue balls.

Each step, pick one ball at random from each box, and swap the two balls.

After four steps, what's the chance that Box A holds all three reds again?

Twenty-five, twenty-nine, thirty-two, forty-one, or fifty, all over seven hundred twenty-nine?

Notice: a swap trades one ball for one ball, so each box always holds three balls.

We need all three reds back in Box A after exactly four swaps.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: follow the red count

Welcome back! Let's track just one number: how many reds are in Box A. It starts at three.

Say Box A has two reds. Then it has one blue, and Box B has one red and two blues.

To drop to one red, Box A gives a red, two out of three, and Box B a blue, two out of three: four ninths.

To climb to three reds, Box A gives its blue, and Box B gives its red. One third times one third, one ninth.

Every other swap keeps two reds: red for red, or blue for blue. One minus four ninths minus one ninth is four ninths.

Step one always leaves two reds: Box A has only reds to give, and Box B only blues.

Step four must climb from two to three: the one ninth move. So steps two and three go from two reds back to two.

Path one: up to three, then back down, for sure. One ninth times one is one ninth, or nine over eighty-one.

Path two: stay at two, twice. Four ninths times four ninths is sixteen over eighty-one.

Path three: down to one red, then back up. Box A gives a blue and Box B a red, two out of three each.

That's four ninths. Four ninths times four ninths is sixteen over eighty-one again.

Add the paths: nine plus sixteen plus sixteen is forty-one, over eighty-one.

Times the last step's one ninth, the chance is

forty-one over seven hundred twenty-nine!

## Solution 2: count the swap pairs

Now with whole numbers. Each step has three times three, nine equally likely swaps.

Four steps give nine to the fourth, six thousand five hundred sixty one swap lists.

Step one: all nine swaps work. Step four: only one works. Steps two and three: count the good pairs out of eighty-one.

Up, then down: one swap up, then all nine swaps come back down. That's nine pairs.

Stay twice: four staying swaps each time, sixteen pairs. Down, then up: four times four, sixteen more.

Nine times forty-one times one is three hundred sixty-nine good lists out of six thousand five hundred sixty one.

Divide both by nine, and it's forty-one over seven hundred twenty-nine again.

When would you pick this one? When every swap is equally likely, and counting beats fractions.

## Common traps

Twenty-five over seven hundred twenty-nine leaves out one of the two sixteen paths. Nine plus sixteen is twenty-five.

If only red for red counts as staying, you land on twenty-nine over seven hundred twenty-nine.

Staying would be two ninths, and two ninths squared is four over eighty-one.

Nine plus four plus sixteen is twenty-nine. But blue for blue keeps two reds too!

Thirty-two forgets the trip up to three and back: sixteen plus sixteen. But Box A can be all red after step two!

Fifty is what you'd get if you said staying is one minus four ninths, five ninths, forgetting the climb to three.

Then five ninths squared is twenty-five over eighty-one, and nine plus twenty-five plus sixteen is fifty.

## Your turn: two reds, two blues

Your turn! Now Box A holds two red balls, and Box B holds two blue balls.

Same random swaps, four steps. What's the chance Box A is all red again?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Two reds, two blues: the answer

Step one always leaves one red. The last step must climb from one red to two: one half times one half, one fourth.

From one red, dropping to zero is also one fourth, so staying is one half.

Up and back is one fourth. Stay twice is one half times one half, one fourth. Down and back, one fourth.

So the middle is three fourths. Times the last step's one fourth, the chance is

three over sixteen!

## Recap

The big idea: track the one number that matters, the reds in Box A, step by step.

Lock in the forced first and last steps, then add every path in between.

Try it tonight with two cups and six coins. Until next time, keep tracking!
