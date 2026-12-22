# No Neighbors, No Pair Making 13: How Many Subsets?

## The question

No neighbors, or no pair making thirteen: which rule is stricter?

Guess now!

In this AMC 10-style question, we pick a subset of the numbers one to twelve.

No two numbers in it may be consecutive, and no two may add to thirteen.

The empty set counts. How many subsets work?

Hi, I'm Vantee.

So three and four can't both be in. Five and eight can't either: they make thirteen.

Picking nothing at all is one subset, and we count it.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One column at a time

Welcome back! Let's draw a picture that holds both rules at once.

Write one to six in a top row. Under them, write twelve down to seven.

Each column adds to thirteen: one and twelve, two and eleven, up to six and seven.

So the thirteen rule says: at most one number from each column.

Now the neighbor rule. One and two sit side by side in the top row.

Seven and eight sit side by side in the bottom row.

Six and seven share the last column, so they're banned already.

So both rules say one thing: never pick two boxes that touch.

It's a ladder, six columns long. Let's count one column at a time.

Column one has three choices: the top number, the bottom number, or nothing.

We sort the ways by how the last column ends: top, bottom, or empty. One each, three in all.

Add a column. To end on top, the column before must be bottom or empty.

To end on the bottom, the column before must be top or empty.

To end empty, anything before is fine. That's the whole old total.

Two columns: top gets one plus one, two. Bottom gets two. Empty gets three. Seven in all.

Three columns: five, five and seven. Seventeen in all.

Four columns: twelve, twelve and seventeen. Forty-one in all.

Five columns: twenty-nine, twenty-nine and forty-one. Ninety-nine in all.

Six columns: seventy, seventy and ninety-nine.

That's two hundred thirty-nine subsets!

A neat check: each total is twice the last, plus the one before. Twice ninety-nine, plus forty-one.

## Solution 2: Zigzag blocks

Here's another way. First, choose which columns get a number.

Touching columns form a block. Inside a block, the picks must zigzag: top, bottom, top.

So each block fills in exactly two ways: start on top, or start on the bottom.

Separate blocks never clash. So every block doubles the count.

Zero blocks: no columns at all. That's one way.

One block is a run of touching columns: six, plus five, plus four, down to one. Twenty-one.

For more blocks, look at the seven gaps: the edges, and between the columns.

Each block starts at one gap and stops at a later gap.

Two blocks use four of the seven gaps. Seven choose four is thirty-five.

Three blocks use six gaps, so we skip just one gap. That's seven ways.

Now double once per block. One, plus twenty-one times two,

plus thirty-five times four, plus seven times eight.

One plus forty-two plus one hundred forty plus fifty-six. Two hundred thirty-nine again!

When would you pick this one? When you want a visible check, block by block.

## Common traps

Now the traps. Choice B, two hundred thirty-eight, is what you get if you forget the empty set.

Choice D, three hundred seventy-seven, counts only the neighbor rule. It lets in five and eight.

Choice E, seven hundred twenty-nine, counts only the thirteen rule.

That's three choices per column, six columns: three to the sixth. It still lets in both one and two.

So which rule was stricter? No neighbors! It leaves fewer subsets than the thirteen rule.

Choice A, ninety-nine, is what you'd get if you stopped the table one column early.

## Your turn: a variant

Your turn! This time, use the numbers one to eight.

No two consecutive, and no two adding to nine. How many subsets, counting the empty set?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Top row one to four, bottom row eight down to five. Each column adds to nine.

That's a ladder four columns long. The table gives three, seven, seventeen, forty-one.

Four columns make five gaps. One, plus ten times two, plus five times four. Forty-one again!

The answer is forty-one.

## Recap

When two rules tangle, draw a picture where they become one rule.

Pairs making thirteen became columns. Neighbors became boxes side by side.

Then count one column at a time. Keep exploring, and see you next time!
