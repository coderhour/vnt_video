# Never k Then k+1: Orderings of 1 to 6 | AMC 10-Style Level 5

## The question

Could you count Marguerite's card lineups that never step up by one?

Hi, I'm Vantee.

Here's an AMC 10-style question. Put one, two, three, four, five, six in any order.

How many orderings have no place where a number k is immediately followed by k plus one?

For example, one, three, four, two, six, five is not allowed, because three is followed by four.

Is it three hundred nine, three hundred sixty, four hundred eleven, six hundred, or seven hundred twenty?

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

The pattern keeps going. Three links: ten choices, three tiles, six orders each. Subtract sixty.

Glue four links: five choices, two tiles, two orders each. Add ten.

All five links glue everything into one tile, just one row. Subtract one.

Seven hundred twenty, minus six hundred, plus two hundred forty, minus sixty, plus ten, minus one.

So the number of good orderings is…

Three hundred nine! Choice A.

## Solution 2: erase the six

Here's a second way: build up from smaller lineups. Take any good ordering of one through six.

Erase the six. Its two neighbors meet, so at most one banned link can appear.

Case one: nothing breaks. The six could go in any of six spots, except right after five.

So each good ordering of one through five gives five good orderings of six.

Case two: exactly one banned link appears, and the six was splitting it.

Glue that pair into a tile: a good ordering of four tiles. And there are four pairs to choose.

So good of six is five times good of five, plus four times good of four.

The same rule works at every size. Two numbers have one good ordering, and three numbers have three.

Four numbers: three spots times three, plus two pairs times one, gives eleven.

Five numbers: four spots times eleven, plus three pairs times three, gives fifty-three.

Six numbers: five times fifty-three, plus four times eleven. That's two hundred sixty-five plus forty-four.

Three hundred nine again!

Pick this way when the numbers grow: each new size takes one quick step.

## Common traps

Now the traps. Choice E, seven hundred twenty, counts every ordering, forbidden links and all.

Choice D, six hundred, is only five times one hundred twenty, with overlaps never fixed.

Choice B, three hundred sixty, stops after adding back pairs: seven hundred twenty, minus six hundred, plus two hundred forty.

Choice C, four hundred eleven, counts the opposite: rows that DO have a forbidden link.

## Your turn: jumps of two

Your turn! Now ban a number immediately followed by the number two higher.

So one then three, two then four, three then five, and four then six are banned. How many orderings avoid all four?

Pause, give it a try, and comment your answer!

*(Pause and try it: 5 s countdown)*

## Jumps of two: the answer

Four links now. Gluing still works: one, three, five can form one tile, and each link removes one tile.

Seven hundred twenty, minus four times one hundred twenty, plus six times twenty-four, minus four times six, plus two.

Three hundred sixty-two!

## Recap

Big idea: to ban forced neighbors, glue each pair into a tile, then subtract and add back.

Deal a few cards tonight and hunt for a number followed by the next one up. Until we meet again!
