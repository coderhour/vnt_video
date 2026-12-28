# 3 Then 4 Is Banned: Count the Rows | AMC 10-Style Level 4

## The question

Six number tiles, one rule: no number right before the next one up.

How many rows pass? Guess now.

Hi, I'm Vantee.

Here's an AMC 10-style question. The numbers one through six are arranged in a row.

In how many arrangements is no number immediately followed by the number that is one larger?

For example, three directly followed by four is not allowed.

Is it one hundred twenty, two hundred sixty-five, three hundred nine, three hundred ten, or three hundred sixty?

The forbidden links are one then two, two then three, and so on, up to five then six.

That's five links to avoid. Going down, like four then three, is fine.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: glue and correct

Welcome back! Start with all orderings: six factorial is seven hundred twenty. Then subtract the bad ones.

Force the link three then four: glue them into one tile.

That leaves five tiles to arrange: five factorial, one hundred twenty orderings.

Every link works the same way. Five links times one hundred twenty is six hundred.

But a row with three, four, five has two links. We subtracted it twice.

So add back every pair of links. There are ten ways to choose two of the five.

Each glued link removes one tile, even when two links share a number. That leaves four tiles.

Four factorial is twenty-four. Ten times twenty-four: add back two hundred forty.

A row with exactly three links was subtracted three times, then added back three times.

So it still counts as good, and we must subtract it again.

The pattern keeps going. Three links: ten choices, three tiles, six orders each. Subtract sixty.

Glue four links: five choices, two tiles, two orders each. Add ten.

All five links glue everything into one tile, just one row. Subtract one.

Seven hundred twenty, minus six hundred, plus two hundred forty, minus sixty, plus ten, minus one.

So the number of good orderings is…

Three hundred nine! Choice C.

## Solution 2: erase the six

Here's a second way: build up from smaller lineups. Take any good ordering of one through six.

Erase the six. Its two neighbors meet, so at most one banned link can appear.

Case one: nothing breaks. The six could go in any of six spots, except right after five.

So each good ordering of one through five gives five good orderings of six.

Case two: exactly one forbidden link shows up, because the six was splitting it.

Glue that pair into a tile: a good ordering of four tiles. And there are four pairs to choose.

So good of six is five times good of five, plus four times good of four.

The same rule works at every size. Two numbers have one good ordering, and three numbers have three.

Four numbers: three spots times three, plus two pairs times one, gives eleven.

Five numbers: four spots times eleven, plus three pairs times three, gives fifty-three.

Six numbers: five times fifty-three, plus four times eleven. That's two hundred sixty-five plus forty-four.

Three hundred nine again!

Pick this way when the numbers grow: each new size takes one quick step.

## Common traps

Now the traps. Choice A, one hundred twenty, is seven hundred twenty minus six hundred.

It stops after the first step, so the overlaps are never fixed.

Choice D, three hundred ten, forgets the last step: subtract the one row with all five links.

Choice B, two hundred sixty-five, is what you'd get from case one alone in the second solution.

It also counts the rows where no number sits in its own place. That's a different rule.

Choice E, three hundred sixty, is half of all the rows. But nothing says good and bad split evenly.

You'd also land on three hundred sixty by stopping right after adding back the pairs.

## Your turn: only odd numbers

Your turn! Now only ODD numbers have a rule: they can't be right before the number one larger.

So one then two, three then four, and five then six are banned. How many orderings avoid all three?

Pause, give it a try, and comment your answer!

*(Pause and try it: 5 s countdown)*

## Only odd numbers: the answer

Three links this time, and gluing still works: each glued link removes one tile.

Two links: three ways to choose, four tiles. All three links: one way, three tiles.

Seven hundred twenty, minus three times one hundred twenty, plus three times twenty-four, minus six.

That's seven hundred twenty, minus three hundred sixty, plus seventy-two, minus six.

Four hundred twenty-six!

## Recap

Big idea: to ban forced neighbors, glue each pair into a tile, then subtract and add back.

Write one to six on paper scraps and test a row of your own. Keep that pencil moving!
