# Perimeter 84, Largest Tile 2 | AMC 8-Style Level 5

## The question

Same perimeter, same biggest tile. How many different rectangles can hide here?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: a rectangle has whole-number sides and a perimeter of eighty-four centimeters.

The largest square tile with a whole-number side that covers it exactly has side two centimeters.

How many such rectangles are there?

A rectangle and the same one turned sideways count only once.

The choices: three, four, five, six, or ten.

Going around, we pass each side twice. So length plus width is half of eighty-four, forty-two.

A square tile covers the rectangle exactly when its side divides both the length and the width.

So the greatest common factor of the length and the width must be exactly two.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count in tiles

Welcome back! Let's measure in tiles. Say it's x tiles by y tiles, with x the short side.

Each tile is two wide, so the real sides are two x and two y.

Those add to forty-two. So x plus y is half of that, twenty-one tiles.

Here's the catch. If x and y share a factor, a bigger tile fits.

Take three tiles by eighteen tiles. Every three by three block merges into one big tile, with side six.

Then two isn't the largest. So x and y must share no factor except one.

Let's make a list. The short side x goes from one up to ten tiles.

Past ten, we'd only repeat a rectangle turned sideways. So we have ten rows to test.

Any factor that x and y share must also divide their sum, twenty-one.

Twenty-one is three times seven. Twenty-one itself is too big, so the suspects are three and seven.

If x is a multiple of three, so is twenty-one minus x. Cross out three, six and nine.

Seven works the same way. Cross out seven.

Ten rows take away four leaves this many.

Six rectangles!

The short sides, in tiles: one, two, four, five, eight and ten. The real sides are twice as long.

## Solution 2: count, then pair up

Here's another way. Let x be any number of tiles from one to twenty, short side or long.

Cross out the multiples of three: three, six, nine, twelve, fifteen and eighteen. That's six gone.

Cross out the multiples of seven: seven and fourteen. That's two more, and neither was gone already.

Twenty take away eight leaves twelve good numbers.

But each rectangle shows up twice: five by sixteen, and sixteen by five. So we halve twelve.

Six rectangles again!

When would you pick this one? When the total is big, and listing every pair takes too long.

## Common traps

Now the traps. Choice E, ten, counts every split without checking for a common factor.

Choice B, four, is what you'd get if you counted the rows you crossed out, not the ones you kept.

Choice C, five, is what you'd get if you also crossed out one by twenty, because one divides both.

But one divides every whole number. Only a shared factor bigger than one makes a bigger tile.

Choice A, three, is what you'd get if you halved the six rows in our list.

But that list stops at ten, so each rectangle is already there just once.

## Your turn: perimeter 210

Your turn! Now the perimeter is two hundred ten, and the largest square tile has side three.

How many rectangles are there this time?

Pause the video and find the count!

*(Pause and try it: 5 s countdown)*

Half of two hundred ten is one hundred five. Divide by three: the sides add to thirty-five tiles.

Thirty-five is five times seven. So the suspects are five and seven.

In tiles, the short side runs from one to seventeen. Cross out five, ten and fifteen, then seven and fourteen.

Seventeen take away those five leaves this many.

Twelve rectangles!

## Recap

Remember: count both sides in largest tiles. Those two counts share no factor except one.

And if two numbers share a factor, that factor divides their sum too.

Next time you see a tiled floor, look for its biggest square. Bye for now!
