# How Apps Pick Your Next Song | The Math Behind AI

## Which song is closer?

You loved this song. Which song should the app play next?

Apps can put songs on a map. Song B is farther away, and C is six steps.

So C is closer, right? Not so fast!

Hi, I'm Vantee.

Today, you'll measure closeness two different ways, by hand, and watch the answer flip.

## Songs on a map

Last time, we put words on a map, and close meant similar.

Songs can go on a map too. Today's big question: how do we measure close?

Going across: how energetic a song is, from zero, very calm, to ten, full of energy.

Going up: how happy it sounds, from zero, sad, to ten, very happy.

You liked Song A. It sits at two across, three up.

Song B is at five across, seven up. Song C is at eight across, three up.

This map is tiny and made up. In our version, the app plays the closest song.

## Walking distance

First way: walk along the grid lines, like walking city blocks.

From A to C, go across from two to eight. Eight minus two is six steps.

Up? Both songs are at three, so it's zero steps up.

Six plus zero: the walking distance to C is six.

Your turn! What's the walking distance from A to B?

Pause and count the steps, then comment your answer!

*(Pause and try it: 5 s countdown)*

Across: five minus two is three steps.

Up: seven minus three is four steps.

Three plus four is seven. Six beats seven, so by walking, Song C wins.

## Straight-line distance

But a bird doesn't walk along the blocks. It flies in a straight line.

Song C is on the same row as A, so the straight line to it is still six.

The line to B cuts the corner, so it's shorter than seven. But how much?

The across and up paths meet at a square corner. That makes a right triangle.

## Squares on the sides

Here's the trick: build a square on each side of the triangle.

The square on the three-step side holds three times three: nine small squares.

The square on the four-step side holds four times four: sixteen.

Now the big square on the slanted side. It holds nine plus sixteen: twenty-five!

Its side times itself is twenty-five. Five times five is twenty-five, so it's five!

This works for every right triangle. It's called the Pythagorean theorem.

## The answer flips

So, which song is closer? Walking, C is six and B is seven.

But in a straight line, B is five and C is six. Now B wins!

Same songs, same map. Only the way we measured changed.

Choosing how to measure close is part of an AI engineer's job.

## Try the trick

Your turn! Two songs are six across and eight up apart.

What's the straight-line distance? Pause and build the squares, then comment your answer!

*(Pause and try it: 5 s countdown)*

Six times six is thirty-six. Eight times eight is sixty-four.

Add them: thirty-six plus sixty-four is one hundred.

Ten times ten is one hundred, so the straight line is ten.

Not fourteen! Six plus eight is the walking distance.

## More directions

Real songs need more than two numbers. Let's add a third: how loud a song is.

Now the map becomes a box, and every song floats inside it.

Say two songs differ by two, three and six.

Square each one: four, nine and thirty-six. Add them up: forty-nine.

Seven times seven is forty-nine, so they're seven apart. Same trick, one more square!

Real apps describe each song with many more numbers than three.

Nobody can draw that map. But the computer still squares and adds, number by number.

That's one way to measure close. Engineers have other ways too, and test which works best.

## Where it breaks

Here's a problem. What if the app only ever plays the closest song?

You'd hear the same kind of song, again and again.

So a good song picker can also mix in something a bit farther away: something new.

## The math you used

Look at all the math you just used.

Coordinates, to put songs on a map. Subtracting, to count steps across and up.

Adding, for walking distance. Squares and the Pythagorean theorem, for straight lines.

It's the same math from your math class, and it can pick your next song.

## Last video's challenge

Before we wrap up: last video's challenge!

From big to small: zero across, and one minus nine is negative eight. So, eight down.

Same move from tall: six plus zero is six, eight minus eight is zero. We land at six, zero.

A is just the move. C moves the wrong number. D goes up. E is just small. The answer is B!

## Your challenge

Now here's your challenge!

Songs get three numbers: energy, happiness and loudness. Song P is at one, two, one, and Song Q is at three, eight, ten. How far apart are they in a straight line? A, nine. B, eleven. C, seventeen. D, eighty-one. Or E, one hundred twenty-one.

Comment your letter below. I'll reveal the answer in the next video!

## The big idea

So how does an app find a song like yours? It measures distance on a map.

Next time, meet the tiny decider inside an AI. Keep measuring!
