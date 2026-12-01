# Heron's Guesses Racing to One | AMC 10-Style Level 5

## The question

Heron's two-thousand-year-old trick averages guesses. How fast does it reach one?

Hi, I'm Vantee.

A sequence starts at two. Each next term is the term squared plus one, all divided by two times the term.

What's the smallest n where the nth term is less than one plus ten to the minus ten?

Choice A: five. B: six. C: seven. D: twenty-two. E: thirty-five.

Call the term a. Then a squared plus one, all divided by two a, is the average of a and one over a.

Start at two. The average of two and one half is five over four. Closer to one!

We need the gap above one to drop below one ten-billionth.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: spot the pattern

Welcome back! Let's make a list of the first few terms.

The first term is two. Then five over four. Then forty-one over forty.

The fourth term is three thousand two hundred eighty-one over three thousand two hundred eighty.

These look random. So let's double the top and bottom of each fraction.

Five over four becomes ten over eight. Forty-one over forty becomes eighty-two over eighty.

And the fourth becomes six thousand five hundred sixty-two over six thousand five hundred sixty.

And two is three plus one, over three minus one.

Look at the middle numbers: three, nine, eighty-one, six thousand five hundred sixty-one.

Each one is the one before, squared! Let's name it: k, the big number.

So every term is k plus one, over k minus one. Why does squaring happen?

Put k plus one over k minus one into the rule. Out comes k squared plus one, over k squared minus one.

So each step squares the big number. And the gap above one is two over k minus one.

The fraction two over k minus one must be under one ten-billionth. So k minus one must be more than twenty billion.

Term five has k equal to three to the sixteenth. That's about forty-three million. Too small!

Square it once more: three to the thirty-second, more than a thousand trillion. Way past twenty billion!

Count them: three, nine, eighty-one, six thousand five hundred sixty-one, three to the sixteenth, three to the thirty-second.

That's the sixth term. So the answer is…

Six!

## Solution 2: watch the gap

Here's another way. Let's track only the gap: how far each term sits above one.

Take the rule and subtract one. The top becomes a squared, minus two a, plus one.

That top is a minus one, squared! So the new gap is the old gap squared, over two a.

Since a is more than one, the new gap is less than the old gap squared, then halved.

The gaps so far: one, then one over four, one over forty, one over three thousand two hundred eighty.

Next gap: one over three thousand two hundred eighty, squared, over two times the fourth term.

That's one over about twenty-one million. Still bigger than one ten-billionth. Term five fails.

That gap is less than one over twenty million. Square it and halve it.

Now the gap is less than one over eight hundred trillion. Far below one ten-billionth!

So term six is the first one close enough. Six again!

When would you pick this one? When you only care how close you are, not the exact fractions.

## Common traps

Five is an off-by-one slip: starting the big number at nine instead of three.

Seven is what you'd get if you squared each gap but forgot the over two a part.

From one over four, you'd get one over sixteen, then one over two hundred fifty-six, then one over sixty-five thousand five hundred thirty-six.

Term six would be one over about four billion. Not small enough, so you'd say seven.

Twenty-two is what you'd get if the big number were tripled each step, instead of squared.

Thirty-five is what you would get if the gap were only halved each step. That's far too slow.

## Your turn: start at three

Your turn! Same rule, but now the sequence starts at three.

What's the smallest n where the nth term is less than one plus one over one thousand?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Start at three: the answer

Three equals the top two plus one, over the bottom two minus one. So the big number starts at two.

Square it each step: two, four, sixteen, two hundred fifty-six, sixty-five thousand five hundred thirty-six.

The gap is two over k minus one, so k minus one must be more than two thousand.

Two hundred fifty-five is too small. Sixty-five thousand five hundred thirty-five works.

That's the fifth big number. So n is…

Five!

## Recap

The big idea: write each term as k plus one, over k minus one.

Each step squares k, so the gap above one shrinks incredibly fast.

Count the squarings carefully, and watch for off by one slips. Happy solving!
