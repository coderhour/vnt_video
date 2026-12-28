# Six Zeros, Six Ones: No Three Alike in a Row | AMC 10-Style Level 4

## The question

Six zeros, six ones, and never three alike in a row. Guess how many strings!

Hi, I'm Vantee.

A string of twelve digits has six zeros and six ones, and no three digits in a row are equal.

How many such strings are there?

One hundred four, one hundred twenty-six, one hundred forty-five, two hundred eight, or nine hundred twenty-four?

Two equal digits side by side are fine. Three side by side are not.

A string is just digits in a line, so it can start with a zero or with a one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: cut into blocks

Welcome back! Look at any good string. It splits into blocks of equal digits.

Each block holds one digit or two, never three. And the blocks take turns: zeros, ones, zeros, ones.

So first, how can six zeros be cut into blocks of one or two?

Three blocks: two, two, two. That's one way. Fewer than three blocks can't hold all six.

Four blocks: two doubles and two singles. Here are all the orders. Six ways.

Five blocks: one double and four singles. The double can sit in any of five spots, so five ways.

Six blocks: all singles, one way. And the six ones can be cut the very same ways.

The blocks take turns, so the two block counts are equal, or they differ by just one.

Equal counts first. Three blocks of each digit: one way times one way, one.

Four blocks each: six times six, thirty-six. Five each: five times five, twenty-five. Six each: one.

One plus thirty-six plus twenty-five plus one is sixty-three.

Either digit can go first, so double it. That's one hundred twenty-six.

Now counts that differ by one. The digit with more blocks must start and end the string.

Say the ones have more. Three blocks of zeros, four blocks of ones: one times six, six.

Four blocks of zeros, five blocks of ones: six times five, thirty.

Five blocks of zeros, six blocks of ones: five times one, five. Add them up: forty-one.

Or the zeros have more. Swap the digits, and that's another forty-one. Eighty-two in all.

One hundred twenty-six plus eighty-two. So the number of strings is…

Two hundred eight!

## Solution 2: zeros first, ones in the gaps

Here's another way. Lay down the blocks of zeros, with gaps between them and at both ends.

Each gap between blocks needs exactly one block of ones. Each end gap takes one or stays empty.

Say the zeros are in four blocks. Three blocks of ones fill just the inside gaps: one way.

Four blocks of ones add one end: six cuts times two ends, twelve. Five blocks fill every gap: five.

One plus twelve plus five is eighteen. There are six ways to cut the zeros, so six times eighteen, one hundred eight.

Zeros in five blocks: ones in four, six ways. In five, five cuts times two ends, ten. In six, one way.

Six plus ten plus one is seventeen. There are five ways to cut the zeros, so five times seventeen, eighty-five.

Zeros in three blocks: ones in three, either end, two ways. Or in four blocks, six ways. That's eight.

Zeros in six blocks: ones in five, five ways. Or in six, either end, two ways. That's seven.

One hundred eight plus eighty-five plus eight plus seven. Two hundred eight again!

When would you pick this one? When it's easier to fix one digit and slot the other around it.

## Common traps

Nine hundred twenty-four counts every way to pick six of the twelve spots for zeros. That ignores the rule completely.

One hundred twenty-six counts only strings with equal block counts. That misses the other eighty-two.

One hundred forty-five is what you'd get if you forgot to double the sixty-three. Sixty-three plus eighty-two.

One hundred four is what you'd get if you counted only the strings that start with zero.

Just as many start with a one, so that's only half of them.

## Your turn: five zeros, five ones

Your turn! Now the string has ten digits: five zeros and five ones.

Same rule: no three equal digits in a row. How many strings are there?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Five zeros, five ones: the answer

Five zeros need at least three blocks: one, two, two in any order, three ways.

Four blocks: one double in any of four spots, four ways. Five blocks: all singles, one way.

Equal counts: three times three, nine. Four times four, sixteen. And one more for five blocks each.

That's twenty-six. Either digit can go first, so double it: fifty-two.

Off by one: three times four, twelve, and four times one, four. Sixteen, doubled, is thirty-two.

Fifty-two plus thirty-two. That's…

Eighty-four strings!

## Recap

The big idea: cut each digit into blocks that are allowed, then let the blocks take turns.

Equal block counts? Either can start. Off by one? The digit with more blocks goes on both ends.

Write a few good strings yourself and mark the blocks. Happy solving!
