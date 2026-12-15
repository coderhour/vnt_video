# Frog on a Cube: Which Top Corner? | AMC 10-Style Level 5

## The question

Ingrid's frog hops a cube until it lands on top. Your odds for G?

Hi, I'm Vantee.

Here's an AMC 10-style puzzle. A cube has bottom face A B C D, and top face E F G H.

The frog starts at corner A. Each second, it jumps along one of its three edges, picked at random.

It stops as soon as it lands anywhere on the top face. What's the chance it stops at G?

Is it two over twenty-seven, two over fifteen, one over five, one over four, or seven over fifteen?

Each top corner sits right above a bottom one: E over A, F over B, G over C, and H over D.

So the only way to stop at G is a jump straight up from C.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: one jump at a time

Welcome back! Each jump has three choices: two along the bottom, or straight up, which ends it.

Label each bottom corner with its chance of ending at G. From A, call it x. From C, call it z.

The mirror through A, C, G and E swaps B and D, but keeps G. So B and D share one chance. Call it y.

From A: up to E loses. B or D, chance two over three. So x is two over three times y.

From C: up to G wins, chance one over three. Else B or D. So z is one over three, plus two over three y.

From B: F, A and C, each one over three. F loses, so y is x over three, plus z over three.

Swap in x and z. Then y equals two over nine y, plus one over nine, plus two over nine y.

Times nine: nine y equals four y, plus one. So five y equals one, and y is one over five.

Our frog starts at A, so its chance is two over three, times one over five. That's…

Two over fifteen!

## Solution 2: count the bottom hops

Here's another way. Just count the hops along the bottom before the frog jumps up.

Each hop moves to a neighbor on the square. After an odd number of hops, the frog is at B or D.

After an even number, it's at A or C. From two hops on, each of those is equally likely.

So to stop at G, it needs an even number of bottom hops, at least two, then the jump up from C.

Two hops, then up: two over three, squared, times one over three, times one over two. That's two over twenty-seven.

Each extra pair of hops multiplies by four over nine. Add up all those terms, forever.

That endless sum is two over twenty-seven, divided by one minus four over nine, which is five over nine.

Two over twenty-seven, times nine over five, gives…

Two over fifteen again!

When would you pick this way? When the walk swings back and forth, with one steady exit chance.

## Common traps

Now, the wrong answers.

Two over twenty-seven counts just the two shortest trips: A B C up, and A D C up. Longer trips count too!

One over five is the chance from B, which we called y. It's also the chance to stop at F. Right work, wrong spot.

Seven over fifteen is z, the chance from C. It's also the chance to stop at E, right above the start.

One over four is what you'd get if you thought all four top corners were equally likely. They aren't.

Check: E gets seven over fifteen, F and H one over five each, G two over fifteen. Together, that's one.

## Your turn: a triangular prism

Your turn! Same frog, now on a triangular prism. Its bottom is A B C, and its top is D E F.

Here, D sits above A, E above B, and F above C. The frog starts at A and stops on the top.

What's the chance it stops at E?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## Triangular prism: the answer

Let's check. The mirror through B and E swaps A and C, so they share a chance, x. B's is y.

From A: B, C and D, each one over three. D loses, so x is y over three, plus x over three.

Take x over three off both sides: two over three x equals y over three. So y is twice x.

From B: up to E wins, one over three. Then two over three x, which is y over three.

So y equals one over three, plus y over three. Then y is one over two, and x is half of that…

One over four!

## Recap

Spot the twin corners first: a mirror says they share one chance.

Then write one rule per corner: its chance is the average of its three neighbors' chances.

Next time you spot a frog, ask where it will land. Catch you on the next jump!
