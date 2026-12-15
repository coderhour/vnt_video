# 3×3 Grid, Every Line a Multiple of 3 | AMC 10-Style Level 5

## The question

How fast can you count Matteo's grids with every line a multiple of three?

Hi, I'm Vantee.

Here's an AMC 10-style puzzle. Each cell of a three by three grid gets one, two, three, or four.

Every row, every column, and both main diagonals must add up to a multiple of three.

How many grids work? Five hundred twelve, five hundred sixty-two, seven hundred four, seven hundred six, or seven hundred twenty?

That's eight lines to check: three rows, three columns, two diagonals. And numbers may repeat.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: fill and force

Welcome back! Only the remainder after dividing by three matters. So let's sort the numbers.

Three leaves remainder zero, and two leaves remainder two. One and four both leave remainder one.

That's the twist: remainder one comes in two numbers. So first, let's count grids of remainders.

Pick remainders for three cells: top left, top middle, and middle left.

Three choices each: three times three times three is twenty-seven starts.

Say we pick zero, one, and two. The top row needs a two, and the left column needs a one.

Now the rising diagonal reads two, center, one. That forces a zero in the center.

The middle column, middle row and other diagonal then force two, one, and zero.

And the bottom row and right column add to three on their own! Solution 2 shows why.

Every start works out this way, so there are exactly twenty-seven remainder grids.

Three of the twenty-seven use one remainder everywhere: all zeros, all ones, or all twos.

Each of the other twenty-four has three zeros, three ones, and three twos.

Back to real numbers: a remainder one cell can be one or four. Zeros and twos have one way each.

So all ones gives two to the ninth, five hundred twelve grids. All zeros and all twos give one each.

The other twenty-four give two cubed, eight each. Twenty-four times eight is one hundred ninety-two.

Five hundred twelve, plus one, plus one, plus one hundred ninety-two makes

Seven hundred six!

## Solution 2: steps across and down

Why do all twenty-seven starts work? Let's build the remainder grids from steps.

Pick a start for the top left corner, a right step, and a down step. Three choices each, twenty-seven grids.

Each move right adds the right step, each move down the down step. Remainders wrap past two.

Along any line, the cells go start, start plus a step, start plus two steps.

That adds to three starts plus three steps: a multiple of three, every time!

And a step that isn't zero runs through zero, one and two, so the grid holds three of each.

When would you pick this one? When you want to be sure no grid is missing, and none is extra.

## Common traps

Five hundred twelve counts only the grids of ones and fours. It misses every grid with twos and threes.

Seven hundred four skips the two grids of all twos and all threes: five hundred twelve plus one hundred ninety-two.

Five hundred sixty-two is what you'd get if you thought the second diagonal cut the count by three.

That leaves nine remainder grids: five hundred twelve, plus two, plus six times eight. But that rule comes free.

Seven hundred twenty is what you'd get if all twenty-six other grids got eight versions each.

Five hundred twelve plus twenty-six times eight. But all twos and all threes have just one version each.

## Your turn: one to five

Your turn! Same eight lines, but now each cell gets one, two, three, four, or five. How many grids work now?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## One to five: the answer

The same twenty-seven remainder grids work. But now two and five both leave remainder two.

All ones and all twos give five hundred twelve grids each. All zeros gives just one.

Each mixed grid has three ones and three twos: eight times eight, sixty-four ways.

Twenty-four times sixty-four is one thousand five hundred thirty-six.

Five hundred twelve, twice, plus one, plus one thousand five hundred thirty-six makes

Two thousand five hundred sixty-one!

## Recap

The big idea: count the remainder patterns first. Here, three cells decide everything.

Then weigh each pattern by how many real numbers fit each cell.

Draw a tic tac toe board tonight and fill it with remainders. Happy grid hunting!
