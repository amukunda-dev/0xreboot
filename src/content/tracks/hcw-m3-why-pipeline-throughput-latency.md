---
title: "Why Pipeline At All: Throughput vs. Latency"
track: how-cpu-works
order: 3
summary: "The single-cycle CPU's real problem isn't that it's slow — it's that every instruction pays the same tax as the slowest one."
prerequisites: [hcw-m2-instruction-anatomy-pipeline]
unlocks: []
widget: null
---

## The single-cycle problem

Take everything from the last module — Fetch, Decode, Execute, Memory,
Writeback — and imagine building it so all five happen for one instruction
within a single clock cycle, then the next instruction starts its own
single cycle. This is a real, buildable design, and it's the natural first
thing anyone designs.

Here's its problem. A clock cycle has to be long enough for the *slowest*
stage to finish — in practice, usually the Memory stage, since reading from
memory takes meaningfully longer than an ALU add. If Memory takes 5x longer
than a register-only Execute, every single instruction's clock cycle gets
stretched to accommodate that worst case — including the huge fraction of
instructions that never touch memory at all. An `add` pays the same time
tax as a `lw`, even though it did a fifth of the work.

That's not a minor inefficiency. It means your clock speed is capped by your
slowest operation, permanently, for every instruction, forever.

## The idea: overlap instead of wait

The five stages from Module 2 are separate pieces of hardware — a fetch
unit, a decode unit, an ALU, a memory interface, a register-writeback path.
In the single-cycle design, four of those five units sit idle for most of
each cycle while one of them does its slow work.

Pipelining's insight: while instruction N is in Execute, instruction N+1 can
simultaneously be in Decode, and instruction N+2 can simultaneously be in
Fetch. Nothing about the hardware says only one instruction can be "in the
pipeline" at a time — Fetch and Execute are physically different circuits,
so there's no reason they can't be busy on different instructions in the
same cycle.

Think of it less like five people taking turns doing one job each in
sequence, and more like an assembly line producing widgets: once it's
running steadily, a new widget comes off the end every cycle, even though
each individual widget spent five cycles' worth of time on the line.

## Throughput vs. latency — the distinction that matters here

This is the part that trips people up: pipelining does **not** make any
single instruction finish faster. `lw x5, 0(x6)` still takes five cycles
from fetch to writeback, same as before — its *latency* is unchanged.

What changes is **throughput**: once the pipeline is full, a new instruction
completes every single cycle, instead of a new instruction completing every
five cycles. You've gone from "one instruction fully done every 5 cycles" to
"one instruction fully done every cycle" — roughly a 5x throughput
improvement — without making the ALU or the memory interface any faster.
You just stopped leaving four-fifths of your hardware idle.

## The catch you can already guess

This only works cleanly if the instructions moving through the pipeline
don't interfere with each other — if instruction N+1's Decode doesn't need
something instruction N hasn't produced yet, and if instruction N+1 is
actually the instruction that should run next at all (as opposed to one that
a branch is about to invalidate). Both of those assumptions break in real
programs constantly. That's not a flaw in the pipelining idea — it's the
next two modules.
