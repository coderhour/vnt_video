# Pick 4 of 12 With Just One Neighbor Pair | AMC 10 Counting

## The question

Pick four numbers from one to twelve. About three in four picks have neighbors!

But how many have exactly ONE neighbor pair?

Here's the question. Take the four-element subsets of the numbers one to twelve.

How many contain exactly one pair of consecutive integers?

For example, two, three, seven, ten counts.

But two, three, four, nine does not. And two, three, seven, eight does not.

Here are your five choices.

Hi, I'm Vantee.

A four-element subset is just a pick of four different numbers. Order doesn't matter.

Two, three, four, nine fails because it hides two pairs: two with three, and three with four.

So we need one touching pair, plus two loners that touch no other picked number.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: place the pair first

Welcome back! Let's place the pair first, then find room for two loners.

Start at the left end, with the pair one and two. Three is blocked, because it touches two.

Four to twelve are free. That's nine numbers, and we choose two.

Nine times eight, over two, is thirty-six. We halve because order doesn't matter.

But the loners can't touch each other. Four with five, five with six, up to eleven with twelve: eight bad pairs.

Thirty-six minus eight is twenty-eight. The pair at the right end works the same way.

Now slide the pair to two and three. One and four are both blocked.

Eight numbers are free: five to twelve. Eight times seven, over two, is twenty-eight.

Seven of those are touching pairs. Twenty-eight minus seven is twenty-one.

The mirror pair, ten and eleven, gives twenty-one too.

Slide again, to three and four. Two and five are blocked. Eight numbers are free, in two pieces.

The left piece is just the number one. The right piece, six to twelve, has six touching pairs.

Twenty-eight minus six is twenty-two.

Next, four and five. The pieces have one touching pair and five touching pairs. That's six again!

A piece has one fewer touching pair than it has numbers. Eight numbers, two pieces: always six.

The middle pairs start at three, four, and so on, up to nine. That's seven spots, with twenty-two each.

Two times twenty-eight is fifty-six. Two times twenty-one is forty-two. Seven times twenty-two is one hundred fifty-four.

Each pick has only one pair, so nothing is counted twice. Add them up: two hundred fifty-two! Choice C.

## Solution 2: glue the pair

Here's a faster way. Glue the touching pair into one block.

Now we hold three pieces: one block and two loners.

The other eight numbers are not chosen. Line them up as eight blank tiles.

Around eight tiles there are nine gaps: seven between them, and one at each end.

Drop each piece into its own gap. Two pieces in one gap would touch and make another pair.

Choose three of the nine gaps. Nine times eight times seven, over six, is eighty-four.

We divide by six because three gaps can be picked in six orders.

Now, which piece is the block? It can be first, second, or third.

Number the tiles from one to twelve. Block first: two, three, seven, ten.

Block second: two, six, seven, ten. Block third: two, six, nine, ten. Same gaps, three different picks!

Eighty-four times three is two hundred fifty-two again!

Pick this way when chosen things must stay apart. The gaps keep them apart for you.

## Common traps

Choice A: eighty-four counts the gaps, but forgets to ask which piece is the block.

Choice B: one hundred sixty-eight is what you'd get if the block could only go first or last.

Choice E: four hundred ninety-five counts every pick of four numbers, with no rule at all.

Choice D is sneaky. Picks with no neighbors put four loners in nine gaps. That's one hundred twenty-six.

Take those away from four hundred ninety-five, and you get three hundred sixty-nine. That's about three in four!

But that's AT LEAST one pair. It also allows two, three, four, nine. We need exactly one.

## Your turn

Your turn! Ten chairs stand in a row, and you choose three of them.

Exactly one pair of your chairs must be side by side.

How many ways can you choose?

Pause the video and try the glue trick.

*(Pause and try it: 5 s countdown)*

Glue the pair. Now there are two pieces: one block and one loner.

Seven chairs are not chosen, so there are eight gaps.

Choose two gaps: eight times seven, over two, is twenty-eight.

The block can be the left piece or the right piece. Two times twenty-eight is fifty-six!

## Recap

Glue the pair into a block, and give every piece its own gap.

Then multiply by the number of places the block can take in line.

Now go hunt for touching pairs. Happy solving!
