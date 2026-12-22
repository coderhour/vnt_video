# 42 Paths. Now Add a Diagonal Step! | AMC 10 Counting

## The question

Right and up only: forty-two paths stay under this line.

Add a diagonal step. Double, or way more? Guess!

A path goes from the point zero, zero to the point five, five.

Each step goes one unit right, one unit up, or diagonally: one right and one up together.

It may touch the line y equals x, but it may never go above it. How many paths are there?

Hi, I'm Vantee.

A diagonal step is a shortcut. It does a right and an up in one move.

This path counts. So does this one, sliding straight up the line.

But this one starts with an up step and pops above the line. It doesn't count.

Our job: count every path that stays on or below the line.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a counting table

Welcome back! Let's write a number at every point: how many paths reach it.

Your last step came from the left, from below, or from the lower left.

So each number is the sum of those three neighbors.

Points above the line are off limits. They get a zero.

The bottom row is all ones. The only way there is straight to the right.

Row one: the point one, one gets zero, plus one, plus one. That's two.

Next, two plus one plus one is four. Each point after that adds two: six, eight, ten.

Row two: on the line, the left neighbor is a zero. So four plus two is six.

Then six plus six plus four is sixteen, and sixteen plus eight plus six is thirty.

Last in row two: thirty plus ten plus eight is forty-eight.

Row three: on the line, sixteen plus six is twenty-two.

Then twenty-two plus thirty plus sixteen is sixty-eight.

And sixty-eight plus forty-eight plus thirty is one hundred forty-six.

Row four: on the line, sixty-eight plus twenty-two is ninety.

Now ninety plus one hundred forty-six plus sixty-eight is three hundred four.

Last, the corner: three hundred four plus ninety is

Three hundred ninety-four paths! That's choice D.

Way more than double forty-two. More than nine times as many!

## Solution 2: sort by diagonal steps

Here's a second way: sort the paths by how many diagonal steps they use.

A diagonal step moves you right AND up, so your distance below the line stays the same.

So take out the diagonals, and the rest is a right-and-up path that still stays under the line.

And going back, you can slip the diagonals in anywhere without crossing the line.

How many right-and-up paths stay under the line? Build the table with just two neighbors.

Along the line it reads one, one, two, five, fourteen, forty-two.

Five diagonals: just one path, straight up the line.

Four diagonals, one right, one up: six steps. Pick which four are diagonal: fifteen ways.

Three diagonals in seven steps: thirty-five ways to place them, times two paths. Seventy.

Two diagonals in eight steps: twenty-eight ways, times five paths. One hundred forty.

One diagonal in nine steps: nine ways, times fourteen. One hundred twenty-six.

No diagonals at all: the forty-two paths from the start.

Add them up: three hundred ninety-four again!

When would you pick this one? When you already know the right-and-up counts.

## Common traps

Choice A, forty-two, is what you'd get with no diagonal steps: just the last group of our sort.

Choice E, one thousand six hundred eighty-three, is what you'd get if you ignored the line.

It counts every path with these three steps, even the ones that go above.

Choice B, one hundred ninety-seven, is what you'd get if diagonal steps along the line were banned.

But touching the line is allowed, so those steps count.

Choice C, three hundred twenty-five, is too small. Check every sum: one slip changes the corner.

## Your turn: a puddle

Your turn! Same three steps, same line, but now go from zero, zero to four, four.

And there's a puddle at the point two, two. No path may step on it. How many paths?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## A puddle: the answer

The puddle gets a zero. Row zero and row one don't change: all ones, then two, four, six, eight.

Row two: the puddle point is zero. Then zero plus six plus four is ten.

Next, ten plus eight plus six is twenty-four.

Row three: the point three, three gets just the ten below it. Then ten plus twenty-four plus ten is forty-four.

The corner: forty-four plus ten is fifty-four paths!

## Recap

The big idea: each point gets the sum of the points one step back. Blocked points get zero.

And a diagonal step never changes how far below the line you are.

You have got this!
