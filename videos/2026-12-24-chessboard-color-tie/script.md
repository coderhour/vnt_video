# Chessboard Rectangles: When Do the Colors Tie?

## The question

Do the colors inside this frame tie?

Some frames tie, some don't. How many tie?

Hi, I'm Vantee.

We draw a rectangle along the grid lines of a chessboard, eight by eight squares.

How many such rectangles have as many black squares inside as white squares?

Choice A: four hundred. Choice B: six hundred forty-eight. Choice C: seven hundred eighty-four.

Choice D: eight hundred ninety-six. Or choice E: one thousand two hundred ninety-six.

So a rectangle counts when its colors tie: the same number of black and white.

Every size is allowed, from one single square up to the whole board.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Which rectangles tie?

Welcome back! Let's test small ones first. A single square has just one color, so no tie.

Put two squares side by side: one black, one white. That's a tie! Let's call that pair a domino.

Now three rows of four squares. Four is even, so each row splits into two dominoes.

Every domino holds one black and one white. So the whole rectangle ties.

This works whenever one side is even: cut along the even side into dominoes.

What if both sides are odd, like three rows of five squares?

Dominoes cover everything except one corner square.

Any two odd sides leave one lonely square like that, so one color wins by exactly one.

There's our rule: the colors tie exactly when at least one side is even.

## Solution 1: Count and subtract

Only odd by odd rectangles fail. So let's count every rectangle, then subtract those.

First, the widths. A width of eight fits one way. A width of seven fits two ways.

Each time the width shrinks by one, it gains one more spot. A width of one fits eight ways.

Add one plus two, all the way up to eight: thirty-six widths. Heights work the same way.

Any width goes with any height. Thirty-six times thirty-six is one thousand two hundred ninety-six.

Now the odd widths. Width one has eight spots, three has six, five has four, and seven has two.

Eight plus six plus four plus two: twenty odd widths. And there are twenty odd heights.

Twenty times twenty is four hundred odd by odd rectangles. Those never tie.

Take four hundred away from one thousand two hundred ninety-six, and we get…

Eight hundred ninety-six! The answer is D.

## Solution 2: Count the ties directly

Let's check it another way: count the ties directly.

Number the nine upright lines zero to eight. A width is the gap between two of them.

That gap is even when both line numbers are even, or both are odd.

Five lines are even. Five picks, then four, then halve it, since order doesn't matter: ten pairs.

Four lines are odd. Four times three, halved, is six pairs. That makes sixteen even widths in all.

Case one: an even width with any height. Sixteen times thirty-six is five hundred seventy-six.

Case two: an odd width, so the height must be even. Twenty times sixteen is three hundred twenty.

Add the two cases: eight hundred ninety-six again!

When would you pick this one? When you want to double-check a subtraction.

## Common traps

Choice A, four hundred, counts the odd by odd rectangles. Those are the ones that DON'T tie.

Choice B, six hundred forty-eight, guesses that exactly half of all the rectangles tie.

But one even side is enough to tie. The colors only miss when both sides are odd, and that's rarer.

Choice C, seven hundred eighty-four, is twenty-eight times twenty-eight.

That's what you'd get by counting all rectangles with eight lines each way. The board has nine!

Choice E, one thousand two hundred ninety-six, is every rectangle, tied or not.

## Your turn

Your turn! This checkerboard is six squares across and five squares tall.

How many rectangles along its grid lines have equal black and white?

Comment your answer, then pause the video and use the rule!

*(Pause and try it: 5 s countdown)*

Adding one up to six gives twenty-one widths. Adding one up to five gives fifteen heights.

Twenty-one times fifteen is three hundred fifteen rectangles in all.

Odd widths: six plus four plus two is twelve. Odd heights: five plus three plus one is nine.

Twelve times nine is one hundred eight. Three hundred fifteen minus one hundred eight is…

Two hundred seven!

## Recap

The big idea: with an even side, dominoes pair up the colors. With two odd sides, one is left over.

So count every rectangle, then subtract the odd by odd ones.

See you at the next one!
