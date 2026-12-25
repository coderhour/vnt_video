# Random City Walk: How Many Turns? | AMC 10 Expected Value

## The question

Your friend lives six blocks east and four north.

On a random shortest route, how many turns, on average?

A path from the point zero, zero to the point six, four is chosen at random.

Each step moves one unit right or one unit up, and all such paths are equally likely.

A turn is a place where an up step follows a right step, or a right step follows an up step.

What is the expected number of turns?

Choice A: twelve over five. Choice B: one hundred eight over twenty-five. Choice C: twenty-four over five.

Choice D: sixteen over three. Choice E: forty-eight over five.

Hi, I'm Vantee.

The expected number means the average, taken over all the paths.

This path changes direction three times, so it has three turns.

Some paths have only one turn, and some have as many as eight.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Nine Checkpoints

Let's warm up on a tiny map: two steps right and one step up.

There are only three paths. They have one turn, two turns, and one turn.

That's four turns in three paths, so the average is four over three.

Now let's count by place. Three steps have two checkpoints, where one step meets the next.

Two of the three paths turn at the first checkpoint, and two of the three turn at the second.

Add the chances: two over three plus two over three is four over three again!

So here's our plan: find the chance of a turn at each checkpoint, then add.

Back to the big map. Every path has six right steps and four up steps, ten in all.

Let's write them on cards, six that say right and four that say up. Shuffle, then walk in that order.

Every path is equally likely to come out, just as the question says.

Ten steps in a row meet at nine checkpoints.

Look at the first checkpoint. Which first two cards in the row make a turn?

Say it's right, then up. The first card says right with chance six over ten.

Now nine cards are left, and four of them say up. So that's times four over nine: twenty-four over ninety.

Up, then right is four over ten times six over nine. That's twenty-four over ninety too.

Add them: forty-eight over ninety. Divide the top and bottom by six, and it's eight over fifteen.

What about the other checkpoints? A shuffled deck has no favorite places.

Any two cards side by side are two random cards from the deck. So the chance is the same everywhere.

A turn here can change the chance of a turn there. But averages still add, just like on the tiny map.

Nine checkpoints times eight over fifteen is seventy-two over fifteen.

Divide the top and bottom by three. The answer is twenty-four over five, choice C!

So on average, you make a little less than five turns.

## Solution 2: Pair Up the Cards

Here's a clever way. Number the cards, so that every card is different.

A turn is a right card side by side with an up card.

Pick one of each, like right two and up three. What's the chance that they land side by side?

Ten places make ten times nine, divided by two, or forty-five pairs of places.

Only nine of those pairs are side by side. So the chance is nine over forty-five, or one over five.

How many ways can we pick one of each? Six right cards times four up cards is twenty-four pairs.

On average, each pair adds one over five of a turn. Twenty-four times one over five is twenty-four over five. It matches!

When would you pick this one? When you're counting neighbors in a shuffled row.

## Common traps

Choice A, twelve over five, is what you'd get from right-then-up only. Up-then-right is a turn too!

Choice B, one hundred eight over twenty-five, is what you'd get if the second step also had ten cards.

But the first card is already gone, so only nine are left.

Choice D, sixteen over three, is what you'd get with ten checkpoints. Ten steps have only nine.

Choice E, forty-eight over five, is double the answer. It's more than nine, so it can't be an average here!

## Your turn: a variant

Your turn! Five red beads and three blue beads are put in a row in random order.

What is the expected number of places where two neighboring beads have different colors?

Pause the video and use the way you like best!

*(Pause and try it: 5 s countdown)*

Eight beads in a row have seven places where two beads meet.

Red, then blue is five over eight times three over seven. That's fifteen over fifty-six.

Blue, then red is the same. Together, that's thirty over fifty-six, or fifteen over twenty-eight.

Seven places times fifteen over twenty-eight is fifteen over four. That's the answer!

## Recap

To find an average count, find the chance at each place, then add them up.

It works even when the places affect each other.

See you at the next one!
