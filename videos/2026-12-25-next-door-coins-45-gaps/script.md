# Two Coins, 45 Prices You Can't Pay | AMC 10 Number Theory

## The question

This machine takes only four-cent and five-cent coins.

Exactly eleven cents? You can never pay it!

Coins come in a cents and a plus one cents. The size a is a whole number bigger than one.

Exactly forty-five positive amounts can NOT be paid.

What is the largest amount that can't be paid?

Choices: forty-five, seventy-nine, eighty-nine, ninety, or one hundred nine.

Hi, I'm Vantee.

The two coins are next-door neighbors, like four and five. But we don't know which neighbors.

You can use as many of each coin as you like. Still, forty-five amounts can't be made.

We want the very last one of those.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Watch the gaps shrink

Let's try one small case first: our gumball coins, four and five.

One coin pays four or five.

Two coins pay eight, nine or ten. Each time you swap a four for a five, you pay one cent more.

Three coins pay twelve to fifteen. Four coins pay sixteen to twenty.

Which amounts are missing? One, two and three. Then six and seven. Then eleven.

Three missing, then two, then one. Each gap is one shorter!

Why does that happen? One more coin means one more swap. So each block is one amount longer.

But each block starts the same distance after the last: the letter a.

The block grows by one, so the gap after it shrinks by one.

The first gap runs from one up to a minus one. That's a minus one amounts.

So the gaps count down from a minus one, all the way to one.

All the gaps together make forty-five. So let's add up from one: one, three, six, ten, fifteen.

Twenty-one, twenty-eight, thirty-six, forty-five! The last number we added was nine.

So a minus one is nine, and a is ten. The coins are ten cents and eleven cents!

Now find the last gap. There are nine gaps, and the first one sits just before the one-coin block.

So the ninth gap sits just before the nine-coin block.

Eight coins pay eighty to eighty-eight. Nine coins pay ninety to ninety-nine.

Ten coins start at one hundred. From there on, the blocks touch or overlap, so no more gaps.

So the last amount we can't pay is eighty-nine. That's choice C!

## Solution 2: Two staircases

Here's a second way, with a picture. For four and five, write the amounts in rows of four.

Paint the ones we can pay green. Zero is green too, because it takes no coins.

The green squares make a staircase: one, two, three.

The red squares make one too: three, two, one. Give it a half turn, and it matches the green one!

So six red and six green make twelve squares, numbered zero to eleven. The last one is red!

With any next-door coins, use rows whose length is the letter a. Each new row has one more green and one less red.

Stop at the row with one red left. That red square is the last gap.

Our question has forty-five red squares. The staircases match, so there are forty-five green ones too.

That's ninety squares. Start counting at zero, and the last one is eighty-nine!

The McNugget formula agrees: ten times eleven, minus ten, minus eleven, is eighty-nine.

When would you pick the staircases? When you know how many amounts are missing, but not the coins.

## Common traps

Now the traps. Choice A, forty-five, is HOW MANY amounts are missing. We want the largest one.

Choice B, seventy-nine, can't be paid either. But it's in the gap before the last one.

Choice D, ninety, is what you'd get if you forgot to start at zero. But nine tens pay ninety.

Choice E, one hundred nine, is ten times eleven, minus one. But nine elevens and one ten pay it!

## Your turn: a variant

Your turn! Now there are three coins: size a, size a plus one, and size a plus two.

Exactly sixteen positive amounts can't be paid. What's the largest one?

Think about how fast the gaps shrink now. Pause and give it a go!

*(Pause and try it: 5 s countdown)*

One coin pays three amounts in a row. Two coins pay five. Each new coin adds two more.

So now the gaps shrink by two. They still start at a minus one.

Even gaps would add to two, six, twelve, then twenty. That skips sixteen.

Odd gaps work: one plus three plus five plus seven is sixteen!

So the size a, minus one, is seven. The coins are eight, nine and ten.

Three coins pay twenty-four to thirty. Four coins start at thirty-two, and the gaps are over.

So the largest amount we can't pay is thirty-one!

## Recap

Here's the big idea. With next-door coins, each gap is one shorter than the gap before.

Add up the gaps to find the coins. Then hunt for the gap with just one amount in it.

See you at the next one!
