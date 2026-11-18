# AMC 10 Core Formula: Geometric Probability

## The formula

A dart lands at random on this board. The inner square is half as wide. So, a one-half chance? NO!

It's one quarter. I'm Vantee. Let's see why area counts.

## What it says

Picking a point at random shows up again and again on the AMC 10.

At random means two things: the point lands on the board, and every spot is equally likely.

Then the chance of winning is the favorable area over the total area.

Favorable is where you win. Total is everywhere the point can land.

Check our board: the big square is four by four, sixteen. The inner one is two by two, four.

Four over sixteen is one quarter. Half as wide, but only a quarter of the area!

On a segment, it works the same way with lengths.

## Why it's true

Why is it true? Cut the board into sixteen equal little squares.

They're all the same size, and no spot is luckier. So each one gets an equal share: one over sixteen.

Shade any six of them. The chance is six over sixteen: six little squares, out of sixteen.

And that's just the shaded area over the total area!

A curvy region? Cut finer and count the tiny squares inside.

The finer the cut, the closer the count gets to the area.

So the formula isn't magic. Equal pieces get equal chances, and area just counts the pieces.

Now the AMC 10 power move. Pick two random numbers, x and y, each from zero to one.

Together they make one point, with x across and y up, inside a one by one square.

Cut the square ten by ten. x picks a column and y picks a row, separately, each one equally likely.

So all one hundred cells are equally likely. Two random numbers are just one dart at a square!

## Example 1: the edge frame

Example one. A point is chosen at random inside a square with side ten.

What's the chance it lands within three units of a side?

Which formula? Favorable area over total area. The total is ten times ten: one hundred.

The favorable part is a frame around the edge. That's awkward, so let's find the middle instead.

Points more than three from every side form a square. Its side is ten minus three minus three: four.

The middle has area sixteen. So the frame is one hundred minus sixteen: eighty-four.

Eighty-four over one hundred is twenty-one over twenty-five!

## Example 2: closer to which point?

Example two is AMC 10-style. A point is picked at random inside the square

with corners zero zero, four zero, four four, and zero four.

What's the chance it's closer to zero zero than to three, four?

Choices: three over eight, thirteen over thirty-two, one half, nineteen over thirty-two, or five over eight.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

The total area is four times four: sixteen. Now, where is it closer to zero zero?

The border is the perpendicular bisector. Every point on it is equally far from both points.

It crosses the segment at its middle, the point one and a half, two, at a right angle.

The segment goes three across and four up. Turn it a right angle: four across, three down.

So from the middle, every one step across moves the line three fourths of a step down.

Left to the edge is one and a half across: up nine over eight. Two plus nine over eight is twenty-five over eight.

Right to the edge is two and a half across: down fifteen over eight. Two minus fifteen over eight is one over eight.

Below the line is a trapezoid of width four, with sides twenty-five over eight and one over eight.

The average side is thirteen over eight. Times four, thirteen halves. Over sixteen: thirteen over thirty-two!

Nineteen over thirty-two is the far side. One half needs the line to pass through the center, and it misses it.

Three over eight uses a line from zero three to four zero: right tilt, wrong spot. Five over eight is its far side.

## Example 3: will they meet?

Example three is a challenge. Anna and Ben each arrive at a cafe at a random time between six o'clock and seven o'clock.

Anna waits up to ten minutes for Ben. Ben waits up to twenty minutes for Anna.

What's the chance they meet?

Choices: eleven over thirty-six, thirty-one over seventy-two, seven over sixteen, five over nine, or forty-one over seventy-two.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

No shape at all! But two random times are two random numbers. That's a dart landing on a square.

Let a be Anna's minutes after six o'clock, and b be Ben's.

The point a, b lands in a sixty by sixty square, area three thousand six hundred.

If Anna comes first, Ben must come within ten minutes. They miss when b is more than a plus ten.

The misses form a triangle with legs sixty minus ten, fifty. Half of fifty times fifty is one thousand two hundred fifty.

If Ben comes first, Anna must come within twenty.

Those misses form another triangle, with legs sixty minus twenty, forty: eight hundred.

The misses total two thousand fifty. So they meet on three thousand six hundred minus two thousand fifty: one thousand five hundred fifty.

One thousand five hundred fifty over three thousand six hundred is thirty-one over seventy-two!

Forty-one over seventy-two is the chance they miss. Eleven over thirty-six treats both as waiting ten minutes.

Five over nine treats both as waiting twenty minutes. Seven over sixteen treats both as waiting fifteen, the average.

## Common traps

Trap one: overlapping strips. In example one, four edge strips of three by ten make one hundred twenty.

That's more than the whole board! The corners got counted twice. That's why we found the middle.

Trap two: the wrong total. Pick x from zero to four, and y from zero to two.

The board is a four by two rectangle, area eight. The part where x is less than y is a triangle of area two.

So the chance is two over eight, one quarter. If you drew a four by four square, you'd get one half.

Trap three: parts outside the board.

What's the chance of landing within one unit of a corner of a four by four square?

Not four whole circles! Only quarter circles fit inside. Four of them make one circle: pi over sixteen.

## Pro tips

Pro tip: when the favorable part is awkward, find the misses and subtract.

And pick handy units.

In ten-minute blocks, the cafe square is just six by six, and the areas get small and friendly.

## Last video's challenge

Before we wrap up: last video's challenge!

Score each pair of neighbors. Around a round table, ten people make ten pairs, not nine.

Each pair is heads and heads with chance one half times one half: one over four.

Add the chances: ten times one over four is five over two. The answer is B!

## Your challenge

Now here's your challenge!

A number x is picked at random from zero to two, and a number y from zero to three. What's the probability that x plus y is less than three? A, one third. B, one half. C, two thirds. D, three quarters. Or E, seven eighths.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up: probability is favorable area over total area, when every spot is equally likely.

Two random numbers make one random point. Edge frame, closer point, cafe meeting.

Draw the region, then divide. Aim true, and see you next time!
