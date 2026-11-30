# Never 3 Heads in a Row | AMC 8-Style Level 5

## The question

Eli flips eight coins. How many lists never show three heads in a row?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: a coin is flipped eight times, and the results are written in order.

How many of the possible lists never have three heads in a row?

Is it eighty-one, one hundred twenty-eight, one hundred forty-four, one hundred forty-nine, or two hundred fifty-six?

Each flip is heads or tails, so a list is a row of eight letters, like this one.

Two heads side by side are fine. Three heads in a row, anywhere at all, and the list is out.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: a streak table

Eight flips is too many to list by hand, so let's start short and grow the lists.

Track the streak at the end of each good list: zero heads, one head, or two heads.

Add a flip. Tails fits on ANY good list and resets the streak. The tails column gets them all.

Heads after a tails ending makes one head. Heads after one head makes two heads.

Heads on a list ending in two heads? That's three in a row. Thrown out!

One flip gives one, one, zero: two lists. Two flips give two, one, one: four lists.

Three flips: four, two, one. That's seven lists, since only heads, heads, heads is gone.

Four flips: seven, four and two make thirteen. Five flips: thirteen, seven and four make twenty-four.

Six flips: twenty-four, thirteen and seven, forty-four. Seven flips: forty-four, twenty-four, thirteen, eighty-one.

Last row, flip number eight: eighty-one, forty-four and twenty-four. Add them up.

One hundred forty-nine. Choice D!

Shortcut: from four flips on, each total adds the three before it, like seven plus four plus two.

## Solution 2: tails and slots

Picture the tails as walls. Each slot around them holds at most two heads.

Eight tails: one list. Seven tails make eight slots, and the one head picks a slot: eight lists.

Six tails: seven slots, two heads. Two different slots: seven times six, halved. Twenty-one.

Or both heads in one slot: seven ways. Twenty-eight.

Five tails: six slots, three heads. Three different slots: six times five times four, over six. Twenty.

Or a pair and a single: six places for the pair, five for the single. Thirty. Fifty in all.

Four tails: five slots, four heads. Four singles: pick the one empty slot. Five ways.

A pair and two singles: five slots for the pair, then two of the other four, six ways. Thirty.

Or two pairs: five times four, halved, ten ways. That's forty-five.

Three tails: four slots, five heads. Two pairs and a single: four picks for the empty slot, three for the single. Twelve.

Or a pair and three singles fills every slot: four places for the pair. Sixteen.

Two tails: three slots, six heads, two in each slot. Just one list. One tail can't fit seven heads at all.

Add them up: one, eight, twenty-eight, fifty, forty-five, sixteen and one.

One hundred forty-nine again!

Use this one as a quick check on short lists. For long ones, use the table.

## Common traps

Two hundred fifty-six counts all two to the eighth lists. It ignores the rule completely.

Eighty-one is one row too early. It's the count for seven flips, not eight.

One hundred twenty-eight is half of two hundred fifty-six. That's what you'd get if you guessed the rule cuts out half.

But we found one hundred forty-nine good lists, so only one hundred seven are bad. Far fewer than half!

One hundred forty-four? That's what you'd get if you counted the bad lists by where the three heads start.

Starting at flip one gives thirty-two. Starting later, after a tail, leaves four free flips: sixteen each, in five spots. One hundred twelve.

But some lists get counted twice, like heads, heads, heads, tails, heads, heads, heads, tails.

Five lists are counted twice, so there are one hundred seven bad lists, not one hundred twelve.

## Your turn: four heads banned

Your turn! Flip a coin six times. How many lists never have FOUR heads in a row?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Four heads banned: the answer

Now the table needs four columns: ending in tails, one head, two heads, or three heads.

One to four flips give two, four, eight, fifteen lists. Only heads, heads, heads, heads is out.

Sorted by ending, four flips give eight, four, two and one.

Five flips: fifteen, eight, four and two make twenty-nine.

Six flips: twenty-nine, fifteen, eight and four. Add them up.

Fifty-six lists!

## Recap

Sort the good lists by how they end, then grow them one flip at a time.

With three heads banned, from four flips on, each total adds the three before it.

Next time, try no two tails in a row. Happy flipping!
