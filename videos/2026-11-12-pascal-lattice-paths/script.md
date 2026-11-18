# AMC 10 Core Formula: Pascal's Rule and Lattice Paths

## The formula

Count the ways to reach these corners, going only right or up. Now tip the grid onto its corner.

It's Pascal's triangle! I'm Vantee, and grid paths show up again and again on the AMC 10.

## What it says

Recap: n choose k picks k things from n. Five choose two is five times four, over two: ten.

Now, paths: from A to B along the grid, one block right or up each step.

This grid is three blocks across and two blocks up. So every path has five steps.

Write a path as a word: R for right, U for up. This one goes right, up, right, right, up.

Every path uses three rights and two ups. Only the order changes.

The path formula: a blocks across and b blocks up give a plus b choose a paths.

It's also a plus b choose b: picking the rights or the ups gives the same count.

It works when each step is one block right or up, on a full grid with nothing blocked.

Pascal's rule: n choose k equals n minus one choose k minus one, plus n minus one choose k.

Check it: five choose two is ten. Four choose one plus four choose two is four plus six: ten!

The rule holds for k from one to n minus one. At the two ends, the answer is just one.

## Why it's true

Why does the path formula work? Every path is a word of five letters.

A path is set once we pick which two of the five spots are U: five choose two, ten.

In general, there are a plus b spots, and we choose b of them for the U's: a plus b choose b.

Here are all ten words and their ten paths: one path for each word.

Now Pascal's rule. The last step into B comes from the left, or from below. Never both.

From the left corner, we need two rights and two ups: four choose two, six paths.

From below, three rights and one up: four choose one, four paths.

So B gets six plus four: ten. The ten words split six and four.

In general, a path with n steps and k ups ends with a U, or with an R.

Ending in U leaves n minus one steps with k minus one ups. Ending in R leaves n minus one steps with k ups.

That's Pascal's rule!

So every corner is the corner on its left plus the corner below it.

Along the bottom and the left side, there's only one way: straight along. So those get ones.

Then one plus one is two. One plus two is three. Three plus three is six.

Now tip the grid onto its corner. Left and below become the two numbers just above.

Each row is a line of choose numbers. Row four is one, four, six, four, one.

So it isn't magic: every path's last step comes from the left or from below.

## Example 1: one fixed step

Example one: a grid four blocks across and three blocks up, from A to B.

How many paths are there? And how many of them use this one up step?

Which formula? Four rights and three ups make seven steps. So it's seven choose three.

Seven times six times five is two hundred ten. Over six, that's thirty-five paths.

Now the marked step. To reach its bottom: two rights and one up, three choose one, three ways.

After the step, two rights and one up again: three more ways.

Each start pairs with each finish, so multiply: three times three, nine paths!

## Example 2: the up steps

Example two is AMC 10-style. A path goes from zero, zero to five, four.

Each step is one unit right or up. In how many paths are the four up steps all at different x values?

Choices: five, fifteen, twenty, one hundred twenty-six, or three hundred sixty.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Each up step runs on a vertical street, x equals zero to five: six streets.

Different x values means each street gets at most one up step. So pick four of the six streets.

Once the streets are picked, the path is set: walk right, and step up once on each chosen street.

So it's six choose four. That's the same as six choose two, the streets we skip.

Six times five over two: fifteen paths!

Picking streets in order gives three hundred sixty. Divide by four factorial, twenty-four!

If you forget the street at x equals zero, you'd get five choose four: five.

Choosing three streets gives twenty. One hundred twenty-six counts every path, with no rule.

## Example 3: the cards

Example three is a challenge. Four red and four black cards are shuffled and flipped one by one.

What is the chance that at every moment, at least as many red cards as black cards are face up?

Choices: one over fourteen, one over five, two over five, one over two, or four over five.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Red is a step right, black a step up. Four of each: a grid four across, four up.

Each order of colors is equally likely. There are eight choose four: seventy of them.

Red never falls behind, so the path never goes above this diagonal line.

Now the path formula fails: those corners are off limits. Pascal's rule still works!

Off-limits corners get a zero. The bottom row gets ones.

On the diagonal the left corner is zero, so copy from below. Next row: one, two, three, four.

One row up: two, then two plus three is five, then five plus four is nine.

Then five, and five plus nine is fourteen. The top corner copies it: fourteen.

So fourteen good paths out of seventy. Fourteen over seventy is one over five!

Check only the first card, and you'd get one over two. Count the bad paths: four over five.

Red first leaves fourteen of thirty-five. Skip the times one half, and you'd get two over five.

And if red had to be strictly ahead after every card but the last, only five paths work: one over fourteen.

## Common traps

Trap one: counting corners. Example one's grid has five corners across, but only four blocks.

Use five and four, and you'd get nine choose four: one hundred twenty-six, not thirty-five.

Trap two: adding when you should multiply. Three ways in and three ways out make nine, not six.

Trap three: wrong neighbors. Six choose two, fifteen, is five choose one plus five choose two.

Five choose two plus five choose three gives twenty. The bottom numbers must be k minus one and k.

Trap four: the path formula on a blocked grid. With the cards, eight choose four gives seventy, not fourteen.

## Last video's challenge

Before we wrap up: last video's challenge!

These bottoms are two apart, not neighbors. So each term is one half, times one over the small one, minus one over the big one.

Inside, the middle all cancels: one, minus one over twenty-one. That's twenty over twenty-one.

Half of that is ten over twenty-one. Forget the half, and you'd get twenty over twenty-one. The answer is B!

## Your challenge

Now here's your challenge!

A path goes from zero, zero to four, four. Each step is one unit right or up. How many paths do NOT pass through the point two, two? A, thirty-four. B, thirty-six. C, fifty-eight. D, sixty-four. Or E, seventy.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up: a across and b up give a plus b choose a paths, one for each word.

Pascal's rule: add the two numbers above. The last step comes from the left or from below.

Full grid? Choose. Blocked grid? Add up the corners. Happy path finding!
