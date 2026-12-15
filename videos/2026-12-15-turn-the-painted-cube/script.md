# Turn the Painted Cube

## The question

Paint a cube with four colors. The tempting answer is six.

It's wrong, and here's the trap.

Hi, I'm Vantee.

In this AMC 10-style puzzle, each face of a cube gets one of four colors.

Faces that share an edge must be different colors. Not every color has to be used.

Two cubes count as the same if you can turn one to look like the other.

How many different cubes are there? Four, six, ten, fifteen, or thirty?

So touching faces never match, and some colors may sit out.

And turning is free. Cubes that turn into each other count only once.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by colors used

Welcome back! Every face touches four others. The one it doesn't touch is its opposite face.

So only opposite faces may share a color: top and bottom, front and back, left and right.

And two different pairs never share a color. Every face of one pair touches both faces of another.

Now look at one corner. Three faces meet there, and they all touch. Three different colors!

So every cube uses three colors or all four. Let's count those two cases.

Case one: exactly three colors. Each color covers at most one opposite pair.

Three colors for three pairs, so every pair is matched, one color each.

Say blue on top and bottom, yellow front and back, pink left and right.

Put those colors on the pairs any other way, and it's just this cube, turned.

So the cube depends only on which three colors we use. Leave one out: four ways.

Case two: all four colors. A matched pair uses one color. A split pair uses two.

Three matched pairs use three colors. Two split pairs need five. So exactly one pair splits.

Say pink and orange split the top and bottom. Blue and yellow cover the other two pairs.

Swap pink and orange? A half turn flips the cube over. Same cube.

Swap blue and yellow? A quarter turn does that. Same cube again.

So only the two split colors matter. Four colors, pick two: six ways.

Add the two cases: four plus six makes…

Ten! Choice C.

## Solution 2: count, then divide

Here's another way. First, pretend the cube can't turn, and count paint jobs.

Three colors: four choices for the top, three for the front, two for the sides. Twenty-four.

Four colors: pick the split pair, three ways. Then four slots: its two faces, and the two matched pairs. Four times three times two times one. Seventy-two.

Now, how many looks does one three-color cube have? Pick the color on top: three ways.

Then the color in front: two ways. Three times two is six looks.

So twenty-four over six is four cubes.

A four-color cube: pink can face any of six directions, and orange goes opposite.

Then blue covers one of the two other pairs: two ways. Six times two is twelve looks.

Seventy-two over twelve is six. Four plus six is ten again!

Dividing works only if every cube in a group has the same number of looks. So keep the groups apart.

When would you pick this one? When counting without turning is quick.

## Common traps

Six is the trap from the start. It counts only the cubes that use all four colors.

But not every color has to be used. The four three-color cubes are missing.

Four is the opposite slip: only the three-color cubes, without the six four-color ones.

So always ask: how many colors can a cube use? Here, three or four.

Fifteen is what you'd get with one cube for every set of colors: four plus six plus four plus one.

One or two colors can't work, since a corner needs three. And four colors make six cubes, not one.

Thirty is what you'd get if you never turned the three-color cubes: twenty-four, plus six.

But those twenty-four paint jobs are only four cubes, each seen six ways.

## Your turn: five colors

Your turn! Same rules, same turning, but now there are five colors.

How many different cubes can you make now?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Five colors: the answer

Three colors: pick three of the five. That's ten cubes.

Four colors: leave one out, five ways. Then the two split colors, six ways. Five times six, thirty.

Five colors is new: two pairs split and one pair matches. Two plus two plus one is five.

Pick the matched color: five ways. Pair up the other four: a partner for the first, three ways.

Each choice is one cube: turns can swap colors inside a split pair, or swap two pairs. Fifteen.

Ten plus thirty plus fifteen makes…

Fifty-five!

## Recap

The big idea: sort the cubes by how many colors they use.

Then count only what turns can't change, like which colors share a pair.

Now go try the variant again without me!
