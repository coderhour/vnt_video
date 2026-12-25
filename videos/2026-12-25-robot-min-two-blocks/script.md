# Grid Paths, No Quick Turns: How Many?

## The question

This delivery robot always rolls at least two blocks before it turns or stops.

How many routes can it take?

Hi, I'm Vantee.

The path goes from zero, zero to eight, eight. It takes sixteen steps, each one right or up.

A run is a longest block of steps in the same direction.

How many of these paths have EVERY run at least two steps long?

Here's a path with six runs: three, two, two, four, three, and two steps long. It works!

This one fails. Its third run is just a single step.

The first run and the last run must follow the rule, too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the runs

Instead of drawing every path, let's describe each path by its runs.

The right runs must add up to eight steps, and so must the up runs.

So first, let's split eight into parts that are each at least two.

One part is just eight. That's one way.

For two parts, the first can be two, three, four, five, or six. That's five ways.

Order counts here. Two then six is a different path from six then two.

For three parts, give each part two steps. That uses six, so two extra steps are left.

Put both extras in the same part: three ways. Or in two different parts: three more. That's six.

Four parts must all be twos. That's one way. Five parts would need at least ten steps.

So here's our table: one, five, six, one.

Right runs and up runs take turns. So their numbers are equal, or they differ by one.

Say there are two of each. Pick a right split, then an up split: five times five is twenty-five.

Do that for one, two, three, and four runs each. The sum is sixty-three.

But each of those paths could start right OR up. So double it: one hundred twenty-six.

Now say there's one more right run. Then the path must start AND end going right.

Two right runs and one up run: five times one is five.

Three and two: six times five is thirty. Four and three: one times six is six.

Five plus thirty plus six is forty-one paths.

The extra run could be an up run instead. That's forty-one more, so eighty-two.

One hundred twenty-six plus eighty-two is two hundred eight! That's choice E.

## Solution 2: mark one kind of corner

Here's a slicker way. Mark only the corners where a right run turns up.

Say there are exactly two marked corners. That gives us right, up, right, up.

What else could fit? Only an extra up run at the START, or an extra right run at the END.

Anywhere else, an extra run would make another marked corner.

So there are two or three right runs, and two or three up runs. The two choices are separate.

Our table says two runs give five ways, and three runs give six. That's eleven ways.

Eleven for right, times eleven for up, is one hundred twenty-one paths!

Now do the same for zero to four corners: one, six, eleven, seven, and one way per direction.

Square each number: one, thirty-six, one hundred twenty-one, forty-nine, and one.

Add them up, and it's two hundred eight again. It matches!

The first way goes case by case. Pick the corner way to skip the doubling step.

## Common traps

Choice A, sixty-three, has equal numbers of runs, but only the paths that start right.

Choice C, one hundred twenty-six, has both starts, but no paths with an extra run.

Choice B, eighty-two, is the opposite. It has ONLY the paths with an extra run.

Choice D, one hundred forty-five, is sixty-three plus eighty-two. The sixty-three never got doubled.

So remember: with equal numbers of runs, either direction can start.

With an extra run, there's no choice. The direction with more runs goes first.

## Your turn: a variant

Your turn! Now the robot goes from zero, zero to six, six, in twelve steps.

How many paths have every run at least two steps long?

Pause the video here and give it a go!

*(Pause and try it: 5 s countdown)*

Split six: one part, one way. Two parts, three ways. Three parts, one way.

Equal runs: one plus nine plus one is eleven. Double it to get twenty-two.

One extra right run: three plus three is six. Double it for up, and that's twelve.

Twenty-two plus twelve is thirty-four paths!

The corner way agrees: one plus sixteen plus sixteen plus one is thirty-four.

## Recap

Describe a path by its runs, count the splits, then combine the two directions.

And always ask which direction can start.

Happy solving! Roll on, and I'll see you at the next corner.
