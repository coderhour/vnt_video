# 16 Dots: How Many Different Lines? | AMC 10 Counting

## The question

Sixteen pins on a board. Lay a ruler across any two, and draw a line.

How many different lines can you draw?

Sixteen points x, y are marked, with x and y each zero, one, two, or three.

How many different lines pass through at least two of the marked points?

Hi, I'm Vantee.

The pins make a square of dots, four across and four tall.

Each line needs at least two dots. Slanted lines count too, at any angle.

And each different line counts only once.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count pairs, then fix

Welcome back! Any two dots fix exactly one line. So let's count pairs of dots first.

There are sixteen choices for the first dot, and then fifteen for the second.

But picking A then B gives the same pair as picking B then A. So we divide by two.

Sixteen times fifteen, over two, is one hundred twenty pairs.

Does that mean one hundred twenty lines? Look at the bottom row.

Its first dot pairs with three others, the next with two more, and then one more.

That's six pairs, all on ONE line! We counted that line six times.

We want it once, so we take away five.

A line with exactly three dots holds three pairs. To count it once, we take away two.

And a line with exactly two dots was counted once. That's already right.

So let's hunt for the crowded lines, the ones with three dots or more.

The dots on a line are evenly spaced. To hit three dots, you need two equal hops.

But the whole square is only three steps wide and three steps tall.

Two hops of two steps would need four. So a hop moves at most one across, and at most one up or down.

That leaves only rows, columns, and diagonals. Any other slant hits two dots at most.

Four rows and four columns have four dots each. That's eight lines.

The two long diagonals have four dots too. So that makes ten lines with four dots.

Next to each long diagonal sit two shorter ones, with three dots each. That's four lines.

The diagonals near the corners hit just two dots, so they need no fix.

Ten lines, with five extra counts each. One hundred twenty minus fifty is seventy.

Four lines, with two extra counts each. Seventy minus eight is sixty-two. Choice B!

## Solution 2: sort by slant

Can we check it with no fixing at all? Let's sort the lines by their slant.

Four rows and four columns make eight lines.

Now go one across, one up. That slant has the long diagonal, two shorter ones, and two near the corners.

That's five lines. Leaning the other way gives five more, so ten.

Next, two across, one up. Where can the left dot go?

It must be in the first two columns and the bottom three rows, or we run out of board.

Two times three is six lines. No third dot fits, so nothing gets counted twice.

We can go down instead of up, swap the two and the one, or do both.

That's four slants like this, with six lines each. So twenty-four lines.

Three across, one up: the left dot has one column and three rows. Four slants times three is twelve lines.

Three across, two up: one column and two rows. Four slants times two is eight lines.

What about two across, two up? That's the diagonal slant again. We already have those lines.

So we add. Eight, ten, twenty-four, twelve, and eight total sixty-two. It matches!

Use pairs when only a few lines are crowded. Sorting by slant is a great way to check.

## Common traps

Choice A: fifty-eight takes away three for each line with three dots. That erases the line completely!

Choice C: seventy forgets to fix the four shorter diagonals with three dots.

Choice D: seventy-two forgets that the two long diagonals also have four dots.

Choice E: one hundred twenty counts pairs of dots, not lines.

## Your turn

Your turn! Now the dots are four across, but only three tall. That's twelve dots.

How many different lines pass through at least two of these dots?

Pause the video, and hunt for the crowded lines!

*(Pause and try it: 5 s countdown)*

Pairs first. Twelve times eleven, over two, is sixty-six.

Each of the three rows has four dots. Five extra counts each makes fifteen.

Each of the four columns has three dots. So do four diagonals, two leaning each way.

That's eight lines, with two extra counts each. So sixteen more to take away.

Sixty-six minus fifteen minus sixteen is thirty-five lines!

## Recap

Count the pairs first. Then fix every crowded line, so it counts only once.

Four dots in a line? Take away five. Three dots in a line? Take away two.

Happy solving!
