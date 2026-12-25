# 100 Terms, Two Floors: Add It Up | AMC 10 Floor Function

## The question

One cookie on day one. One hundred cookies on day one hundred.

How many full boxes is that?

Take each n from one to one hundred. Divide n by the floor of root n, then take the floor again.

What do all one hundred results add up to?

The floor of a number is the greatest whole number less than or equal to it.

Hi, I'm Vantee.

Let's turn it into cookies. On day n, a baker packs n cookies.

Each box holds root n cookies, rounded down. Only full boxes count.

On day eleven, root eleven is a bit more than three. So each box holds three.

Eleven cookies fill three boxes, with two left over. So day eleven counts three.

Our goal: add up the full boxes from all one hundred days.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Cut at the squares

Welcome back! The box size keeps changing, so let's find out when.

Days one, two and three use size one. On day four, root four is two, so the size becomes two.

Size two lasts through day eight. On day nine, the size becomes three.

So the size changes only at perfect squares. Let's cut the list there.

Zoom in on size three, days nine to fifteen. Nine cookies fill three boxes.

Days ten and eleven only add leftovers. That's still three boxes each.

On day twelve, the leftovers fill a fourth box. So days twelve, thirteen and fourteen get four each.

Day fifteen gets five. Then sixteen is a square, so a new size begins.

Three threes, three fours and one five. Nine plus twelve plus five is twenty-six.

Does every block work like that? Let's call the box size k.

The block starts with k squared cookies. That's exactly k full boxes.

One more full box takes k more cookies. So k days get k boxes, and the next k days get k plus one.

The day after that gets k plus two. It has k squared plus two k cookies.

One more cookie makes k plus one, all squared. So a new block begins.

Now let's add each block. Size one gives one plus two plus three, which is six.

Size two gives two twos, two threes and one four. That's fourteen.

Size three gave twenty-six. Size four gives sixteen plus twenty plus six, which is forty-two.

Keep going: sixty-two, eighty-six, one hundred fourteen, one hundred forty-six, one hundred eighty-two.

These nine blocks cover days one to ninety-nine. They add to six hundred seventy-eight.

Day one hundred is left. Its box size is ten, so it fills ten boxes.

Add that ten, and we get six hundred eighty-eight. The answer is C!

## Solution 2: Build squares

Here's a faster way. Draw each day as a stack of its full boxes. This is size three again.

The first three stacks are three tall. Together they make a three by three square!

The other four stacks make a four by four square, with one extra box on top.

Nine plus sixteen plus one is twenty-six. It matches!

For any size k, the first k stacks make a k by k square.

The last k plus one stacks make the next bigger square, plus one extra box.

For sizes one to nine, the small squares are one squared up to nine squared. They add to two hundred eighty-five.

The bigger squares are two squared up to ten squared. So drop the one, and add one hundred.

That makes three hundred eighty-four. And nine blocks have nine extra boxes.

In total, that's six hundred seventy-eight. Add ten for day one hundred: six hundred eighty-eight again!

When would you pick this one? When there are many blocks, because sums of squares have a formula.

## Common traps

Now the traps. Choice A, six hundred seventy-eight, stops at day ninety-nine and forgets day one hundred.

Choice E, six hundred ninety-eight, counts day one hundred twice.

Choice D, six hundred ninety, is what you'd get if day one hundred filled twelve boxes.

Each full block ENDS with k plus two. But day one hundred STARTS a block, so it gets just ten.

Choice B, six hundred eighty-four, is what you'd get if you skipped day eight.

Eight cookies in boxes of two fill four boxes. Size two ends at day eight, not day seven.

## Your turn: a variant

Your turn! Same baker, same rule, but she stops after day fifty. How many full boxes in all?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Day forty-nine is seven squared. So sizes one to six are complete, up to day forty-eight.

The small squares, one squared to six squared, add to ninety-one.

The bigger squares, two squared to seven squared, add to one hundred thirty-nine.

With six extra boxes, that's two hundred thirty-six.

Days forty-nine and fifty fill seven boxes each. Add fourteen, and the total is two hundred fifty!

## Recap

When you see the floor of a root, cut the list at the perfect squares.

Find the pattern in one block, add the blocks, then check what's left at the end.

Keep that pencil moving, and I'll see you next time!
