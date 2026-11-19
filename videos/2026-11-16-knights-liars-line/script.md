# AMC 8 Practice: Knights and Liars Logic Puzzle — Who's Lying?

## The question

In this line of eleven people, one person can't possibly be a liar.

This is a hard AMC 8-style question.

Eleven people stand in a line, numbered one to eleven.

Each one is a knight, who always tells the truth, or a liar, who always lies.

Person number k says: at most k of us eleven are knights.

How many liars are there? The choices are four, five, six, seven, and eleven.

Hi, I'm Vantee.

Person one says there is at most one knight. Person two says at most two. And so on, up to eleven.

Person eleven says at most eleven knights. There are only eleven people, so that's always true!

Remember the start? Person eleven must be a knight. We want the number of liars.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: guess and check

Welcome back! Our first strategy: guess and check.

Guess how many knights there are. Then check which sentences that guess makes true.

Knights say true things, and liars say false things. So the true sentences must match our guess.

Then the sentence at most k is true when k is five or more.

Those are persons five through eleven. Count them: seven true sentences.

But seven truth-tellers means seven knights, not five. This guess fails!

Too few knights made too many sentences true. So let's guess higher: seven knights.

Now persons seven through eleven have true sentences. That's only five.

Five isn't seven, so that's too few. Try the number in between: six knights.

True sentences: persons six through eleven. That's six, the same as our guess. It matches!

Check one liar. Person five says at most five knights. There are six, so that's a lie. Good!

Any guess below six gives too many true sentences. Any guess above six gives too few.

So there are six knights. Eleven people minus six knights leaves five liars! Choice B.

Here's a shortcut. Call the number of knights K. The true sentences run from person K to eleven.

Both ends count: eleven minus K, plus one, is twelve minus K. Equal to K means K is six.

## Solution 2: split the line

Here's another way, which finds the liars directly.

Bigger numbers make easier promises. If at most four knights is true, then at most five is true too.

So once one person tells the truth, everyone after does too. Liars in front, knights at the back.

Is person one a knight? Then all eleven would be knights. But person one said at most one!

So person one is a liar, and person eleven is a knight.

Say the liars are persons one up to L. Then the other eleven minus L people are knights.

The last liar is person L. They say at most L knights, and that's a lie.

So the knights outnumber the liars: eleven minus L is bigger than L.

Add L to both sides: eleven is bigger than two times L. So L is five or less.

The first knight, person L plus one, tells the truth: eleven minus L is at most L plus one.

Add L, take away one: ten is at most two times L. So L is five or more.

Five or less, and five or more. So L is exactly five. Five liars!

When would you pick this one? When the line is long, like one hundred people.

## Common traps

Now the traps. Choice C, six, is the number of knights. The question asks for liars!

Choice D, seven, is what you'd grab if you stopped at the first guess and took its seven true sentences as the answer.

Choice A, four, comes from that same stop: eleven minus seven.

Choice E, eleven, is what you'd get if you thought everyone lies.

But zero knights makes every one of these sentences true. Liars can't say true things!

So here's the habit. A guess isn't an answer until the check matches.

## Your turn: a variant

Your turn! Now fourteen people stand in a line, numbered one to fourteen.

Each is a knight or a liar. Person number k says: fewer than k of us fourteen are knights.

How many liars are there?

Comment your answer, then pause and work it out!

*(Pause and try it: 5 s countdown)*

Guess and check again. Try a guess of seven, half of fourteen.

Fewer than k knights is true when k is bigger than seven. That's persons eight through fourteen.

Fourteen minus seven is seven. That's seven true sentences, the same as our guess. A match!

Six knights would make eight sentences true, too many. Eight knights would make six true, too few.

So fourteen people minus seven knights leaves seven liars!

Watch the twist. Person seven says fewer than seven. With exactly seven knights, that's a lie!

## Recap

The big idea: guess the number of knights, then count the sentences that guess makes true.

The guess is right only when those two numbers match.

Great logic today. See you at the next puzzle!
