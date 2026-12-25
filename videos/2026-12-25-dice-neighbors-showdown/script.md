# Roll 3 Dice: Neighbors or No Neighbors? | AMC 10 Probability

## The question

Roll three dice. Will two of them be neighbors, like three and four?

Which is more likely? Guess now!

Three fair six-sided dice are rolled.

What is the probability that some two of the dice show numbers that differ by exactly one?

Choice A: five over twelve. Choice B: one over two. Choice C: five over nine.

Choice D: seven over twelve. Choice E: twenty-five over thirty-six.

Hi, I'm Vantee.

Let's call two numbers neighbors if they differ by one. Six and one are NOT neighbors.

We want at least one neighbor pair somewhere among the three dice.

There are six times six times six, two hundred sixteen equally likely rolls.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count the Quiet Rolls

Neighbors can show up in lots of ways. So let's count the opposite.

Call a roll quiet if no two dice are neighbors. We'll count those, then subtract.

Let's sort the quiet rolls by how many different numbers they show: one, two, or three.

Case one: all three dice match, like five, five, five. That's six quiet rolls.

Case two: exactly two different numbers. Six numbers make fifteen pairs.

Five of those pairs are neighbors: one-two, two-three, three-four, four-five, and five-six.

Cross them out, and ten quiet pairs are left.

Take the pair two and five. Each die picks one of them: two times two times two, eight rolls.

But all twos and all fives show just one number. Remove them, and six rolls are left.

Ten pairs, six rolls each: sixty quiet rolls.

Case three: three different numbers, with no neighbors. Let's make a list.

Start with one, then three: the last can be five or six. With one, then four, it must be six.

Start with two, and only two, four, six fits. Start any higher, and we run out of room.

Each trio can land on the dice in three times two times one, six orders. Four trios: twenty-four rolls.

Add the cases: six plus sixty plus twenty-four is ninety quiet rolls.

The rolls with neighbors are the rest: two hundred sixteen minus ninety is one hundred twenty-six.

Take one hundred twenty-six over two hundred sixteen, and divide the top and bottom by eighteen.

The answer is seven over twelve, choice D! Neighbors are more likely.

## Solution 2: Count Neighbors Directly

Can we count the rolls with neighbors directly? Color the dice red, blue, and green.

When are red and blue neighbors? There are five neighbor pairs, and each can land two ways: ten.

Green can be anything, so six choices. Ten times six is sixty rolls.

Red and green give sixty as well, and so do blue and green. That makes one hundred eighty.

But some rolls got counted twice. In three, four, three, the blue four has a neighbor on both dice.

So count the rolls where blue is a neighbor of both red and green.

If blue is one or six, it has only one neighbor number. Red and green must both show it: one roll each.

If blue is two, three, four, or five, red and green each have two choices: four rolls each.

Add them up: one plus four plus four plus four plus four plus one makes eighteen rolls.

Any of the three dice could be the shared one: three times eighteen is fifty-four.

Could all three pairs be neighbors? No. Neighbors are always one odd and one even.

With three dice, two are both odd or both even. So no roll was counted three times.

Take away the extra copies: one hundred eighty minus fifty-four is one hundred twenty-six. It matches!

When would you pick this one? When the overlaps are quick to count.

## Common traps

Choice A, five over twelve, is the chance of a quiet roll: ninety over two hundred sixteen. Remember to subtract!

Choice E, twenty-five over thirty-six, is what you'd get if you forgot the quiet trios, like one, three, five.

Six plus sixty makes only sixty-six quiet rolls, so that leaves one hundred fifty.

Choice B, one over two, answers a different question: do two dice differ by exactly TWO, like three and five?

Choice C, five over nine, is the chance of three different numbers. But one, three, five has no neighbors!

## Your turn: a variant

Your turn! A bag holds five balls, numbered one to five. Draw one and put it back, three times.

What is the probability that some two of your numbers differ by exactly one?

Pause the video and count the quiet ones!

*(Pause and try it: 5 s countdown)*

There are five times five times five, one hundred twenty-five results. All matching: five quiet ones.

Two numbers: ten pairs minus four neighbor pairs leaves six. Six times six is thirty-six.

Three numbers: only one, three, five works, in six orders.

Five plus thirty-six plus six is forty-seven quiet results. That leaves seventy-eight.

The answer is seventy-eight over one hundred twenty-five!

## Recap

When at least one pair has to work, try counting the rolls where NO pair works.

Sort them by how many different numbers they show, then subtract from the total.

Now go try the variant again without me!
