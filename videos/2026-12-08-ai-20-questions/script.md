# The Yes-or-No Game Inside AI | How AI Works (Math for Kids)

## One in a million

Pick any whole number from one to a million. Keep it secret!

Twenty yes-or-no questions are always enough to find it. How?

And why do some AIs play this very same game?

Hi, I'm Vantee.

Today, you'll find the trick, count the questions yourself, and follow an AI's tree of questions.

## A guessing game

Last time, one line wasn't enough, so we stacked deciders in layers.

Today's decider is simpler. It only asks yes-or-no questions.

Let's play. I'm thinking of a number from one to sixteen.

You could ask: is it seven? But the answer is usually no.

Then only one number is ruled out. Fifteen are still left.

A better question: is it more than eight? Yes or no, eight numbers are ruled out.

Half of them gone, with just one question!

The answer is yes, so it's nine to sixteen. Next: is it more than twelve? No.

So it's nine, ten, eleven or twelve. More than ten? Yes.

Eleven or twelve. More than eleven? No. It's eleven!

Sixteen numbers, then eight, four, two, one. Four questions, four halvings.

## Every question doubles

Now flip it around. How many numbers can a few questions handle?

One question has two answers, yes or no. So it can tell two numbers apart.

Two questions: each answer splits in two again. That's four answer patterns.

Every new question doubles the patterns: eight, then sixteen.

Four questions: two times two times two times two. Sixteen!

A short way to write that: two to the fourth power. The small four counts the twos.

So each answer halves the numbers left, and each question doubles what you can handle.

Your turn! The secret is from one to one thousand. How few questions can always find it?

Pause and keep doubling, then comment your answer!

*(Pause and try it: 5 s countdown)*

Keep doubling: two, four, eight, sixteen, thirty-two, sixty-four, one hundred twenty-eight.

Eight questions: two hundred fifty-six. Nine questions: five hundred twelve.

But five hundred twelve answer patterns can't tell a thousand numbers apart. Too few!

Ten questions: one thousand twenty-four. That's enough. The answer is ten!

## Twenty questions

Keep doubling, all the way up. Ten questions: one thousand twenty-four, about a thousand.

Twenty questions: one million, forty-eight thousand, five hundred seventy-six!

That's more than a million. So twenty good questions can always find your number.

Now watch it from the other side. Start with a million numbers.

One answer leaves five hundred thousand. Then two hundred fifty thousand. Then one hundred twenty-five thousand.

Keep halving. By the twentieth answer, only one number is left: yours!

And thirty questions? Over a billion!

## A tree of questions

Questions can find things too, not just numbers. Here are eight animals.

Pick one in your head. Eight is two to the third power.

So three questions are enough, if each one splits the group in half.

First: does it have feathers? Four birds go left. Four other animals go right.

For the birds: can it fly? Eagle and duck, or penguin and ostrich.

Then: does it have webbed feet? Duck, not eagle. Penguin, not ostrich.

For the others: does it have fur? Dog and bat, or frog and shark.

Then: can it fly? Bat, not dog. Does it have legs? Frog, not shark.

Now every animal has its own path of three answers.

This branching picture of questions has a name: a decision tree.

Your turn! I picked an animal. The three answers were: no, no, yes.

Pause and follow the tree from the top, then comment your answer!

*(Pause and try it: 5 s countdown)*

Feathers? No: go right. Fur? No: right again. That leaves frog and shark.

Does it have legs? Yes. It's the frog!

## How the AI picks

So who chooses the questions? In a decision-tree AI, nobody types them in.

It learns from a table of examples. Each row is an animal, each column a yes-or-no fact.

It tries every question, and counts how each one splits the animals.

Even a silly question like “is it a penguin?” splits one and seven.

Fur? Two and six. Can it fly? Three and five.

Feathers? Four and four. It cuts the group in half, so it goes first.

Then the same on each branch. For the others, the fur question splits two and two, so it wins.

Real decision trees score how mixed up each group still is.

Here every animal is its own answer, so the least mixed-up question splits closest to half.

Trees like this help sort things like spam emails.

## Where it breaks

But a tree only knows the examples it learned from.

Say it learns bird or not from just four animals: eagle, duck, dog and frog.

And it's only told two facts: can it fly, and does it have fur?

Can it fly? That sorts all four perfectly. So it becomes the rule.

Then it meets a bat. Bird, says the tree! And a penguin? Not a bird! Both wrong.

The rule fit its few examples, not the real pattern. More examples and better facts help.

## Bits

This game also hides inside every computer.

Remember episode one? A gray pixel is a number from zero to two hundred fifty-five.

That's two hundred fifty-six values: two to the eighth. So eight questions find any one.

Take the kitten's bright fur: one hundred ninety-six. Is it one hundred twenty-eight or more? Yes.

One hundred ninety-two or more? Yes. Six more halving questions: no, no, no, yes, no, no.

Write each yes as a one, and each no as a zero: one, one, zero, zero, zero, one, zero, zero.

That's how a computer stores one hundred ninety-six: as eight ones and zeros.

Each yes-or-no answer is called a bit. So one gray pixel is eight bits.

## The math you used

Look at all the math you just used.

Halving, to cut down what's left. And doubling, to count what questions can handle.

Powers of two, like two to the tenth: one thousand twenty-four.

It's the same math from your math class, and it's inside every computer.

## Last video's challenge

Before we wrap up: last video's challenge!

Four plus three is seven. Seven is four or more: yes. Seven is six or more: yes again.

Both answers are one. Two times one, minus three times one, is minus one.

A used the sum seven, not yes or no. B and D forgot one yes. E dropped the minus. It's C!

## Your challenge

Now here's your challenge!

What is the smallest number of yes-or-no questions that can always find a secret whole number from one to five hundred? A, eight. B, nine. C, ten. D, two hundred fifty. Or E, five hundred.

Comment your letter below. I'll reveal the answer in the next video!

## The big idea

So how can twenty questions find one number in a million? Each good question cuts the choices in half.

Next time: when AI gets it wrong, and how to catch it. Keep asking good questions!
