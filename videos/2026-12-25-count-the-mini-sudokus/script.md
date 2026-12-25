# How Many Mini Sudokus Exist? | AMC 10 Counting

## The question

A puzzle maker fills in tiny sudokus, just four by four.

How many different finished grids can she make?

A four by four grid is filled with the numbers one, two, three and four.

Each row, each column and each two by two corner block contains each number exactly once.

How many fillings are there?

Choice A: one hundred forty-four. B: one hundred ninety-two. C: two hundred eighty-eight.

Choice D: five hundred seventy-six. E: one thousand one hundred fifty-two.

Hi, I'm Vantee.

So every row, every column and every colored block needs all four numbers, with no repeats.

We aren't solving one puzzle here. We're counting ALL the finished grids.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: fill one block first

Our strategy: fill one block first. Then ask what the rules force.

In the top-left block, the first square has four choices, the next three, then two, then one.

Four times three times two times one is twenty-four. So there are twenty-four starts.

Let's use this start. Any other start is the same puzzle with the numbers renamed.

So we count the ways to finish THIS one, and multiply by twenty-four.

Row one already has one and two. So three and four go on the right, in either order.

Row two already has three and four. So one and two go on the right, in either order.

Two times two is four possible tops. Does every top have the same number of finishes? Let's check!

Take this top, and read down each column. Which numbers are missing?

Columns one and three are both missing two and four. Columns two and four are both missing one and three.

In column one, choose which number goes in row three: two or four. Column three must do the opposite.

Columns two and four work the same way. Two choices times two choices makes four finishes.

Now swap the one and the two in row two. The missing pairs on the right change!

Column three is missing one and four. Column four is missing two and three. No pairs match now.

Say row three starts with two. Then column four can't put its two there, so it puts three.

Now row three has a three, so column two puts one. And that leaves four for column three.

One choice, and the rest falls like dominoes! Start with four instead, and it happens again. Two finishes.

The other two tops swap three and four in row one. One has matching columns, and one doesn't.

Are the bottom blocks okay? Yes! Each one joins two missing pairs that share no number.

So the finishes are four plus two plus four plus two. That's twelve.

Twenty-four starts times twelve finishes is two hundred eighty-eight. The answer is C!

## Solution 2: count the dead ends

Here's a second way: count every attempt, then throw out the dead ends.

Use the same start. The top-right block has four fillings, and so does the bottom-left block.

Four times four is sixteen attempts. Only the bottom-right block is still empty.

Each empty square sees two numbers in its row and two in its column. If it sees all four, we're stuck!

When does that happen? Look at how the columns above split our four numbers into pairs.

Either one pairs with three, and two with four. Or two pairs with three, and one with four.

The rows on the left: one pairs with two, and three with four. Or two with three, and one with four.

If both use the SAME split, some squares see all four numbers. Dead end!

Two of the four tops use that split, and so do two of the four left sides. Two times two is four dead ends.

With different splits, each empty square sees three numbers. One number fits, a different one in each.

Sixteen minus four is twelve. Times twenty-four, that's two hundred eighty-eight again!

When would you pick this one? When dead ends are quicker to count than successes.

## Common traps

Choice A, one hundred forty-four, is what you'd get from four plus two finishes. But there are two tops of each kind.

Choice B, one hundred ninety-two, is what you'd get with two finishes for every top. Matching columns give four.

Choice D, five hundred seventy-six, forgets the block rule. It only checks rows and columns.

Look at this grid. Every row and column works, but the top-left block has the number two twice.

Choice E, one thousand one hundred fifty-two, needs forty-eight finishes per start. But four tops, with at most four finishes each, give only sixteen!

## Your turn: a variant

Your turn! Keep all the rules, and add one: both long diagonals must have all four numbers too.

How many fillings are there now?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Begin with our twenty-four starts, and use the same one. The top-right corner is three or four.

Say it's three, and slide down that diagonal. The column two square needs one or three, so it's one.

The row two square needs one or two, so it's two. The bottom corner needs two or four, so it's four.

The rest is forced, and the other diagonal works too: one, four, three, two.

Put four in the corner instead, and again exactly one finish works.

So each start has two finishes. Twenty-four times two is forty-eight!

## Recap

Fill one block, then follow what's forced. And check each case: some have more finishes than others.

Happy solving! I'll see you at the next puzzle.
