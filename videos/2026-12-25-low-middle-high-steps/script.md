# Must Hit 1 AND 3 in Small Steps | AMC 10 Counting Sequences

## The question

The tempting answer is one hundred eleven. It's wrong!

The trap is hiding in these gentle little paths.

How many sequences of length six, made of the numbers one, two, and three,

have neighboring terms that differ by at most one, and contain both a one and a three?

Choice A: sixty-four. Choice B: one hundred eleven. Choice C: one hundred twelve.

Choice D: one hundred seventy-five. Choice E: two hundred thirty-nine.

Hi, I'm Vantee.

Let's draw each sequence as a path on three levels: low, middle, and high.

In a gentle path, each step stays level, or moves just one level up or down.

We want the gentle paths that touch level one AND level three, in either order.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count All, Then Remove

Let's count ALL the gentle paths first. Then we'll remove the ones that miss a level.

We'll keep a tally of where the paths end. With one number, there's one path on each level.

Add a second number. To end on level one, come from level one or two: one plus one is two.

Level two can be reached from all three levels. That makes three paths.

Level three works like level one, turned upside down. So it always gets the same count.

Third number: two plus three is five, and two plus three plus two is seven.

The same rule gives twelve, seventeen, twelve. Then twenty-nine, forty-one, twenty-nine.

With six numbers, it's seventy, ninety-nine, seventy. That's two hundred thirty-nine gentle paths!

Which paths never touch level one? The ones that use only two and three.

Two and three are just one apart, so every mix is gentle. Each of the six spots has two choices.

That's two to the sixth power, sixty-four paths.

Now flip the picture. Paths that never touch level three use only one and two: sixty-four more.

But one path is hiding in BOTH groups. Can you spot it?

It's the flat path, all twos. It misses level one, and it misses level three.

We'd remove it twice, but it should only go once. So we have to add one back.

Two hundred thirty-nine minus sixty-four is one hundred seventy-five.

Take away sixty-four again, and we're at one hundred eleven. That's the trap!

Add the flat path back, and we get one hundred twelve. The answer is choice C!

## Solution 2: Catch the Winning Moment

Can we count the good paths directly? Let's catch the moment a path has touched both ends.

Say it touched level one already. Now it lands on level three for the first time.

That's the winning moment! From here on, both levels are touched.

Right before the win, it must be on level two, because it can't jump from one to three.

Every spot before that can be one or two. But they can't all be two, since it touched level one.

The star on spot three: one free spot has two choices, minus the all-two choice. That's one way.

The star on spot four: two free spots, so two times two, minus one. That's three ways.

The star on spot five: eight minus one, seven ways. The star on spot six: sixteen minus one, fifteen ways.

After the win, any gentle steps will do. So how many ways are there to finish?

Read a path backwards, and it's still gentle. So paths starting on three match our tally of paths ending on three.

Win at spot three, and four numbers start from the win: twelve ways. After that: five, two, and one.

Multiply each pair, then add: twelve plus fifteen plus fourteen plus fifteen is fifty-six.

Flip those paths, and three comes before one: fifty-six more. Together, one hundred twelve. It matches!

When would you pick this one? When you'd rather have no overlap to fix.

## Common traps

Choice B, one hundred eleven, is what you'd get if you forgot to add the flat path back.

Choice D, one hundred seventy-five, removes the paths that miss level one, but not the others that miss level three.

Choice E, two hundred thirty-nine, is every gentle path, even the ones that miss a level.

Choice A, sixty-four, is only the paths that miss level one. Those are paths we throw away!

## Your turn: a variant

Your turn! Now use the numbers one, two, three, and four, in sequences of length five.

Neighboring terms still differ by at most one. How many contain both a one and a four?

Pause the video, make your tally, and watch out for the overlap!

*(Pause and try it: 5 s countdown)*

Tally four levels, and the fifth number gives thirty-four, fifty-five, fifty-five, thirty-four.

That's one hundred seventy-eight gentle paths in all.

Miss level one, and three levels are left. Our old tally says ninety-nine. Miss level four: ninety-nine too.

This time the overlap is bigger: every path on levels two and three. That's two to the fifth power, thirty-two.

Add the overlap first: two hundred ten. Take away ninety-nine twice, and twelve paths are left!

## Recap

When a path must touch two levels, count them all and remove the misses.

Then add back everything you removed twice. It isn't always just one path!

Keep exploring!
