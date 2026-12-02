# Frog Zigzag: How Many Land Below -10? | AMC 8-Style Level 5

## The question

Pip makes forty zigzag hops. Guess: how many land below minus ten?

Hi, I'm Vantee.

Here's an AMC 8-style puzzle. A frog starts at zero on a number line.

On jump number n, it moves n units: right on odd jumps, left on even jumps.

So it goes to one, then minus one, then two, and so on.

Of its first forty jumps, how many land on a number less than minus ten? Nine, ten, eleven, nineteen, or twenty?

So we follow where the frog lands after every jump, and check each landing spot.

Less than minus ten means farther left than minus ten. Landing right on minus ten is not less.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: jumps in pairs

Welcome back! Let's make a table: the jump number, and where the frog lands.

Jump one: right one, to one. Jump two: left two, to minus one.

Jump three: right three, to two. Jump four: left four, to minus two.

Jump five lands on three. Jump six lands on minus three. Spot the pattern?

Pair up the jumps: right, then left and one longer. Each pair moves the frog one step left.

So after an even jump, the frog sits at minus half the jump number. Jump six: minus three.

After an odd jump? It just leaped right, past zero, so it always lands on a positive number.

So only the even jumps can land below minus ten.

Jump twenty lands on minus ten. That's not less than minus ten, so it doesn't count.

Jump twenty-two lands on minus eleven. That's the first one below!

Then twenty-four, twenty-six, and so on, up to jump forty, which lands on minus twenty.

So the landings are minus eleven, minus twelve, all the way to minus twenty. Count them up.

The number of jumps below minus ten is

Ten! That's choice B.

## Solution 2: count landing spots

Here's a faster picture. Mark every spot the frog lands on, all forty of them.

The odd jumps land on one, two, three, all the way up to twenty.

The even jumps land on minus one, minus two, all the way down to minus twenty.

Each spot gets hit exactly once! So just count the spots from minus eleven to minus twenty.

Twenty spots on the left side. Take away the ten from minus one to minus ten: ten again!

When would you pick this one? When each spot gets hit just once, count spots instead of jumps.

## Common traps

Choice C, eleven, includes jump twenty by mistake. But jump twenty lands right on minus ten, which isn't less.

Choice E, twenty, counts every even jump. But the first ten even jumps only reach minus one to minus ten.

Nineteen? That's what you'd get if you counted every jump from twenty-two to forty, odd ones too.

But the odd jumps land on positive numbers, way over on the right.

Nine? That's what you'd get if you took forty minus twenty-two, eighteen, then halved it and stopped.

Dividing by two counts the gaps between the jumps. Add one more for jump twenty-two itself.

## Your turn: fifty jumps

Your turn! Same frog, same rules, but now it makes fifty jumps.

How many of its first fifty jumps land on a number greater than seven?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Fifty jumps: the answer

Remember, the even jumps all land on negative numbers, so only odd jumps can work.

Jump one lands on one, jump three on two, jump five on three. Add one to the jump number, then halve it.

Jump thirteen lands exactly on seven, so it doesn't count. Jump fifteen lands on eight.

The last odd jump is forty-nine, landing on twenty-five. So we count the spots from eight to twenty-five.

Spots one to twenty-five, take away the seven up to seven. Twenty-five minus seven gives

Eighteen jumps!

## Recap

The big idea: take a zigzag in pairs of jumps, and a simple pattern pops out.

Then check the edge: less than minus ten leaves out a landing right on minus ten.

Next time a pattern zigzags, pair up the steps. Leap on over to the next puzzle!
