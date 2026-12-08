# Why Would an AI Call This Husky a Wolf? | The Math Behind AI

## Why call it a wolf?

This is a husky. It's a dog. So why would an AI call it a wolf?

The AI we'll build scores one hundred percent on its practice photos. That's the problem.

Hi, I'm Vantee.

Today, you'll test AI rules on new examples, and catch their mistakes yourself.

Last time, yes-or-no questions cut the choices in half. But a tree with too many questions can memorize the examples.

Today: what goes wrong when an AI looks too perfect, and how to catch it.

## The snow clue

Let's build a tiny wolf-or-husky AI. First, the practice photos it learns from.

Ten wolf photos. Every one of them has snow in the background.

Ten husky photos. None of them has snow.

One yes-or-no question sorts all twenty: is there snow?

So here's its rule. Snow? Say wolf. No snow? Say husky.

Let's score it on its practice photos. It gets every one right!

It's twenty out of twenty. That is one hundred percent!

A perfect AI? Let's see what it actually learned.

Here's our husky again, sitting in snow. Snow? The rule says: wolf.

It never learned what a wolf looks like. It learned: snow.

An AI can grab any clue that works on its examples. It doesn't know which clue we meant.

Your turn! Ten new photos: five wolves and five huskies, some in snow, some on grass.

Pause and count how many the snow rule gets right, then comment your answer as a percent!

*(Pause and try it: 5 s countdown)*

Wolves in snow: the rule says wolf. Right! That's two.

Wolves on grass: it says husky. All three are wrong.

Huskies in snow: it says wolf. Wrong again, three times.

Huskies on grass: it says husky. Right! Two more.

Two plus two is four right, out of ten. Four tenths is forty percent!

One hundred percent on practice. Forty percent on new photos. A coin flip gets about fifty percent!

## A real study

Researchers really built a snow AI like ours, in a study from two thousand sixteen.

They trained an AI to tell wolves from huskies, with photos they picked on purpose.

Every wolf photo had snow in the background. The husky photos didn't.

Yes: they built this bad AI on purpose, to see whether people could spot the mistake.

On new photos, it said wolf when there was snow, and husky when there wasn't.

So a husky in the snow got called a wolf. The study's name fits: Why should I trust you?

## Too perfect

There's a second way to look too perfect. Remember our bean plant?

Day one: three centimeters. Then four, seven and ten.

Rule A, double the day and add one, was off by one centimeter on two dots.

Now meet the wiggly curve. It bends to go through every dot exactly.

Its total error is zero. Perfect again!

How can it be perfect? Rule A has just two adjustable numbers: the two, and the one.

The rule for the wiggly curve has four adjustable numbers. One for every dot!

With four numbers to adjust, a curve can bend through any four dots on different days.

So hitting every dot doesn't prove it learned how plants grow.

## The fair test

The fair test: new days the rules never saw. We keep measuring the plant.

Day five: twelve centimeters. Day six: thirteen.

Rule A on day five: double five is ten, add one. Eleven. Off by one.

The wiggly curve also says eleven on day five. Off by one too. A tie!

Day six. Rule A: double six is twelve, add one. Thirteen. Spot on!

But the wiggly curve bends down. It guesses eight. Off by five!

And on day seven, it guesses minus one centimeter. Shorter than nothing!

Your turn! Each rule's errors on the two new days are on the screen.

Pause and find each rule's mean error, then comment which rule wins!

*(Pause and try it: 5 s countdown)*

Rule A: one plus zero is one. Divided by two days: one half centimeter.

The wiggly curve: one plus five is six. Six divided by two is three centimeters.

On the practice days, the wiggly curve won. On new days, rule A wins by a lot!

It found a pattern that held up on new days.

## Overfitting

What the wiggly curve did has a name: overfitting.

It fit its practice examples too closely, wobbles and all, so it missed the real pattern.

It's like memorizing the answers on a practice sheet, instead of learning how to solve them.

You get full marks on the practice sheet. Then the real test has new questions.

A decision tree that keeps asking until it's perfect can overfit the same way.

## How to catch it

So how do people catch an AI that's wrong? Three habits.

One: hide some examples. Learn from the rest, then test on the hidden ones.

The score that counts is the one on examples it has never seen.

Two: check the clue. This rule never even looked at the animal itself.

Three: better examples. Wolves on grass, huskies in snow, so snow can't be the clue.

And ask people who know the data well, like an animal expert, to look at the mistakes.

Real AI teams use these same habits, with far more examples than ours.

They usually keep a pile of examples hidden, just for the final test.

An AI's answer can sound sure and still be wrong. Our snow rule never once said maybe.

That's not a reason to be scared. It's a reason to test, like a scientist.

## The math you used

Look at all the math you just used.

Fractions and percents: four out of ten is forty percent.

The mean gives each rule a fair score. And samples: practice examples versus new examples.

It's the same math from your math class, and it's how people check an AI.

## Last video's challenge

Before we wrap up: last video's challenge!

Eight questions give two hundred fifty-six answer patterns. Too few for five hundred numbers.

Nine questions give five hundred twelve. That covers all five hundred!

A stops one doubling early, C asks one too many, D halves once, E asks one at a time. It's B!

## Your challenge

Now here's your challenge!

A rule that guesses plant heights was perfect on its six practice examples. On four new examples, its errors were one, seven, zero and four centimeters. What is its mean error on the new examples? A, zero. B, two. C, three. D, four. Or E, twelve.

Comment your letter below. I'll post the answer in the pinned comment in a few days!

## The big idea

When does AI get it wrong? When it learns its examples, not the pattern. So test on new ones!

And that's our whole season! Pictures are numbers. Words are points on a map.

Deciders multiply and add. Learning means measuring mistakes and walking downhill.

Chatbots guess the next word, filters find edges, and good questions cut the choices in half.

AI isn't magic. It's math you already know.

Thanks for exploring all twelve episodes with me. Keep asking how things work!
