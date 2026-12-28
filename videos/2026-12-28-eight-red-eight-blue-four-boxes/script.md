# 8 Red, 8 Blue, 4 to a Box: How Many Ways? | AMC 10 Counting

## The question

Eight red balls, eight blue balls, four boxes. How many ways can you fill them?

Hi, I'm Vantee.

Here's today's AMC 10-style puzzle. Eight identical red balls and eight identical blue balls.

They go into four different boxes, and each box holds exactly four balls.

In how many ways can this be done?

Thirty-five, eighty-five, ninety-one, one hundred twenty-five, or one hundred sixty-five?

The reds all look alike, so only HOW MANY go in each box matters. Same for the blues.

But the boxes are different. A red in the first box is not the same as a red in the second.

Four boxes with four balls each makes sixteen balls. That's all of them, none left over.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: work in pairs of boxes

Welcome back! Let's place the red balls first, and watch what happens.

Say the first box gets one red. It needs four balls, so it MUST get three blues.

Once the reds are placed, each box's blues are fixed: four, minus its reds.

Do we have the right number of blues? Sixteen spots minus eight reds leaves eight. Yes!

So we only count the ways to place the reds. But careful, there's a catch.

Could a box take five reds? Then it would need minus one blue. Impossible!

So each box gets zero to four reds, and the four amounts add up to eight.

Let's split the boxes into two pairs: a left pair and a right pair.

First question: how many ways can ONE pair hold a certain number of reds?

No reds: one way. One red: it's in the first box or the second. Two ways.

Two reds: zero and two, one and one, or two and zero. Three ways. Three reds: four ways.

Four reds: zero and four, up to four and zero. Five ways.

Five reds: now the limit bites! One and four, up to four and one. Only four ways.

Six reds: three ways. Seven reds: two ways. Eight reds: one way, four and four.

Now join the pairs. If the left pair holds three reds, the right pair holds the other five.

Four ways on the left, and for EACH of those, four ways on the right. That's sixteen.

See the mirror? Our list reads the same backward, so left and right always match.

So multiply each count by itself: one, four, nine, sixteen, twenty-five, then back down.

One plus four plus nine plus sixteen is thirty. The other side makes thirty too.

Thirty plus twenty-five plus thirty makes…

Eighty-five ways! That's choice B.

## Solution 2: count all, remove the bad ones

Here's another way. First, forget the limit of four reds.

Line up eight reds and three dividers: eleven spots. Pick three spots for the dividers.

Eleven times ten times nine, over six, since the dividers look alike: one hundred sixty-five.

Now the bad ones. Put five reds in the first box, so it's over the limit. Three reds are left.

Those three can go in any of the four boxes. Three reds, three dividers: six spots.

Six choose three is twenty. So there are twenty bad ways for each box.

Two boxes can't both be over the limit. That takes ten reds, and we only have eight.

So four times twenty is eighty bad ways. One hundred sixty-five minus eighty leaves…

Eighty-five, again!

When would you pick this way? When the list would get too long to write.

## Common traps

Now the traps. One hundred sixty-five forgets the limit: a box could hold eight reds and minus four blues.

One hundred twenty-five is what you'd get if you removed the bad ways for only two of the four boxes.

Ninety-one is what you'd get if you removed all eighty, then added back six, one for each pair of boxes.

But no two boxes can both be over the limit, so there's nothing to add back.

Thirty-five is what you'd get if you forgot the limit AND gave every box at least one red.

## Your turn: six red, ten blue

Your turn! The same four boxes, but now six red balls and ten blue balls.

Each box still holds exactly four balls. In how many ways can this be done?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Six red, ten blue: the answer

Welcome back! The reds decide again: each box gets zero to four, adding up to six.

With no limit: six reds, three dividers, nine spots. Nine choose three is eighty-four.

Now put five reds in one box. The last red can go in any of the four boxes: four bad ways.

Four boxes with four bad ways each makes sixteen bad ways.

Eighty-four minus sixteen leaves…

Sixty-eight ways!

## Recap

The big idea: when every box's total is fixed, place one color. The other color is forced.

Then check the limit: no box can hold more of one color than its total.

Two colors, but only one to count. You have got this!
