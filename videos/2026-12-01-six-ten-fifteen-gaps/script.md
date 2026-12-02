# 6a+10b+15c: How Many Can't You Make? | AMC 10 Number Theory

## The question

Sixes, tens and fifteens: how many totals can they never make? More than ten, or fewer?

Hi, I'm Vantee.

Today's AMC 10-style puzzle is about building numbers.

How many positive whole numbers can NOT be written as six a, plus ten b, plus fifteen c?

Here a, b and c are whole numbers, and zero is allowed.

The choices: fourteen, fifteen, seventeen, twenty-nine, or thirty.

Think of three kinds of blocks: sixes, tens and fifteens.

Use as many of each as you like, even none.

Six plus six plus ten works, and so does fifteen plus fifteen.

We count the totals that can never be made.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Rows of six

Let's make a table. First, use only tens and fifteens.

They make zero, ten, fifteen, twenty, twenty-five, thirty, thirty-five, and so on.

Twenty-five is ten plus fifteen, and thirty-five is twenty plus fifteen.

Now the sixes. Write the numbers from one to thirty-six in rows of six.

Adding a six moves you one row down, in the same column.

So once a column has one buildable number, everything below it is buildable too.

Any buildable number is some sixes plus a tens and fifteens total from its own column.

The column under six is easy: six is a block, so the whole column works.

Ten is the first in the column under four. Only four sits above it.

Fifteen starts the column under three. Above it sit three and nine.

Twenty starts the column under two. Above it: two, eight and fourteen.

Twenty-five starts the column under one. Above it: one, seven, thirteen and nineteen.

The column under five waits longest, until thirty-five.

Above it: five, eleven, seventeen, twenty-three and twenty-nine.

Count the gray cells, column by column: zero, one, two, three, four and five.

Zero plus one plus two plus three plus four plus five is fifteen.

So fifteen numbers can never be built. The answer is B, fifteen!

## Solution 2: Forced blocks

Here's a sneakier way. Some blocks are forced on you.

Sixes and tens are even. So an odd total needs at least one fifteen.

Sixes and fifteens split into threes. Each ten leaves one extra.

So the remainder when the total is divided by three is the fewest tens you need.

Tens and fifteens split into fives, and each six leaves one extra.

So the remainder when the total is divided by five is the fewest sixes you need.

Take twenty-three. It's odd, so one fifteen.

Dividing by three leaves two, so we need two tens.

Dividing by five leaves three, so we need three sixes.

Those required blocks make up the starter of the number. Every build contains them.

Twenty-three's starter is fifteen plus twenty plus eighteen: fifty-three.

A number and its starter match remainders by two, three and five.

So they differ by a multiple of thirty, and thirty is five sixes.

So a number can be built exactly when it is at least its starter.

Twenty-three is below fifty-three, so it's a gap.

And fifty-three is twenty-three plus thirty, so it can be built.

The biggest starter is four sixes, two tens and one fifteen: fifty-nine.

So twenty-nine, fifty-nine minus thirty, is the largest number we can't build.

Now pair each number from zero to twenty-nine with twenty-nine minus it.

Twenty-nine is odd, and leaves two by three and four by five.

So in each pair, the remainders add to one, two and four.

Together they need one fifteen, two tens and four sixes. Their starters add to fifty-nine.

Each starter is the number itself, or thirty more.

The pair adds to twenty-nine, so exactly one gets the extra thirty. That one can't be built.

Fifteen pairs, one impossible number in each: fifteen again!

Choose this way when the table would get too tall to draw.

## Common traps

Choice D, twenty-nine, is the largest number we can't build. But we need how many.

Choice A, fourteen, is what you'd get if you forgot the number one.

Choice C, seventeen, is what you'd get if you also counted twenty-five and thirty-five.

But both can be built: ten plus fifteen, and twenty plus fifteen.

Choice E, thirty, is what you get counting every number from zero to twenty-nine.

## Your turn: a variant

Your turn. How many positive whole numbers can NOT be written as four a, plus six b, plus nine c?

Again a, b and c are whole numbers, and zero is allowed.

Pause the video and make your table!

*(Pause and try it: 5 s countdown)*

Sixes and nines make zero, six, nine, twelve, fifteen, and so on.

In rows of four, zero, six, nine and fifteen each start a new column.

Above them we find one and five, then two, then three, seven and eleven.

Two plus one plus three makes six. Six numbers can never be built.

## Recap

Sort the numbers into columns by remainder.

In each column, the first buildable number unlocks everything below it. Count the gaps above.

Keep exploring, and see you at the next puzzle!
