# Nine Lights, Even in Every Row and Column | AMC 8-Style Level 5

## The question

Nine lights, nine switches, and every row and column has a rule.

Hi, I'm Vantee.

Here's the AMC 8-style question. A three by three panel has nine lights, and each one is on or off.

Every row and every column must have an even number of lights on. Zero counts as even.

How many patterns are there? Eight, sixteen, thirty-two, sixty-four, or five hundred twelve?

A row has three lights. Even means zero on, or two on. One or three on is odd.

And that goes for all three rows AND all three columns.

What about the panel with every light off? Zero is even, so that pattern counts too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: free and forced lights

Welcome back! Our strategy: find the lights we can set freely, then see what's forced.

Start with the top left two by two block. Set those lights any way you like, like this.

The top row already has two on. So its third light must stay off.

The second row has just one on. So its third light must be on, to make two.

Column one has two on, so its bottom light stays off. Column two has one, so its bottom light goes on.

Last, the corner. The bottom row has one on so far, so the corner goes on too.

But wait. Is the right column always even? We never made sure of that!

Three even rows add up to an even total of lights on.

Columns one and two are even. So what's left over, in column three, is even too!

So each block pattern gives exactly one good panel. And each good panel comes from its own block.

Each of the four block lights is on or off. That's two choices, four times.

Two times two times two times two makes

Sixteen patterns! Choice B.

## Solution 2: count the lit rows

Here's another way. Let's sort the panels by how many rows have lights on.

No rows? That's the panel with every light off. One pattern.

Any other row has exactly two lights on. It leaves out one of its three lights: three ways.

Just one row? Its two lights sit in two columns, alone. One is odd, so that fails.

Two rows? They must light the SAME two columns, or some column gets just one.

Pick the two rows: leave one out, three ways. Same for the two columns. Three times three is nine.

All three rows? Three rows of two is six. Each column holds zero or two, since three is odd.

So every column gets exactly two. Now each row and each column has one light off.

In the top row, pick which light is off: three spots. The next row has two left, and the last has one.

So it's three times two times one. Six ways.

One plus nine plus six is sixteen again!

When would you pick this way? On a small grid, when you want to see every shape.

## Common traps

Now the traps. Eight counts only three of the four free lights: two times two times two.

Thirty-two is what you'd get if the whole top row and left column were free. That's five lights, so five twos multiplied.

Sixty-four is what you'd get if the top two rows were free. That's six lights, so six twos multiplied.

But a full row or column is never free. It has to be even itself!

Five hundred twelve treats all nine lights as free: nine twos multiplied. That skips the even rule completely.

## Your turn: a wider panel

Your turn! Now the panel has three rows of five lights. Same even rule for every row and column. How many patterns?

Comment your answer, then pause the video and go for it!

*(Pause and try it: 5 s countdown)*

## A wider panel: the answer

The free block is now two rows by four columns. That's eight free lights.

The top two rows force their last lights. The first four columns force their bottom ones.

The corner fixes the bottom row, and the even total makes the right column even too.

Eight free lights, two choices each: eight twos multiplied make

Two hundred fifty-six patterns!

## Recap

The big idea: find the lights you can set freely, then check that the forced ones always work.

With this even rule, the free ones are everything except one row and one column.

Draw a panel, set the top left block, and let the rule finish it. Lights out, good night!
