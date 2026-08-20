---
title: "Quantifying the Pipeline: CPI, the Iron Law, and Amdahl's Law"
track: how-cpu-works
order: 7
summary: "Put a number on the load-use bubble from Module 4 — and get the two formulas that govern every performance tradeoff you'll ever make."
prerequisites: [hcw-m6-instruction-formats-calling-convention]
unlocks: []
widget: iron-law-calculator
---

<!-- widget: prefill with the worked load-use example below so the formula has a concrete referent before it's abstract -->

## CPI: naming the gap between ideal and real

A perfectly pipelined CPU with zero hazards completes one instruction every
cycle — CPI (cycles per instruction) of exactly 1. You already know that's
not what actually happens: Module 4's load-use bubble cost one extra cycle,
Module 5's mispredicted branch cost several. Every one of those is a stall
cycle that pushes CPI above 1.

```
CPI = 1 + (average stall cycles per instruction)
```

This single number is doing a lot of work — it's the whole cost of every
hazard you've now watched happen, folded into one figure.

## The Iron Law

Total execution time comes down to three multiplied-together quantities:

```
Time = Instructions × CPI × Clock Period
```

Three independent levers, and this is the formula that governs basically
every architecture decision you'll ever evaluate:

- **Instructions** — how many instructions the program needs (compiler
  quality, instruction set expressiveness)
- **CPI** — how many cycles each instruction costs on average (hazards,
  stalls, cache misses)
- **Clock period** — how long one cycle takes (pipeline depth, critical
  path length)

The trap: these aren't independent in practice. Deepen the pipeline to
shorten the clock period, and you often *increase* CPI, because more stages
means more places for hazards to bite and longer branch-misprediction
penalties. Speeding up one lever can quietly cost you on another — which is
exactly why "just add more pipeline stages" isn't a free win, and why real
pipeline depth is a tradeoff, not a dial you turn up indefinitely.

## Putting a real number on Module 4's bubble

Here's the concrete version, using the load-use hazard you already watched
happen. Suppose, for a representative embedded workload:

- Loads are roughly 25% of all instructions
- Of those loads, roughly 40% are immediately followed by an instruction
  that uses the loaded value (triggering the mandatory 1-cycle stall)

*(These two figures are illustrative placeholders — plug in real numbers
from your own workload in the widget above.)*

Expected stall cycles per instruction from this one hazard alone:

```
0.25 × 0.40 × 1 cycle = 0.10 cycles per instruction
```

That's a CPI increase of 0.10 from a base of 1.0 — a 10% throughput hit,
from one specific, narrow hazard, in a program that otherwise pipelines
cleanly. Multiply that by your instruction count and clock period, and
you've got a real number of nanoseconds this single hazard costs a real
program. This is what the Iron Law actually buys you: not a formula to
memorize, but a way to convert "the pipeline sometimes stalls" into "here is
exactly how many nanoseconds that behavior costs, and here is what fixing it
would be worth."

## Amdahl's Law: is it worth fixing?

Suppose you found a scheme that eliminated the load-use stall entirely.
Amdahl's Law tells you the ceiling on how much that's actually worth,
*given how much of total time that hazard represents*:

```
Speedup = 1 / ((1 - f) + f/s)
```

where `f` is the fraction of total time affected by the improvement, and `s`
is how much faster that fraction gets. If load-use stalls account for 10% of
cycles (`f = 0.10`) and you eliminate them completely (`s → ∞`):

```
Speedup = 1 / (0.90 + 0) = 1.11×
```

An 11% speedup, from completely solving the problem. Not nothing — but a
useful gut-check against "surely this will make things way faster," which is
the instinct Amdahl's Law exists to discipline. This is the same math behind
a debugging habit you probably already have: profile before you optimize,
because the part of the program you *think* is slow is often 5% of total
runtime, and heroically optimizing it barely moves the needle.

## What's next

You now have the full quantitative vocabulary — CPI, the Iron Law, Amdahl's
Law — to evaluate any pipeline change, not just the two hazards this track
covered. The last module closes the loop on what's actually happening inside
Execute, the stage that's been doing quiet, unexamined work in every example
so far.
