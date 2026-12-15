# Seven Cards, One Sliding Move | AMC 10-Style Level 5

## The question

Dashiell's card game has just one move: slide a card past the next two.

Hi, I'm Vantee.

In this AMC 10-style puzzle, seven cards numbered one to seven lie in a row, in order.

A move takes three cards side by side and slides the first one to the right of the other two.

So one, two, three would become two, three, one.

How many different orders can be reached, counting the starting order?

Three hundred sixty, seven hundred twenty, one thousand two hundred sixty, two thousand five hundred twenty, or five thousand forty?

We can make as many moves as we like, anywhere in the row. Which orders could ever show up?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: try smaller rows

Welcome back! Let's shrink the puzzle to three cards: one, two, three.

One move gives two, three, one. Another gives three, one, two. A third move brings us home.

Three cards have six orders, but we only reach three. Half!

Four cards have twenty-four orders. Try every move, and you reach exactly twelve. Half again!

So for seven cards, take half of seven factorial, five thousand forty. That's…

Two thousand five hundred twenty!

But a pattern is only a guess. Let's prove it.

## Solution 2: count the wrong pairs

Count the pairs in the wrong order: a bigger card left of a smaller one. At the start, zero.

Make one move: three, four, five becomes four, five, three.

Card three jumped over four and five, so those two pairs flipped. Every other pair keeps its order.

So each move changes the count by two, zero, or minus two. It starts at zero, so it stays even!

Now swap the first two cards of any order. Only that pair flips, so even and odd trade places.

That pairs up all the orders. Exactly half are even: at most two thousand five hundred twenty.

## Can we reach them all?

Can we reach every even one? Move any three neighbors, and the middle card steps one spot left.

Two moves on the last three cards hop the last card two spots left.

So any card can walk into spot one. Then fill spot two the same way, and so on.

Up to spot five, there are always three free spots to work in.

That's seven choices for spot one, then six, five, four and three. The last two cards are forced.

We can reach at least that many, and at most that many. So the answer is exactly…

Two thousand five hundred twenty, choice D!

When would you pick this one? When moves scramble everything, count what they can't change.

## Common traps

Five thousand forty counts every order of the seven cards.

But one swap of two neighbors makes one wrong pair. That's odd, so it can never be reached.

One thousand two hundred sixty? That's what you'd get if you halved twice. But every even order is reachable.

Seven hundred twenty? That's what you'd get if you thought card one could never leave spot one.

But one move on the first three cards sends it right away: two, three, one.

Three hundred sixty? That's what you'd get if you kept card one stuck and also halved. Too small again.

## Your turn: five cards

Your turn! Five cards numbered one to five lie in a row, in order.

Now a move takes three neighbors and slides the last one to the front.

So one, two, three becomes three, one, two.

How many orders can be reached?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Five cards: the answer

The last card jumps over two cards, so again two pairs flip. The count stays even.

Five factorial is one hundred twenty, and only the even half can show up.

Two new moves make one old move, so the build still works: five times four times three. That's…

Sixty!

## Recap

The big idea: find a count that every move changes by an even amount, like the wrong pairs.

It splits the orders into two halves, and the moves can never cross between them.

Lay seven cards on the table tonight, and see how far one slide can take you. Happy sliding!
