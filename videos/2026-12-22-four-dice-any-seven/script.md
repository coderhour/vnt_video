# Roll 4 Dice: Will Two Add to 7? | AMC 10 Probability

## The question

Game night: you roll four dice. You win if any two of them add to seven.

Are your chances good, or bad?

Four fair six-sided dice are rolled.

What is the probability that some two of the dice show numbers that add up to seven?

Hi, I'm Vantee.

Choice A, seventy-seven over two hundred sixteen. Choice B, one over two.

Choice C, one hundred thirty-nine over two hundred sixteen. Choice D, two over three. Choice E, three over four.

Any two of the four dice make a pair. One pair adding to seven is enough to win.

The dice are different, so there are six to the fourth, one thousand two hundred ninety-six, equally likely rolls.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count the Safe Rolls

A win can happen in many ways: one pair, two pairs, even more. Let's flip it.

Count the safe rolls, where no two dice add to seven. Then subtract.

Sevens come from three partner pairs: one and six, two and five, three and four.

A roll is safe exactly when it never shows both numbers of a pair.

So a safe roll uses at most one number from each pair.

Let's sort safe rolls by how many different numbers they show.

Showing four different numbers is impossible. With only three pairs, two of them would be partners.

Case one: one number on all four dice, like four threes. Six numbers give six rolls.

Case two: exactly two numbers, from different pairs. Pick the two pairs: three ways.

Then one number from each pair: two times two. Three times four is twelve choices.

Each die shows one of the two: two to the fourth, sixteen rolls. Two of them use just one number, so fourteen.

Twelve times fourteen is one hundred sixty-eight rolls.

Case three: one number from each pair. Two times two times two, eight choices, like one, two, three.

Four dice, three numbers: one number shows up twice. Pick it: three ways.

Pick its two dice: six ways. The other two numbers fill the last two dice: two ways.

Three times six times two is thirty-six. Eight times thirty-six is two hundred eighty-eight.

Safe rolls: six plus one hundred sixty-eight plus two hundred eighty-eight, four hundred sixty-two.

Winning rolls: one thousand two hundred ninety-six minus four hundred sixty-two, eight hundred thirty-four.

Eight hundred thirty-four over one thousand two hundred ninety-six. Divide the top and bottom by six.

The answer is one hundred thirty-nine over two hundred sixteen, choice C!

## Solution 2: Fix the Overcount

Here's another view. A safe team takes one number from each pair. Every safe roll fits inside one.

There are eight safe teams, like one, two, three, or six, two, four.

Each team allows three to the fourth, eighty-one rolls. Eight times eighty-one is six hundred forty-eight.

But some rolls fit more than one team. Four threes fits every team with a three: four teams.

A two-number roll, like three, three, one, one, fits two teams: the third number is two, or five.

Only rolls with three different numbers are counted once.

So remove the extra copies: one hundred sixty-eight for two-number rolls, and three times six for one-number rolls.

Six hundred forty-eight minus one hundred sixty-eight minus eighteen is four hundred sixty-two. Same safe count!

When would you pick this one? When the safe rolls fall into a few big groups that overlap.

## Common traps

Choice A, seventy-seven over two hundred sixteen, is the chance of a SAFE roll.

That's four hundred sixty-two over one thousand two hundred ninety-six. Remember to subtract from one.

Choice B, one over two, is what you'd get from six hundred forty-eight safe rolls, without fixing the overcount.

Four dice make six pairs, and each pair adds to seven with chance one over six.

Treat the six pairs as unrelated: one minus five over six, to the sixth power. That's close to choice D, two over three.

But the pairs share dice, so they affect each other. That shortcut doesn't work here.

Choice E, three over four, is too big. It leaves only three hundred twenty-four safe rolls, and we found four hundred sixty-two.

## Your turn: a variant

Your turn! Now roll THREE fair dice.

What is the probability that some two of them add up to seven?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Now there are six cubed, two hundred sixteen rolls. Count the safe ones.

One number: six rolls. Two numbers: twelve choices, times two cubed minus two, six. That's seventy-two.

Three numbers: eight choices, times six orders. That's forty-eight.

Safe rolls: six plus seventy-two plus forty-eight, one hundred twenty-six. Winning rolls: ninety.

The answer is ninety over two hundred sixteen, which is five over twelve!

## Recap

When winning can happen in many ways, count the ways to lose instead.

Then sort those by which numbers appear, so no roll is counted twice.

Keep that pencil moving!
