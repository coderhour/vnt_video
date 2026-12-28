# Roll 4 Dice: High Minus Low Equals 3? | AMC 10 Probability

## The question

Roll four dice. Subtract the lowest number from the highest.

How often is the gap exactly three?

Four fair six-sided dice are rolled.

What is the probability that the largest number minus the smallest number is exactly three?

Hi, I'm Vantee.

Choice A, forty-seven over two hundred sixteen. Choice B, fifty-five over two hundred sixteen.

Choice C, one hundred one over two hundred sixteen.

Choice D, sixteen over twenty-seven. Choice E, eighty-five over one hundred eight.

The dice two, five, three, five work, because five minus two is three.

But three, five, four, five doesn't work. Five minus three is only two.

Put the dice in a row. Each has six choices: six to the fourth is one thousand two hundred ninety-six equally likely outcomes.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Three Windows

Let's sort by the smallest number. If it's one, the largest must be four.

Two goes with five, and three goes with six. A smallest number of four would need a seven!

So there are three windows: one to four, two to five, and three to six.

Each window is four numbers in a row, so each gives the same count. Let's count two to five.

Every die must be two, three, four, or five. Four to the fourth is two hundred fifty-six outcomes.

But a five must show up, and a two must show up. Let's take out the misses.

With no five, each die is two, three, or four. Three to the fourth is eighty-one outcomes.

With no two, each die is three, four, or five. That's eighty-one outcomes again.

But look at three, four, four, three. It has no five AND no two, so it's in both groups.

If each die is three or four, there are two to the fourth, sixteen outcomes like that.

We removed those sixteen twice, so we add them back once.

Two hundred fifty-six minus eighty-one, minus eighty-one, plus sixteen is one hundred ten.

Each outcome has just one smallest number, so the three windows never overlap.

Three times one hundred ten is three hundred thirty outcomes.

The probability is three hundred thirty over one thousand two hundred ninety-six. Divide the top and bottom by six.

The answer is fifty-five over two hundred sixteen, choice B!

## Solution 2: Sort by the Middle

Here's another way to count the window two to five. Call three and four the middle numbers.

At most two dice can show middle numbers, because we need a two and a five.

Case one: zero middle numbers. Every die is a two or a five: two to the fourth, sixteen outcomes.

But all twos and all fives don't work. Sixteen minus two leaves fourteen.

Case two: one middle number. It has four places to sit, and it can be a three or a four.

The other three dice use twos and fives, but not all the same. That's eight minus two, six ways.

Four times two times six is forty-eight.

Case three: two middle numbers. There are six ways to pick their two places.

Each one is a three or a four, so two times two, four ways to fill them.

The last two dice are a two and a five, in either order: two ways.

Six times four times two is forty-eight again.

Fourteen plus forty-eight plus forty-eight is one hundred ten. Both ways agree!

When would you pick this one? When there are only a few dice, so the cases stay short.

## Common traps

Choice D, sixteen over twenty-seven, is what you'd get from three times two hundred fifty-six.

It forgets that both ends of the window must really appear.

Choice A, forty-seven over two hundred sixteen, is what you'd get if you never added back the sixteens.

Choice C, one hundred one over two hundred sixteen, is what you'd get for a gap of three OR LESS.

Choice E, eighty-five over one hundred eight, is what you'd get for a gap of three OR MORE.

## Your turn: a variant

Your turn! Now roll only THREE fair dice.

What is the probability that the largest number minus the smallest number is exactly two?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

There are six cubed, two hundred sixteen outcomes. The smallest can be one, two, three, or four.

That makes four windows. Take two to four: three cubed is twenty-seven.

No four leaves two choices: two cubed is eight. No two is eight as well.

Neither one leaves only three, three, three. That's one outcome.

Twenty-seven minus eight, minus eight, plus one is twelve. Four windows make forty-eight.

Forty-eight over two hundred sixteen is two over nine!

## Recap

For an exact gap, slide a window: each smallest number fixes the largest one.

In each window, remove outcomes that miss an end, and add back the ones you removed twice.

See you at the next one!
