# 4 Dice: Highest 5, Lowest 2. Odds? | AMC 10 Probability

## The question

Four dice lock a treasure chest.

The highest must be exactly five, the lowest exactly two.

A fair die is rolled four times.

What is the probability that the largest number rolled is exactly five, and the smallest is exactly two?

Hi, I'm Vantee.

Choice A, forty-seven over six hundred forty-eight. Choice B, fifty-five over six hundred forty-eight.

Choice C, one hundred seventy-five over one thousand two hundred ninety-six.

Choice D, four over twenty-seven. Choice E, sixteen over eighty-one.

The rolls two, five, three, five work. The largest is five and the smallest is two.

But three, five, four, five doesn't work. Its smallest number is three.

Each roll has six choices. Six to the fourth is one thousand two hundred ninety-six equally likely outcomes.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Remove the Misses

Let's turn largest and smallest into rules we can count.

Rule one: every roll is two, three, four, or five. No ones and no sixes.

Rule two: a five must show up, and a two must show up.

Start with rule one. Four choices for each roll: four to the fourth is two hundred fifty-six outcomes.

Some of those outcomes break rule two. Let's take them out.

With no five, each roll is two, three, or four. Three to the fourth is eighty-one outcomes.

With no two, each roll is three, four, or five. That's eighty-one outcomes again.

But look at three, four, four, three. It has no five AND no two, so it's in both groups.

If each roll is three or four, there are two to the fourth, sixteen outcomes like that.

We removed those sixteen twice, so we add them back once.

Two hundred fifty-six minus eighty-one, minus eighty-one, plus sixteen is one hundred ten.

The probability is one hundred ten over one thousand two hundred ninety-six. Divide the top and bottom by two.

The answer is fifty-five over six hundred forty-eight, choice B!

## Solution 2: Sort by the Middle

Here's another way, with no subtracting of overlapping groups.

Call three and four the middle numbers. How many of the four rolls are middle numbers?

It's zero, one, or two. We need two open rolls, one for a two and one for a five.

Case one: zero middle numbers. Every roll is a two or a five: two to the fourth, sixteen outcomes.

But all twos and all fives don't work. Sixteen minus two leaves fourteen.

Case two: one middle number. It has four places to sit, and it can be a three or a four.

The other three rolls use twos and fives, but not all the same. That's eight minus two, six ways.

Four times two times six is forty-eight.

Case three: two middle numbers. There are six ways to pick their two places.

Each one is a three or a four, so two times two, four ways to fill them.

The last two rolls are a two and a five, in either order: two ways.

Six times four times two is forty-eight again.

Fourteen plus forty-eight plus forty-eight is one hundred ten. Both ways agree!

When would you pick this one? When there are only a few rolls, so the cases stay short.

## Common traps

Choice E, sixteen over eighty-one, is two hundred fifty-six over one thousand two hundred ninety-six.

That only keeps the rolls from two to five. It forgets that a two and a five must really appear.

Choice C, one hundred seventy-five over one thousand two hundred ninety-six, removes only the outcomes with no five.

Choice A, forty-seven over six hundred forty-eight, is what you'd get if you forgot to add back the sixteen.

Choice D, four over twenty-seven, is what you'd get if you placed one two, then one five, then filled the rest.

Four places, times three places, times four, times four is one hundred ninety-two. That's too many!

The outcome two, five, five, three gets counted twice, because either five could be the placed one.

## Your turn: a variant

Your turn! Now roll a fair die THREE times.

What is the probability that the largest number is exactly six, and the smallest is exactly two?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

There are six cubed, two hundred sixteen outcomes. From two to six, each roll has five choices.

Five cubed is one hundred twenty-five.

No six leaves four choices: four cubed is sixty-four. No two is sixty-four as well.

Neither one leaves three, four, and five: three cubed is twenty-seven.

One hundred twenty-five minus sixty-four, minus sixty-four, plus twenty-seven is twenty-four.

Twenty-four over two hundred sixteen is one over nine!

## Recap

To hit an exact largest and smallest, first count everything inside the range.

Then remove outcomes that miss each end, and add back the ones you removed twice.

See you at the next one!
