# Knight Round Trip on a 5×5 Board | AMC 10-Style Level 5

## The question

Greta's knight can tour all twenty-five squares of this board, never landing twice!

Hi, I'm Vantee.

Here's today's AMC 10-style puzzle. A knight moves on a five by five board.

It starts on some square, never lands on any square twice, then returns to its starting square.

What is the largest number of different squares it can visit?

Twelve, sixteen, twenty, twenty-four, or twenty-five?

A knight jumps like the letter L: two squares straight, then one sideways.

Landing back home at the end is allowed, so the trip is a closed loop. We count its squares.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: paint two colors

Welcome back! Let's paint the board like a checkerboard, in green and purple.

All four corners are green. That makes thirteen green squares, and only twelve purple.

Put the knight in the middle, on green. All eight of its hops land on purple!

Why? Moving one square over always changes the color. An L is three such moves.

Three switches is an odd number, so every single hop flips the color.

Around a loop, the colors alternate: each green square is followed by a purple one.

So the loop has just as many green squares as purple squares.

There are only twelve purple squares. So at most twelve green squares can join them.

Can the knight use all twelve purple squares? Build a loop and see.

Start in the bottom left corner. Follow the knight: it never lands on a square twice.

And with its last hop, it lands right back home!

Look which square it skipped: just one green corner.

Twelve purple plus twelve green. So the largest number of squares is…

Twenty-four!

## Solution 2: add row and column

Here's a second way, with numbers instead of colors. Number the rows and columns one to five.

Give each square its row plus its column. The bottom left corner gets one plus one, two.

One hop changes that sum by one or by three. Odd either way, so it flips even, odd, even, odd.

To come home, the sum must end where it started. That takes an even number of hops.

A loop has as many hops as squares. So every knight loop has an even number of squares.

Twenty-five is odd. The biggest even number left is twenty-four, and we built that loop.

When would you pick this one? For a quick ceiling: a knight loop never has an odd size.

## Common traps

Twenty-five is the tempting one. Greta's knight really can visit every square.

But her trip ends too far away to hop home. A loop needs an even number of squares.

Twelve is what you'd get if you counted only the purple squares.

But each purple square comes with a green partner, so the loop is twice as long.

Sixteen is what you'd get if you kept the knight on the outer ring of sixteen squares.

But both hops out of a corner leave the ring, so no loop covers the whole ring.

Twenty is what you'd get if you settled for a twenty-square loop. Ours has twenty-four.

## Your turn: a three by seven board

Your turn! Now the board is three squares tall and seven squares wide.

Same rules: never land twice, and end back home. What's the most squares the knight can visit?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Three by seven: the answer

Paint it like a checkerboard. The corner color has eleven squares, and the other color has ten.

Every hop flips the color, so a loop holds at most ten of each.

And here's a loop that really does it. So the answer is…

Twenty!

## Recap

The big idea: when every move flips the color, a loop is half one color, half the other.

So the scarcer color caps the loop. Then build a loop to show the cap is reached.

Draw a five by five grid tonight and hunt for your own loop. Happy looping!
