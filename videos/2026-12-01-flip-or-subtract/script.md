# Flip or Subtract: Which Numbers Take 12 Steps? | AMC 10-Style Level 5

## The question

Take away one, or flip the fraction, until you hit zero.

Which numbers take exactly twelve moves?

Here's the question. Start with a positive rational number, a positive fraction.

If it's at least one, subtract one. If it's between zero and one, flip it upside down.

Stop at zero. Three over two goes to one over two, then two, then one, then zero.

That's four steps. How many positive rational numbers reach zero in exactly twelve steps?

Choice A: fifty-five. B: eighty-nine. C: one hundred forty-four.

Choice D: two hundred thirty-three. E: three hundred seventy-seven.

Hi, I'm Vantee.

Each move is forced by the rule, so every number has exactly one path to zero.

We count the starting numbers whose path is exactly twelve moves long.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: run it backward

Welcome back! Going forward is hard to count. So let's work backwards from zero.

What comes right before zero? Only one, because one minus one is zero.

Now take any number y on the way. There are two moves we might undo.

Undo a subtract: the number before was y plus one. That always works.

Undo a flip: the number before was one over y. That needs y bigger than one.

Why? We only flip numbers below one, and their flips land above one.

Let's build the tree, one row per step. Row one: just the number one.

Row two: before one comes two. One is not bigger than one, so there is no flip before it.

Row three: before two comes three, or one over two.

Row four: four, one over three, and three over two. There's our example!

Row five has five numbers. The counts go one, one, two, three, five.

That looks like the Fibonacci pattern! But a pattern needs a reason.

Call a number big if it's more than one. From row two on, every plus-one number is big.

The flip numbers are below one, so they're never big.

So each row's big numbers match the row above it, one for one.

Count a row: each number above gives a plus-one number below, and each big one adds a flip number.

The big numbers above equal the row two up. So each count is the sum of the two before it!

Each path leads to just one end, so no number shows up twice in the tree.

Let's keep adding. One, one, two, three, five, eight, thirteen, twenty-one.

Thirty-four, fifty-five, eighty-nine. And row twelve: one hundred forty-four!

The answer is one hundred forty-four, choice C!

## Solution 2: spell the path

Here's a second way. Spell each path as a word: S for subtract, F for flip.

Three over two spells S, F, S, S: subtract, flip, subtract, subtract.

A flip always lands above one, so the next move must be a subtract. No two flips in a row!

The last move takes one to zero. A flip never lands on one, so the move before must be a subtract as well.

So every word ends in two subtracts. The first ten letters just need no two flips together.

And every such word works: undo it from zero, and you get one real starting number.

To count the words, look at the end. A word ends in S, or in S then F.

So the count for each length is the sum of the two lengths before it.

One letter: two words. Two letters: three words. Then keep adding.

Two, three, five, eight, thirteen, twenty-one, thirty-four, fifty-five, eighty-nine, one hundred forty-four.

Ten free letters give one hundred forty-four words. Same answer, choice C!

When would you pick this one? When every move is forced, spell the path and count the words.

## Common traps

Choice A, fifty-five, is row ten of the tree: the count for ten steps, not twelve.

Choice B, eighty-nine, is what you'd get counting twelve numbers in the chain. That's only eleven moves.

Choice D, two hundred thirty-three, is what you'd get locking only the last subtract, not the one before it.

Choice E, three hundred seventy-seven, counts every twelve-letter word with no two flips. It skips the ending rule.

## Your turn: a variant

Your turn! Same game, same rules.

How many positive rational numbers LESS than one reach zero in exactly nine steps?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Welcome back! A number below one must start with a flip, and then a subtract.

The word still ends in two subtracts. That leaves five free letters in the middle.

Five letters, no two flips together: two, three, five, eight, thirteen words. The answer is thirteen!

Check with the tree: row nine has thirty-four numbers. Twenty-one are big, and thirteen are small.

## Recap

When every move is forced, run the process backwards and count the branches.

Here each row is the sum of the two rows before it, all the way to one hundred forty-four.

Happy solving!
