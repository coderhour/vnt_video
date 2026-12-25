# 3 Chessboard Squares, All One Color | AMC 10 Counting

## The question

Three chessboard squares, all one color. Is that half of all the choices?

Nope. That's the trap!

Three squares of an eight by eight chessboard are chosen so that no two are in the same row or the same column.

All three are the same color. How many such choices are there?

There are five choices, from one thousand two hundred forty-eight up to eighteen thousand eight hundred sixteen.

Hi, I'm Vantee.

So we need three different rows and three different columns.

The squares are all light, or all dark. No mixing!

And order doesn't matter. We're counting groups of three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One pick at a time

Let's number the rows and columns, starting at a light corner.

Each step right or down flips the color. So on a light square, both numbers are odd, or both are even.

Call the odd-odd squares Team Odd. Four odd rows times four odd columns makes sixteen squares.

The even-even squares are Team Even. That's sixteen more.

Here's the big idea. No number is both odd and even, so the two teams never share a row or a column!

For the first pick, take any of the sixty-four squares. Let's say it's light, from Team Odd.

Cross out its row and its column. Team Odd has three rows and three columns left, so nine squares.

Team Even loses nothing. It still has all sixteen squares.

Say the second pick is one of those nine. Now Team Odd has two rows and two columns left, so four squares.

Team Even still has sixteen. Four plus sixteen gives twenty choices for the third pick.

Nine times twenty is one hundred eighty.

Or the second pick is one of the sixteen. Then each team has lost one row and one column.

Nine plus nine leaves eighteen choices for the third pick. Sixteen times eighteen is two hundred eighty-eight.

Add the two cases. There are four hundred sixty-eight ways to finish.

What if we start on Team Even? The teams swap jobs, and the count stays the same.

What about a dark square? The dark squares make two teams too: odd row with even column, and even row with odd column.

Again, sixteen squares each, and no shared rows or columns. So every first pick has the same count.

Sixty-four times four hundred sixty-eight is twenty-nine thousand nine hundred fifty-two.

But we picked in order. The same three squares show up in three times two times one, or six, orders.

Divide by six, and we get four thousand nine hundred ninety-two. The answer is C!

## Solution 2: Shuffle the board

Here's a second way. What if we slide the odd rows to the top, and the odd columns to the left?

Squares that shared a row or a column still share it. So the count can't change.

Now look! The light squares form two solid blocks, four by four, that touch only at a corner.

Case one: all three squares are in the top block. Choose three of its four rows. That's four ways, one for each row you skip.

Three of its four columns is four ways too. Then pair the rows with the columns: three times two times one is six ways.

Four times four times six is ninety-six.

Case two: two squares in the top block, one in the bottom. Two of four rows is six ways, and two of four columns is six ways.

Pair them up in two ways. Six times six times two is seventy-two.

The last square can be any of the sixteen in the bottom block. That makes one thousand one hundred fifty-two.

Add the two cases: one thousand two hundred forty-eight.

But the bottom block could be the one with more squares. So double it: two thousand four hundred ninety-six.

The two dark blocks work the same way. Double again: four thousand nine hundred ninety-two!

Going one pick at a time is quick. Shuffling the board lets you see every case.

## Common traps

Choice E, eighteen thousand eight hundred sixteen, forgets the color rule. It counts mixed colors too.

Choice D, nine thousand four hundred eight, is half of that. It assumes half of all the picks match.

Think of three coins. Only two of the eight results are all the same. Here, it's just over one quarter.

Choice B, two thousand four hundred ninety-six, counts only one color. We need light and dark.

Choice A, one thousand two hundred forty-eight, is what you'd get if you used one color and forgot to swap the blocks.

## Your turn

Your turn! Shrink the chessboard to six by six. Again, choose three squares of the same color.

No two can be in the same row or the same column. How many choices are there?

Pause the video, and split each color into two teams.

*(Pause and try it: 5 s countdown)*

Thirty-six first picks. Each team has three rows and three columns, so nine squares.

If the second pick is on the same team, that's four ways. Then one plus nine leaves ten. Four times ten is forty.

If it's on the other team, there are nine options. Then four plus four leaves eight. Nine times eight is seventy-two.

Forty plus seventy-two is one hundred twelve. Thirty-six times one hundred twelve is four thousand thirty-two.

Divide by six orders, and the answer is six hundred seventy-two!

## Recap

On a chessboard, each color is two teams that never share a row or a column. So split by odd and even, then count.

Now go try the variant again without me!
