# AMC 8 Practice: Tiling a Square Frame of Eight Squares

## The question

Can you beat Dina? She's counting every way to tile this square frame.

Hi, I'm Vantee.

Our AMC 8-style question: a square frame is made of eight unit squares around an empty center.

We cover it with one by one tiles and one by two tiles, with no gaps or overlaps. Same-size tiles look alike.

In how many ways can this be done? Thirty-four, forty-two, forty-seven, fifty-five, or eighty-one?

The crossed-out center isn't part of the frame. Each square touches two others: a loop!

Same-size tiles look alike, so a tiling is just a choice of where the dominoes go.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: warm up on a strip

Welcome back! Loops are tricky, so let's warm up on a straight strip of squares.

A strip of one square has one tiling. A strip of two has two: two singles, or one domino.

For a longer strip, look at the last tile. It's a single square, or a domino.

A single leaves a strip one shorter. A domino leaves a strip two shorter.

So each count adds up the two counts just before it. Two plus one is three. Three plus two is five.

Then eight, thirteen, twenty-one, and thirty-four for a strip of eight.

Now back to the loop. Pick the top left corner square and ask: what covers it?

Case one: a single tile. Take it away, and the other seven squares make a straight strip.

A strip of seven has twenty-one tilings.

Case two: a domino joins the corner to the square on its right. Six squares are left, in a strip.

That's thirteen tilings.

Case three: a domino joins the corner to the square below it. Again a strip of six: thirteen more.

Every tiling is in exactly one case. Add them: twenty-one plus thirteen plus thirteen.

Forty-seven tilings! Choice C.

## Solution 2: cut the loop

Another way: snip the loop at one seam, between the top left corner and its right neighbor.

Either no tile crosses that seam, or one domino sits right across it.

No tile crossing? Then the loop opens into a straight strip of eight: thirty-four tilings.

A domino across the seam? It uses one square on each side, leaving a strip of six: thirteen tilings.

Thirty-four plus thirteen is forty-seven again.

When would you pick this one? When you want only two cases, not three.

## Common traps

Thirty-four is the trap. It treats the frame as a straight strip of eight.

But the frame is a loop. The last square touches the first, so a domino can wrap around.

Fifty-five is what you'd get if a domino across the seam left a strip of seven: thirty-four plus twenty-one.

But that domino covers a square on each side of the seam, so only six squares are left.

Eighty-one is what you'd get if you tiled each side of three squares on its own, three ways each.

Three times three times three times three is eighty-one. But each corner square sits on two sides, so it gets counted twice.

Forty-two adds eight to thirty-four: one lone domino on each of the eight seams.

But seven of those are already in the thirty-four. Only the seam we cut is new, and it brings thirteen, not one.

## Your turn: a bigger frame

Your turn! Now the frame is twelve unit squares around a two by two hole.

Same tiles, same rules. In how many ways can you tile it?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Bigger frame: the answer

Pick the top left corner again. A single tile there leaves a strip of eleven.

Keep the strip list going: fifty-five, eighty-nine, then one hundred forty-four for a strip of eleven.

A domino to the right, or one below, leaves a strip of ten: eighty-nine tilings each.

One hundred forty-four plus eighty-nine plus eighty-nine.

Three hundred twenty-two ways!

## Recap

The big idea: a loop is a strip with its ends joined.

Pick one spot, split into cases, and each case opens into a straight strip you can count.

Next time you spot a picture frame, picture the tiles going around. See you around the loop!
