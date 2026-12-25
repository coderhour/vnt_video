# 5 Dice, Sum 15: How Many Rolls Show a 1? | AMC 10 Counting

## The question

The tempting answer is six hundred fifty-one. It's wrong!

It forgets about one little dot.

Five fair six-sided dice are rolled.

In how many outcomes is the sum fifteen, and at least one die shows a one?

Outcomes are ordered, so one, two, three, four, five differs from five, four, three, two, one.

Is it one hundred twenty-one, five hundred, five hundred thirty, five hundred sixty, or six hundred fifty-one?

Hi, I'm Vantee.

The five dice must add to fifteen, and at least one of them, maybe more, shows a one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: take away the rolls with no 1

Welcome back! Let's count every roll that adds to fifteen, then take away the rolls without a one.

Every roll that's left has at least one die showing a one.

Every die shows at least one dot. So give each die one dot first. Ten dots are left.

Line up the ten dots, and use four bars to split them among the five dice.

The first group goes to the first die, the next group to the second die, and so on.

Two bars side by side? That die gets no extra dots, so it stays at one.

Ten dots and four bars fill fourteen spots. Which four spots get the bars?

Pick them in order: fourteen times thirteen times twelve times eleven.

The bars look alike, so divide by the twenty-four ways to order them. That's one thousand one.

But wait! A die stops at six. It already has one dot, so it can take only five more.

Say one die takes six or more. Hand it six of the ten, and four dots are left to share.

Four dots and four bars fill eight spots. Pick four for the bars: seventy ways.

Any of the five dice could go over. Five times seventy is three hundred fifty bad ways.

Two dice can't both go over. That would take twelve extra dots, and we only have ten.

One thousand one minus three hundred fifty is six hundred fifty-one rolls that add to fifteen.

Now count the rolls without a one. Every die shows two or more, so give each die two dots.

Five dots are left. With four bars, that's nine spots. Pick four: one hundred twenty-six ways.

Now a die can take only four more. To go over, one die must grab all five dots.

Five dice, so five bad ways. That leaves one hundred twenty-one rolls without a one.

Six hundred fifty-one minus one hundred twenty-one is five hundred thirty! Choice C.

## Solution 2: sort by how many 1s

Here's another way: sort the rolls by exactly how many dice show a one.

First, exactly one die shows a one. It can be any of the five dice.

The other four dice add to fourteen. Give each of them two dots, and six dots are left.

Six dots and three bars fill nine spots. Pick three for the bars: eighty-four ways.

If one die takes five or more, hand it five. The last dot can go to any of the four dice.

Four dice, four ways each: sixteen bad ways. Eighty-four minus sixteen is sixty-eight.

Five places for the one, times sixty-eight, is three hundred forty rolls.

Next, exactly two dice show a one. Five choices, then four, cut in half: ten pairs of dice.

The other three dice add to thirteen, with no more ones. Let's make a list, biggest numbers first.

Six, five, two can be ordered six ways. So can six, four, three.

Five, five, three has only three orders, because the fives match. Same for five, four, four.

That's eighteen in all. Ten pairs times eighteen is one hundred eighty rolls.

Three ones? The other two dice must both be sixes. Ten pairs of dice, so ten rolls.

Four ones would need an eleven on the last die, and five ones add to only five. Impossible!

Three hundred forty, plus one hundred eighty, plus ten is five hundred thirty again!

When would you pick this one? When there are only a few cases, or to check your first answer.

## Common traps

Choice E, six hundred fifty-one, forgets to take away the rolls without a one.

Choice A, one hundred twenty-one, counts the rolls without a one. That's the part we take away!

Choice B, five hundred, is what you'd get if you left off the roll five, four, four.

Choice D, five hundred sixty, is what you'd get if you counted six orders of five, five, three, not three.

## Your turn: a variant

Your turn! Roll four fair dice this time. Order still counts.

In how many outcomes is the sum twelve, and at least one die shows a one?

Pause the video, and watch out for dice that go over six!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Give each die one dot. Eight dots and three bars fill eleven spots: one hundred sixty-five ways.

If a die takes six or more, give it exactly six. Two dots are left: ten ways. Four dice make forty.

One hundred sixty-five minus forty is one hundred twenty-five rolls that add to twelve.

Without a one, each die gets two dots. Only four are left, so no die goes over: thirty-five ways.

One hundred twenty-five minus thirty-five is ninety!

## Recap

To count rolls that show a one, count them all, then take away the rolls without a one.

And when you share out dots, check that no die goes over six.

Now try the four dice again without me. You have got this!
