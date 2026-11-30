# Each Press Flips a Row and Column. Light Just One? | AMC 8 Logic

## The question

Sixteen lights. A press switches its row and column. Yet ANY pattern is possible.

A four by four grid of lights starts with every light off.

Pressing a light switches it, and every other light in its row and its column. On becomes off, and off becomes on.

What is the fewest presses needed so that only the top-left light is on? Here are the choices.

Hi, I'm Vantee.

Watch one press. This light switches, and so does the rest of its row, and the rest of its column.

Our goal: the top-left light on, the other fifteen lights off, with as few presses as we can.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the hits

Welcome back! First, a light only cares how many times it gets switched. Let's call those its hits.

An even number of hits, and it ends off. Odd, and it ends on. So the order of presses doesn't matter.

And pressing a light twice gives each light it touches two more hits. That's the same as not pressing it at all!

Let's make a plan. Press every light in the top row, and every light in the left column. Let's call this shape a cross.

Now count each light's hits: the presses in its row, or in its column.

The top-left light: four presses in its row, four in its column. Its own press is in both, so minus one: seven hits.

Seven is odd, so the top-left ends on!

Now take another top-row light. Its row has four presses. Its column has just one, itself, already counted.

That's four hits. Even, so it ends off! The left column works the same way.

An inside light has one press in its row, on the left edge, and one in its column, on the top edge.

That's two hits: even, so it's off! Only the top-left is on.

Our cross has four presses in the row, four in the column, minus the corner counted twice: seven. But could fewer work?

## Solution 2: only one plan

Could fewer presses work? Let's count every plan. Pressing twice cancels, so each light is pressed once or not at all.

That's two choices for each of sixteen lights. Two to the sixteenth makes sixty-five thousand, five hundred thirty-six plans.

Each light also ends on or off, so there are just as many patterns: sixty-five thousand, five hundred thirty-six.

Here's the key. On this grid, the cross of any light leaves only that light on.

Check this light: seven hits for itself, four for each light in its row or column, and two for every other light.

Want several lights on? Use all their crosses together. So every pattern has at least one plan.

Now line them up: just as many plans as patterns, and no pattern is left out.

If two plans gave the same pattern, some other pattern would get none. So each pattern has exactly ONE plan.

So our cross is the only plan. Any list of presses that works cancels down to it by crossing off pairs, so none is shorter.

The answer is

Seven! Choice D.

When would you pick this one? When a question says fewest, and you must show nothing shorter works.

## Common traps

Choice A, one, is what you'd get if you pressed only the top-left. But its whole row and column light up: seven lights on.

Choice B, four, is what you'd get by pressing the top row. Each top-row light gets four hits, so the top-left ends off too.

Every light below gets one hit, from its column. Three rows of four: twelve lights on, but not the one we want!

Choice C, six, is what you'd get if you pressed the cross, but left out the top-left itself.

Then the top-left gets six hits. Six is even, so it's off, while the six pressed lights end on.

Choice E, sixteen, is what you'd get if you pressed every light.

Each light gets four hits from its row and four from its column, minus one for its own press counted twice.

That's seven: odd, so all sixteen lights are on at the end!

Here's a great habit: in a switching puzzle, count each light's hits. Only odd or even matters.

## Your turn: two corners

Your turn! Same grid, all off. What's the fewest presses so that only the top-left and bottom-right lights are on?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Two corners: the answer

Each corner gets its own cross: the top row and left column, then the bottom row and right column.

Seven presses each makes fourteen. But two lights are in both crosses: the top-right and the bottom-left.

Each of those is pressed twice, which cancels. So take away two presses for each of them: fourteen minus four.

That leaves

Ten presses! And since each pattern has just one plan, nothing shorter works.

## Recap

The big idea: only odd or even matters, so pressing a light twice is the same as not pressing it.

On a four by four grid, pressing a light's whole row and column switches that light alone. And each pattern has exactly one plan.

Now grab a pencil and find the plan for all four corners. See you at the next one!
