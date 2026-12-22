# How Many Ways to Tile a 2×7 Board?

## The question

Two by four has seven coverings. Two by five has fifteen!

So how many for two by seven?

A two by seven board is covered by one by two tiles and one by three tiles.

There are no gaps and no overlaps, and tiles may be turned. In how many ways can it be covered?

Choice A: twenty-one. B: fifty-one. C: fifty-six. D: sixty. E: sixty-four.

Hi, I'm Vantee.

Every square gets covered, and each tile can lie flat or stand up.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Upright tiles are walls

The board is only two squares tall, so a one by three tile must lie flat.

A one by two tile can stand up and fill a whole column, like a wall.

Nothing crosses a wall. Between walls, every tile lies flat inside one row.

So the top row and the bottom row get filled separately.

Let's make a list: ways to fill one row with pieces of two and three.

Length zero: one way, nothing to fill. Length one: no way at all.

Lengths two, three and four: one way each. Lengths five and six: two ways each.

Length seven: three ways, with the three first, in the middle, or last.

Two rows multiply, so stretches of two to seven have one, one, one, four, four and nine ways.

## Solution 1: count the walls

Now sort the coverings by how many walls they have.

No walls: one stretch of seven, so three times three. Nine ways.

One wall: six and zero, or zero and six, give four ways each.

Then two and four, three and three, four and two: one each. Eleven.

One and five fails both ways: a stretch of one can't be filled.

Two walls: the stretches add to five. Five, zero, zero, in three orders: twelve.

Two, three, zero: six orders, six more. That's eighteen.

Three walls: one four in four places, or two twos in six ways. Ten.

Four walls: one three in five places. Five walls: one two in six places.

Six walls leave a single square: impossible. Seven walls: one way.

Nine plus eleven plus eighteen plus ten plus five plus six plus one.

That makes sixty. The answer is D!

## Solution 2: build it up

Here's a faster way: build up from small boards.

Find the FIRST wall. Before it, a stretch. After it, a smaller board.

Each place for that wall gives stretch ways times smaller-board ways.

Small boards first: widths one to four give one, two, four and seven.

A board five wide gives fifteen, our opening fact. Six wide gives thirty.

Now seven columns. With no wall at all: nine.

First wall in column one: the rest is two by six. Thirty.

Column two leaves a stretch of one: zero.

Columns three, four and five give seven, four and two.

Columns six and seven give four each. An empty rest counts as one way.

Nine, thirty, seven, four, two, four and four make sixty again!

When would you pick this one? For long boards, such as a two by ten board.

## Common traps

Choice A, twenty-one, counts the one by two tiles alone.

Choice B, fifty-one, leaves out the nine coverings with no wall.

Choice C, fifty-six, is what you'd get if you missed four mixed coverings:

one wall at an end, one row three plus three, the other two plus two plus two.

Choice E, sixty-four, is what you'd get by trusting one, two, four and doubling.

But four columns already break that pattern: seven, not eight.

## Your turn: a variant

Your turn! A two by five board, with one by two and one by four tiles. Tiles may be turned.

How many coverings? Use the walls.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Rows now use twos and fours, so every stretch has an even length.

Five is odd, so the number of walls must be odd.

A row of four is two plus two, or one four. So a four-stretch has four ways.

One wall: four and zero, or zero and four, give four each. Two and two adds one. Nine.

Three walls: one two in four places. Four ways. Five walls: one way.

Nine plus four plus one: fourteen!

## Recap

Upright tiles cut the board into parts.

Multiply inside each part, then add over where the cuts fall.

See you at the next one!
