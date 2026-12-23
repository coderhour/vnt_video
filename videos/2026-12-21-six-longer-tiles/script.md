# Largest Tile on an n by n + 6 Rectangle | AMC 8-Style Level 5

## The question

When is three your largest tile on a rectangle six longer than wide?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: Jerome picks a whole number n from one to fifty.

His rectangle is n by n plus six.

He covers it exactly with the largest square tile that has a whole-number side.

For how many values of n is that tile's side three? Eight, nine, sixteen, seventeen, or twenty-five?

No gaps, no overlaps: the tile's side must divide both n and n plus six.

So the largest tile is their greatest common factor, and we need exactly three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: follow the gap

Welcome back! Split the rectangle into an n by n square and a strip that's six wide.

A tile that fits evenly along n and along n plus six must fit evenly along the difference, six.

The numbers that divide six are one, two, three and six. The largest tile is always one of those!

For a tile of three, three must divide n. Then it divides n plus six too, as six is a multiple of three.

But two must not divide n. If n were even, a tile of side six would fit, and beat three.

Take n equals six: a six by twelve rectangle. Two tiles of side six cover it. Three loses.

Take n equals nine: a nine by fifteen rectangle. Neither two nor six fits along nine. Three wins!

And n equals three gives a three by nine rectangle, covered by three tiles of side three.

So n is an odd multiple of three. Start at three, and add six each time.

Three, nine, fifteen, twenty-one, twenty-seven, thirty-three, thirty-nine, forty-five.

The next odd multiple, fifty-one, is past fifty. So the number of values is…

Eight!

## Solution 2: the pattern of six

Here's another way: build a table. For each n from one to twelve, write the largest tile.

For n from one to six, the tiles are one, two, three, two, one, six.

From seven to twelve: one, two, three, two, one, six again. The pattern repeats every six!

Why? The tile only depends on which factors of six divide n, and adding six never changes that.

Each block of six has a three in exactly one spot. Fifty is eight full blocks, up to forty-eight, plus two more.

Forty-nine and fifty give tiles one and two. No extra three, so eight blocks give eight threes.

When would you pick this one? When the range is long, and a pattern does the counting.

## Common traps

Sixteen counts every multiple of three up to fifty, from three to forty-eight.

But for even ones like six, twelve or eighteen, a tile with side six fits. Three isn't the largest there.

Twenty-five counts every odd number up to fifty. But for one, five or seven, only a one by one tile fits.

Seventeen is what you'd get if you flipped the check, counting odd numbers that three does NOT divide.

Those are exactly the n where the largest tile is one, not three.

Nine is what you'd get if you divided fifty by six, got eight and a bit, and rounded up.

But the ninth odd multiple of three is fifty-one, and that's past fifty.

## Your turn: a gap of ten

Your turn! Now the rectangle is n by n plus ten, with n from one to seventy.

For how many n is the largest square tile exactly five?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Gap of ten: the answer

The tile must divide the gap, ten. So it's one, two, five or ten.

Five must divide n, but two must not. So n is an odd multiple of five.

Check one: fifteen by twenty-five. A tile of side five fits, and ten doesn't fit along fifteen.

Five, fifteen, twenty-five, thirty-five, forty-five, fifty-five, sixty-five. Seventy is even, so it's out.

That makes…

Seven!

## Recap

The big idea: any common factor of two numbers also divides their difference.

So list the factors of the gap first. The largest tile is always one of them.

Try a gap of your own tonight, and see which tiles win. Cheers, puzzlers!
