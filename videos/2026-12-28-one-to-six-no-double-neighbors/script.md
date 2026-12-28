# 1 to 6 in a Row: Keep Doubles Apart

## The question

Six numbers in a row. Keep each one away from its double!

Do more than half of all the rows survive?

Here's the AMC 10-style question. Put one, two, three, four, five and six in a row.

No number may be next to the number that is twice it. How many ways can you do it?

Here are the five choices. Which one looks right to you?

Hi, I'm Vantee.

Let's find the bad pairs: one and two, two and four, three and six. That's all of them.

Five is free, because its double and its half aren't here. And one next to four is fine!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Subtract, then add back

Welcome back! First, let's count every row, with no rules at all.

Six choices for the first spot, then five, four, three, two, one: seven hundred twenty rows.

Now the rows with one and two side by side. Glue them together into one block.

The block plus four other numbers makes five pieces. They have one hundred twenty orders.

The block can read one, two or two, one. Two ways, so that's two hundred forty rows.

The other two bad pairs work the same way. So let's subtract two hundred forty, three times.

That leaves zero! But a row with two bad pairs got subtracted twice.

So we add those rows back. There are three ways to pick two of the bad pairs.

First, one-two and two-four. They share the number two, so it's the middle of a block of three!

That block reads one, two, four or four, two, one. Only two ways, not four.

The block plus three other numbers: four pieces, twenty-four orders. Times two is forty-eight.

Next, one-two and three-six. They share nothing, so we get two blocks, and BOTH can flip.

Two blocks and two numbers: four pieces again. Twenty-four times two times two is ninety-six.

Last, two-four and three-six. They share nothing either, so that's ninety-six more.

One more check: a row with all three bad pairs. We counted it once at the start.

We subtracted it three times, then added it back three times. So it still counts once!

We want zero, so subtract those rows. The block of three and the block three-six each flip.

With the number five, that's three pieces: six orders. Times two times two is twenty-four.

Put it together. Seven hundred twenty, minus seven hundred twenty, plus two hundred forty.

Then minus the last twenty-four. That's two hundred sixteen! Choice B.

So fewer than half of the rows survive. Was your guess right?

## Solution 2: Place the 2 first

Here's another way. The number two is in two of the bad pairs, so let's place it first.

It can't stand beside one or four. Its neighbors must come from three, five and six.

Say two is at an end, with one neighbor. Two ends times three neighbors is six.

The other four numbers have twenty-four orders. Six times that is one hundred forty-four.

Say two is inside: four spots. Three choices for its left side, then two for its right side.

Times six orders for the rest is one hundred forty-four again. Two hundred eighty-eight in all.

Now take out the rows where three and six touch. Glue those two, and we have five pieces.

This time, two can stand beside only the five or the glued block.

At an end: two ends, two neighbors, six orders for the rest. That's twenty-four.

Inside: three spots, two ways to fill its sides, two orders for the rest. That's twelve.

Thirty-six, times two for the flip, is seventy-two. Take them out: two hundred sixteen again!

When would you pick this one? When one number appears in several of the bad pairs.

## Common traps

Now the traps. Choice C, two hundred forty, is what you'd get if you skipped the last step.

Choice D, two hundred sixty-four, is what you'd get if all three overlaps were ninety-six.

But a block of three reads only two ways, not four.

Choice A, one hundred ninety-two, comes from making that slip only in the last step.

Choice E, two hundred eighty-eight, is what you'd get if you let three and six touch.

## Your turn: a variant

Your turn! Put the numbers two, three, four, six and eight in a row.

Again, no number may be next to the number that is twice it. How many ways?

Pause the video, and give it your best shot!

*(Pause and try it: 5 s countdown)*

The bad pairs are two and four, four and eight, three and six. This time, four is shared.

Five numbers have one hundred twenty orders. Each glued pair gives forty-eight rows.

Three times that is one hundred forty-four. That's too many, so let's add back the overlaps.

The block of three gives twelve. The other two overlaps give twenty-four each. That's sixty.

All three pairs leave just two blocks: eight rows to subtract. That's twenty-eight!

## Recap

The big idea: subtract each bad pair, add back the overlaps, then subtract the triple overlap.

And if two bad pairs share a number, glue them into one longer block that reads only two ways.

Happy solving!
