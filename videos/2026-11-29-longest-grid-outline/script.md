# Longest Outline in a 4 by 4 Grid | AMC 8-Style Level 5

## The question

Quinn shades one connected piece on this grid. How long can its outline get?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: some squares of a four by four grid are shaded.

One piece, joined along full sides, no holes. What's the largest possible perimeter?

Is it sixteen, twenty, twenty-two, twenty-four, or twenty-six?

One piece means you can walk from any shaded square to any other, crossing full sides.

No holes means the piece never boxes in an empty square. We want the longest outline.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the shared sides

Welcome back! Every shaded square brings four sides of its own.

When two shaded squares share a side, it's inside the piece, so it drops out of the outline.

So each shared side costs two: one side from each square.

Shade the whole grid: sixteen squares bring sixty-four sides, but forty-eight are hidden inside.

Sixty-four minus forty-eight leaves just sixteen. Lots of squares, but way too much sharing!

Let's grow a piece one square at a time, and watch the perimeter.

A new square touching one shaded square adds four sides and loses two. That's plus two!

Touching two shaded squares, it adds four and loses four. No gain at all.

So every new square should touch just one. Let's build a comb!

A bar of four across the top, two long teeth hanging down, and one little foot.

That's eleven squares. The first gives four, and the other ten add two each.

Four plus twenty gives a perimeter of

Twenty-four!

Could a twelfth square help? Every empty spot touches at least two shaded squares. No gain.

But could a totally different shape do better? Let's prove it can't.

## Solution 2: walk the fence

Picture the outline as a fence: one closed loop along the grid lines, from dot to dot.

A four by four grid has five rows of five dots: twenty-five dots in all.

The fence visits a dot twice only at a criss-cross: shaded, empty, shaded, empty around it.

One piece means those two shaded squares connect some other way. That loop boxes in a hole!

So with one piece and no holes, the fence never visits a dot twice.

Now color the dots like a checkerboard: thirteen green and twelve purple.

Each fence step switches color, one step per dot. A closed loop needs as many green as purple.

Only twelve purple dots, so at most twelve green. That's twelve plus twelve, twenty-four steps at most.

Our comb's fence uses every dot but one. It hits the limit!

When would you pick this one? When a grid puzzle asks for the longest outline: color the dots.

## Common traps

Sixteen comes from shading the whole grid as one solid square. Way too much sharing!

Twenty-two comes from taking one square off the end of the comb. Ten squares: four plus nine twos.

Twenty? You would get that if you built a chain of only nine squares, like two rows joined by one.

Twenty-six? That's what you'd get if you let the piece wrap around a hole. The hole's edges count too.

But holes break the rules, and without one, the dots cap the fence at twenty-four.

## Your turn: a 4 by 5 grid

Your turn! Same rules, but now the grid is four squares tall and five squares wide.

What's the largest possible perimeter of one piece with no holes?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## 4 by 5 grid: the answer

Build a comb: a bar of five across the top, and three teeth of three squares hanging down.

That's fourteen squares. The first gives four, and the other thirteen add two each.

Four plus twenty-six gives a perimeter of

Thirty!

Can anything beat it? The dots split into fifteen green and fifteen purple. Two times fifteen is thirty.

## Recap

The big idea: each shared side costs two, so spread the squares out like a comb.

No holes? Then color the dots: the fence gets at most two steps per dot of the rarer color.

Sketch a comb of your own on squared paper. See how far your fence goes!
