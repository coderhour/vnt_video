# Dominoes on a 2×10 Board, One Rule | AMC 8-Style Level 5

## The question

Shirley counted eighty-nine ways to cover this board. Which rule did she skip?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: a two by ten board is covered with one by two dominoes.

No gaps, no overlaps. How many coverings have no two standing dominoes side by side?

Is it ten, eleven, twelve, thirteen, or eighty-nine?

A standing domino fills one whole column. A lying domino covers two squares in one row.

The rule: two standing dominoes may never sit in neighboring columns.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: blocks and gaps

Say a lying domino covers the top left corner. Then no domino can stand under it.

So it lies too. That makes a stacked pair: a two by two block!

After that block, or after a standing domino, the same thing repeats, all the way across.

So each covering is a row of standing dominoes, one column wide, and blocks, two columns wide.

Let's sort by the number of blocks. Five blocks fill all ten columns. That's one covering.

Four blocks fill eight columns, so two standing dominoes fill the other two.

They can't touch, so each one needs its own gap: between two blocks, or at an end.

Four blocks make five gaps, and we pick two of them.

Five times four is twenty. Over two, since the order doesn't matter: ten ways.

Three blocks leave four standing dominoes, and there are exactly four gaps.

So every gap gets one: stand, block, stand, block, stand, block, stand. One way.

Two blocks leave six standing dominoes for three gaps. No room, and fewer blocks is worse.

So the number of good coverings is one plus ten plus one.

Twelve! That's choice C.

## Solution 2: a growing table

Here's a second way: a table of board widths, built up one at a time.

A board one column wide: one standing domino.

Two columns wide: one block, since two standing would touch.

Three columns wide: stand then block, or block then stand. Two coverings.

For a wider board, look at the leftmost piece. A block leaves a board two columns shorter.

If it's a standing domino, a block must come next. The rest is three columns shorter.

So each count is the count two widths back, plus the count three widths back.

Width four: one plus one, two. Width five: two plus one, three. Width six: two plus two, four.

Seven wide: three plus two, five. Eight wide: four plus three, seven. Nine wide: five plus four, nine.

Width ten: seven plus five. Twelve again! Pick this way when the board is long.

## Common traps

Eighty-nine is Shirley's answer: every covering, with the rule ignored.

Ten is what you'd get if you only counted the case with two standing dominoes.

Eleven is what you'd get if you forgot the board with no standing dominoes at all.

Thirteen is what you'd get if you counted the zig-zag covering twice, once from each end.

## Your turn: a two by eleven board

Your turn! Same rule, but now the board is two by eleven.

How many coverings have no two standing dominoes side by side?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Two by eleven: the answer

Eleven is odd, so blocks alone can't fill it. Some dominoes must stand.

Five blocks leave one standing domino. It fits in any of six gaps: six ways.

Four blocks leave three standing dominoes for five gaps. Pick three to fill.

That's the same as picking the two gaps to leave empty. Ten ways, like before.

Three blocks leave five standing dominoes for four gaps. No room.

So the two by eleven board has six plus ten good coverings.

Sixteen!

## Recap

Glue the pieces that must come in pairs into blocks. Then give each single piece its own gap.

Happy tiling! See you at the next puzzle.
