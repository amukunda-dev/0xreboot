---
title: "Control Hazards and Branch Squashing"
track: how-cpu-works
order: 5
summary: "The pipeline has to guess what comes after a branch before it knows the answer — and sometimes it guesses wrong."
prerequisites: [hcw-m4-data-hazards-forwarding]
unlocks: [branch-predictor-for-an-embedded-core]
widget: pipeline-stepper
---

<!-- widget mode: branch — show speculative fetch, then squash + redirect on misprediction -->

## The setup

```
beq x5, x6, target
add x9, x10, x11    ; is this instruction even supposed to run?
```

By the time the pipeline knows whether the branch is taken, it has already
fetched — and started working on — whatever instruction came next
sequentially. That's unavoidable: Fetch has to keep feeding the pipeline
every cycle to keep throughput up, and `beq` doesn't resolve until it
reaches Execute, several cycles after it was fetched. In those cycles, the
pipeline had nothing to do but guess and keep fetching *something*.

If the branch turns out to be taken, everything fetched after it —
sequentially, assuming not-taken — was fetched under a wrong assumption. The
CPU has been doing real work on instructions that should never have run.

This is a **control hazard**: unlike a data hazard, the problem isn't a
value arriving late, it's not knowing *which instructions belong in the
pipeline at all* until several cycles after you needed to know.

## Squashing

When the branch resolves and the guess was wrong, the pipeline has to undo
the damage: every instruction fetched after the branch, still in-flight, gets
turned into a bubble — effectively deleted before it can write anything to a
register or to memory — and PC gets redirected to the real target address.
Watch this in the widget: instructions fetched, then visibly wiped, as soon
as the misprediction is caught.

This is why a mispredicted branch costs more cycles than a load-use stall:
you're not waiting one cycle for a value, you're throwing away however many
instructions were already partway through the pipeline and re-fetching from
the correct address.

## The naive fix, and why it's bad

The simplest possible policy: don't guess at all. Stall Fetch completely
every time a branch is seen, until it resolves in Execute, then only fetch
from the confirmed direction. This is always correct — there's never a wrong
guess to unwind — but it's expensive, because branches aren't rare.
Real code branches roughly every five to seven instructions on average
(loops, conditionals, function calls). Stalling the whole pipeline that
often erases most of the throughput gain pipelining was supposed to buy you.

## Predict instead of stall

The practical alternative: guess, keep going, and only pay the squash cost
on the cycles you actually get wrong. Even a simple static rule beats
stalling on every branch:

- **Predict not-taken.** Keep fetching sequentially, assume the branch falls
  through. Cheap to implement, wrong whenever the branch actually is taken.
- **Backward-taken, forward-not-taken.** A backward branch (negative offset)
  is usually the bottom of a loop — assume it's taken, since loops iterate
  far more often than they exit. A forward branch is usually skipping an
  `if` body — assume not-taken. This single heuristic gets a meaningful
  chunk of loop-heavy code right for free.

Both of these are *static* — the prediction doesn't change based on runtime
behavior. The natural next question is whether the CPU can track how a
specific branch has actually behaved recently and predict based on that
instead — which is where dynamic branch prediction picks up.

## What's next

At this point you've watched a pipeline in its ordinary, unglamorous state:
fetching, forwarding, occasionally stalling, occasionally squashing. Modules
1 through 5 have all been about the mechanism working correctly, one
instruction at a time. The next module goes back and formalizes the
vocabulary you've been informally narrating this whole time — what those 32
bits actually encode.

For the deeper design question — how much prediction state is worth
building, and how you measure accuracy — see Q61 in the question bank.
