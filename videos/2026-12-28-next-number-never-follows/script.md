# Order 1 to 6 So k+1 Never Follows k | AMC 10-Style Level 4

## The question

No number may be followed by the next one up. How many lineups of one through six work?

Hi, I'm Vantee.

Here's an AMC 10-style question. Put one, two, three, four, five, six in any order.

In how many orderings is no number k followed right away by k plus one?

For example, three followed right away by four is not allowed.

Is it one hundred twenty, three hundred, three hundred nine, three hundred ten, or three hundred sixty?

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

Take a row with three links: subtracted three times, added back three times. It's still in the count.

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

Now the traps. Every wrong choice comes from stopping the adding and subtracting too soon.

Choice A, one hundred twenty, is seven hundred twenty minus six hundred, with overlaps never fixed.

Choice E, three hundred sixty, stops after adding back two hundred forty for the pairs.

Choice B, three hundred, takes away sixty for the three-link sets, then stops.

Choice D, three hundred ten, adds ten for the four-link sets, but skips the last step.

That step takes away one row with all five links: one, two, three, four, five, six.

## Your turn: jumps of three

Your turn! Now ban a number followed right away by the number three higher.

So one then four, two then five, and three then six are banned. How many orderings avoid all three?

Pause, give it a try, and comment your answer!

*(Pause and try it: 5 s countdown)*

## Jumps of three: the answer

Only three links this time. Gluing still works, and each link removes one tile.

Force one link: three choices, one hundred twenty orders each. Subtract three hundred sixty.

Force two links: three choices, twenty-four orders each. Add back seventy-two.

Force all three links: three tiles, so six orders. Subtract six.

Seven hundred twenty, minus three hundred sixty, plus seventy-two, minus six, leaves…

Four hundred twenty-six!

## Recap

Big idea: to ban neighbors, glue each banned pair into a tile, then subtract and add back.

And keep going until every overlap is fixed. You have got this!
