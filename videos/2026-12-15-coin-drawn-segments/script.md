# 4 Dots, Coin-Flip Lines: All Connected? | AMC 10-Style Level 5

## The question

Before Alaric flips his coin, name the chance his four dots end up joined.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: four points, A, B, C and D, are marked.

Each of the six segments joining two of them is drawn with chance one over two, each on its own.

What is the probability that you can travel from any point to any other along drawn segments?

Is it one over four, three over eight, one over two, nineteen over thirty-two, or five over eight?

Alaric flips once for each segment. Heads, draw it. Tails, leave it out.

We want one connected drawing: from any dot, you can walk to every other dot.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by number of segments

Welcome back! Six segments, two ways each: two to the sixth, sixty-four equally likely drawings.

Our strategy: sort the drawings by how many segments they have.

Joining four dots takes at least three segments. So zero, one or two segments never works.

Exactly three segments: six choose three, that's twenty drawings.

When do three segments fail? Only when they make a triangle, and the fourth dot is left alone.

There are four triangles, one for each dot left out. So sixteen of the twenty work.

Now four or more segments. To split the dots apart, which segments must be missing?

One lonely dot loses its three segments. Two pairs lose the four segments between them.

Either way, at most three segments are left. So four or more segments always connect!

Four segments: fifteen ways. Five segments: six ways. All six: one way.

Sixteen plus fifteen plus six plus one: thirty-eight connected drawings out of sixty-four.

Divide top and bottom by two. The probability is

Nineteen over thirty-two!

## Solution 2: follow the piece with A

Another way: count the drawings that fall apart, then subtract.

If it falls apart, look at the piece holding A: every dot A can reach. It has one, two or three dots.

Just the point A alone: its three segments are missing. The other three are free: eight drawings.

Piece of two: three partners for A. Four outside segments missing, the last one free: six.

Piece of three: three ways to pick the dot left out. Its three segments are missing.

Those three dots must connect: four of their eight drawings do. Three times four: twelve.

Eight plus six plus twelve: twenty-six fall apart. Sixty-four minus twenty-six: thirty-eight. Same answer!

When would you pick this way? When there are more dots, and sorting by segments gets messy.

## Common traps

Now the traps. One over four is sixteen over sixty-four: only the three-segment drawings that work.

It leaves out every drawing with four or more segments, and those all connect!

One over two is what you'd get if you only threw out lonely-dot drawings: four dots, eight each.

Sixty-four minus thirty-two is thirty-two. But two pairs have no lonely dot,

and drawings with two lonely dots got thrown out more than once.

Five over eight is what you'd get if you checked only B, C and D, each lonely with chance one over eight.

One minus three over eight is five over eight. But that forgets A, and two pairs split too.

Three over eight is just twenty-four drawings: too few. Sixteen plus fifteen is already thirty-one.

## Your turn: from A to B

Your turn! Same four points, same coin flips. What's the chance you can travel from A to B?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## From A to B: the answer

Follow the piece holding A again. The trip fails when B is outside it.

Just the point A by itself: eight drawings, like before.

The point A with C, or with D: two pieces. Four segments cut, one left free: two each, so four.

The point A with C and D: four ways to connect them, and B's three segments missing. Four more.

Eight plus four plus four: sixteen fail. That leaves forty-eight over sixty-four, which is

Three over four!

## Recap

The big idea: to count the drawings that fall apart, sort them by the piece holding A.

Look at a subway map with a few lines closed, and see where you can still ride. Happy exploring!
