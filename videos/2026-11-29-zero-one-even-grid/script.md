# Zeros and Ones, Every Row and Column Even | AMC 8-Style Level 5

## The question

A grid of zeros and ones must add up even in every row and column. How many ways?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: each square of a four by four grid gets a zero or a one.

Every row and every column must have an even sum. How many ways can this be done?

Is it sixteen, sixty-four, two hundred fifty-six, five hundred twelve, or four thousand ninety-six?

An even sum means the ones in a row come in pairs: zero, two, or four of them.

The same goes for each column. So every grid must pass eight checks: four rows and four columns.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: free squares, forced squares

Welcome back! Our strategy: find the squares we can fill freely, then see what's forced.

Fill the top left three by three block any way you like. Here's one example.

Each of the top three rows needs its last square to make the sum even. So that square is forced.

The same goes for the first three columns: each bottom square is forced.

That leaves the bottom right corner. The bottom row and the right column both want a say in it!

Let's set the corner so the bottom row is even. Now all four rows are even.

Count every one in the grid, row by row. Four even rows give an even total.

Now count the same ones column by column. Columns one to three give an even part.

Even total, minus an even part, leaves an even column four!

So each way to fill the block builds exactly one good grid, and no good grid is missed.

The block has nine squares, and each one is a zero or a one. That's two choices, nine times.

Nine twos multiplied together make two to the ninth.

So the number of ways is

Five hundred twelve!

## Solution 2: build it row by row

Here's another way: build the grid one row at a time.

An even row: pick its first three squares freely, and the fourth is forced. That's eight possible rows.

Pick each of the top three rows from those eight: eight times eight times eight.

Now each column must fix its own bottom square. So row four is forced.

Is row four even? All columns are even, so the grand total is even. Minus three even rows: still even!

Eight times eight times eight is five hundred twelve, again.

When would you pick this way? When whole rows are quick to count, like here.

## Common traps

Now the traps. Sixteen comes from counting only the top row: two times two times two times two.

But the top row must be even, so it has just eight choices. And the other rows count too!

Two hundred fifty-six comes from filling the top two rows freely and stopping there: eight twos multiplied.

But those rows must be even, and the rows below still have choices.

Sixty-four is what you'd get if you picked two even rows, eight ways each, and thought the last two were forced.

But only row four is forced. Row three is still free: times eight again.

Four thousand ninety-six is what you'd get if the top three rows could be anything: twelve twos multiplied.

But each of those rows must be even too, so its last square is never free.

## Your turn: a three by six grid

Your turn! Now the grid is three rows tall and six columns wide.

Same rule: zeros and ones, and every row and every column has an even sum. How many ways?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Three by six: the answer

Leave off the last row and the last column. The free block is two rows by five columns.

That's ten free squares. The rest is forced, and the corner works out just like before.

Two to the tenth, ten twos multiplied, gives

One thousand twenty-four!

## Recap

The big idea: fill the free squares, let the rule force the rest, then count only the free ones.

With the even sum rule, the free part is everything except the last row and the last column.

Draw a small grid of your own, and find which of its squares are free. Happy grid filling!
