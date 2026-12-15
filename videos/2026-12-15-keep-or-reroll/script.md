# Keep a 3 or Roll Again? A Dice Duel | AMC 10 Probability

## The question

Alice rolled a three. Keep it, or roll again? Make your guess!

Here's the AMC 10-style question. Alice rolls a fair six-sided die.

She may keep her number, or roll once more. Then she must keep the new number.

Then Bob, who sees Alice's final number, does the same with his own die.

Bob wins if his final number is bigger than Alice's. Otherwise, Alice wins.

Both play to win as often as they can. What is the probability that Alice wins?

Hi, I'm Vantee.

So each player gets at most one second chance. And a tie goes to Alice.

Our job: Alice's chance of winning, when both of them play their best.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Work backward from Bob

Welcome back! Bob moves last, so let's start with him. That's called working backward.

Say Alice ends on a four. If Bob's first roll beats four, he keeps it. He's already won.

If not, keeping it is a sure loss. So he rolls again. A new roll can only help.

So Alice wins only when BOTH of Bob's rolls are four or less.

Bob's two rolls make thirty-six pairs: six for the first, times six for the second.

Both four or less: four choices times four choices. Sixteen of the thirty-six squares!

It works for every number. Alice's chance is her number squared, over thirty-six.

Now Alice. If she rolls again, her new number is one to six, each equally likely.

So her chance is the six squares added up, over six times thirty-six.

One plus four plus nine plus sixteen plus twenty-five plus thirty-six is ninety-one.

So rolling again is worth ninety-one over two hundred sixteen. A bit under one half.

Back to our guess. Keeping a three is worth nine over thirty-six.

That's fifty-four over two hundred sixteen. Rolling again is better. So she rolls again!

Keeping a four is sixteen over thirty-six, or ninety-six over two hundred sixteen.

Ninety-six beats ninety-one, just barely! So she keeps a four, and a five or a six too.

Half the time she rolls one, two or three, and rerolls. That's worth ninety-one over two hundred sixteen.

Half of ninety-one over two hundred sixteen is ninety-one over four hundred thirty-two.

A four, five or six each comes up one time in six. Their keep values add to seventy-seven over thirty-six.

Times one over six, that's seventy-seven over two hundred sixteen, or one hundred fifty-four over four hundred thirty-two.

Add the two parts. The answer is

Two hundred forty-five over four hundred thirty-two! Choice E.

That's about fifty-seven percent. Did you guess right about the three?

## Solution 2: One scoreboard

Here's a faster way to organize it: one scoreboard, everything out of two hundred sixteen.

Over thirty-six turns into over two hundred sixteen when we multiply top and bottom by six.

So keeping is worth six times the square: six, twenty-four, fifty-four, ninety-six, one hundred fifty, two hundred sixteen.

Rolling again is worth ninety-one, whatever the first roll was.

For each first roll, Alice takes the bigger score. They add up to seven hundred thirty-five.

That's out of six times two hundred sixteen, one thousand two hundred ninety-six.

Divide top and bottom by three: two hundred forty-five over four hundred thirty-two. It matches!

When would you pick this way? When every choice has a score, and you just take the bigger one.

## Common traps

Choice A, ninety-one over two hundred sixteen, is what you'd get if Alice always kept her first roll.

Choice B, one hundred eighty-seven over four hundred thirty-two, is Bob's chance of winning, not Alice's.

It's four hundred thirty-two minus two hundred forty-five. Always check who you're rooting for!

Choice C, three hundred forty-nine over six hundred forty-eight, is what you'd get if she also kept a three.

Then a three scores fifty-four instead of ninety-one. The total drops to six hundred ninety-eight.

Choice D, three hundred sixty-five over six hundred forty-eight, is what you'd get if she rerolled a four.

Then a four scores ninety-one instead of ninety-six. The total drops to seven hundred thirty.

Those two are close, because the best rule wins only by a little. So compare exactly!

## Your turn: a four-sided die

Your turn! Same game, but both players use a four-sided die, numbered one to four.

What is the probability that Alice wins?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Four-sided die: the answer

Welcome back! Bob's rule is the same. So Alice wins with her number squared, over sixteen.

Rolling again: one plus four plus nine plus sixteen is thirty. Thirty over sixty-four is fifteen over thirty-two.

Out of thirty-two, keeping is worth twice the square: two, eight, eighteen and thirty-two.

Fifteen beats two and eight. So she rerolls on a one or two, and keeps on a three or four.

Her scores: fifteen, fifteen, eighteen and thirty-two. That adds to eighty, out of one hundred twenty-eight.

Eighty over one hundred twenty-eight is five over eight!

## Recap

Here's the big idea. In a two-step game, solve the last player's move first.

Then compare keeping with the average of rolling again, and take the better one.

Keep exploring, and I'll see you next time!
