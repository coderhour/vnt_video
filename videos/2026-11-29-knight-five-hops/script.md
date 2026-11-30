# Chess Knight, Five Moves From a Corner | AMC 8-Style Level 5

## The question

Nia's knight makes five hops from the corner. Which squares could it end on?

Hi, I'm Vantee.

A chess knight starts on a corner square of an eight by eight board.

After exactly five moves, how many different squares could it be on?

Sixteen, thirty-one, thirty-two, sixty-three, or sixty-four?

A knight moves in an L shape: two squares one way, then one square to the side.

Exactly five means we count where the knight stands right after its fifth move.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: color the board

Welcome back! Let's use the board's colors. The knight starts on a dark corner.

Any step to a side-by-side square switches the color, dark to light or light to dark.

Each knight move is three of those steps: two one way, then one the other way.

Dark, light, dark, light: an odd number of switches always flips the color.

So every move flips the knight's color. Five moves, five flips: it ends on a light square.

A dark square is out of the question. Only light squares are left.

But can the knight really reach every light square? Let's build a map of fewest moves.

The two squares one move away get a one. New squares one move from those get a two, and so on.

Look at the light squares: they only get odd numbers. One, three, or five.

The biggest number on a light square is five. Only the far corner needs six, and it's dark.

What if the knight gets to a square early, in three moves?

Hop away and hop right back. Two extra moves, same square. So three becomes five.

A one becomes a three, then a five. Every light square works in exactly five moves.

Half of the sixty-four squares are light. So the number of squares is…

Thirty-two!

## Solution 2: spread move by move

Here's a second way: shade every square the knight could be on, one move at a time.

After one move, two squares. After two moves, ten. After three moves, twenty-two.

After four moves, thirty-one dark squares: every dark one except the far corner.

Now move five. Every square has at least two knight moves, even a corner.

So each light square has at least two dark squares one knight move away.

At most one of them is the far corner, so another one is shaded. Every light square fills in!

When would you pick this one? When there are few moves, and some squares may be out of reach.

## Common traps

Sixty-four counts every square on the board. But the dark half is the wrong color after five moves.

Sixty-three counts every square except the start. The other dark squares are still the wrong color.

Thirty-one is what you'd get if you stopped one move early. Four moves cover thirty-one dark squares.

But the fifth move still has to happen, and it jumps to the light squares.

Sixteen is what you'd get if you thought five hops can't take the knight past the middle.

The bottom four rows hold sixteen light squares. But the map puts a five on the light squares in the top row.

## Your turn: a seven by seven board

Your turn! A knight starts in the corner of a seven by seven board.

After exactly seven moves, how many different squares could it be on?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Seven by seven: the answer

Seven moves is an odd number, so the knight ends on the other color.

Careful: forty-nine squares don't split evenly. All four corners share the starting color.

So the corner color has twenty-five squares, and the other color has the rest.

The fewest-moves map puts a one, three, or five on each of those. Wiggles stretch each one to seven.

Forty-nine minus twenty-five leaves…

Twenty-four squares!

## Recap

The big idea: every knight move flips the color, so the number of moves decides the color.

Then check every square of that color is in reach. Back-and-forth hops fill in extra moves.

Set up a chessboard and send a knight on a five-hop trip of your own. Happy hopping!
